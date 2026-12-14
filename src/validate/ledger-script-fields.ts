import {
  type CborValue,
  decodeCbor,
  encodeCborBuffer,
  isCborMap,
  isIndefinite,
}                             from '../lib'
import { skipCborItem }       from '../lib/reader'
import { conwayAddress }      from './conway-address'
import { conwayPlutusData }   from './conway-data'
import {
  array,
  check,
  fields,
  identity,
  map,
  maxUint32,
  set,
  tagged,
  uint,
  unique,
}                             from './dijkstra-value'
import {
  createLedgerPrimitives,
}                             from './ledger-primitives'
import {
  type LedgerValidationPolicy,
}                             from './ledger-validation-policy'

export const createLedgerScriptFields = (
  policy: LedgerValidationPolicy,
  primitive: ReturnType<typeof createLedgerPrimitives>,
) => {

  const { bytes }             = policy
  const address               = (value: CborValue, position: string): void => conwayAddress(bytes(value, position), position)

  const script                = (value: CborValue, position: string): void => {

    const pair                = array(value, position, 2)
    const kind                = uint(pair[0], `${position}.type`, policy.dijkstra ? 4n : 3n)

    if (kind === 0n) { policy.nativeScript(pair[1], position) }

    else { bytes(pair[1], position) }
  }

  const embeddedData          = (value: CborValue, position: string, isScript = false): void => {

    const raw                 = bytes(tagged(value, position, 24), position)

    check(skipCborItem(raw, 0) === raw.length, position, 'Trailing embedded CBOR')
    ;(isScript ? script : conwayPlutusData)(decodeCbor(raw, { trackPositions: true }), position)
  }

  const datum                 = (value: CborValue, position: string): void => {

    const pair                = array(value, position, 2)
    const kind                = uint(pair[0], `${position}.type`, 1n)

    if (kind === 0n) { bytes(pair[1], position, 32) }

    else { embeddedData(pair[1], position) }
  }

  const output                = (value: CborValue, position: string, form?: 'array' | 'map'): void => {

    if (isCborMap(value)) {

      check(form !== 'array', position, 'Expected legacy output array')
      check(value.additionalInfo !== 27, position, 'Unsupported output map head')

      const entries           = fields(value, position, [0, 1, 2, 3], [0, 1])

      address(entries.get(0), `${position}.address`)
      primitive.value(entries.get(1), `${position}.value`)

      if (entries.has(2)) { datum(entries.get(2), `${position}.datum`) }
      if (entries.has(3)) { embeddedData(entries.get(3), `${position}.script`, true) }
    }

    else {

      check(form !== 'map', position, 'Expected output map')

      const items             = array(value, position)

      check(items.length === 2 || items.length === 3, position, 'Incorrect legacy output length')
      address(items[0], `${position}.address`)
      primitive.value(items[1], `${position}.value`)

      if (items.length === 3) { bytes(items[2], `${position}.datumHash`, 32) }
    }
  }

  const redeemer              = (value: CborValue, position: string): void => {

    const items               = array(value, position, 4)

    uint(items[0], `${position}.tag`, policy.dijkstra ? 6n : 5n)
    uint(items[1], `${position}.index`, maxUint32)
    conwayPlutusData(items[2], `${position}.data`)
    primitive.ex_units(items[3], `${position}.exUnits`)
  }

  const redeemers             = (value: CborValue, position: string): void => {

    if (isCborMap(value)) {

      // Redeemer maps preserve duplicate keys and authored order. Their decoder's
      // token dispatch accepts ordinary map heads or indefinite maps, not MapLen64.
      check(value.additionalInfo !== 27, position, 'Unsupported redeemer map head')

      for (const [key, item] of map(value, position, true, false)) {

        const purpose         = array(key, `${position}.key`, 2)
        const pair            = array(item, `${position}.value`, 2)

        check(policy.dijkstra || !isIndefinite(pair), position, 'Expected definite redeemer value tuple')
        uint(purpose[0], `${position}.tag`, policy.dijkstra ? 6n : 5n)
        uint(purpose[1], `${position}.index`, maxUint32)
        conwayPlutusData(pair[0], `${position}.data`)
        primitive.ex_units(pair[1], `${position}.exUnits`)
      }
    }

    else {

      check(!policy.dijkstra, position, 'Dijkstra redeemers require a map')

      const items             = array(value, position)

      check(items.length > 0, position, 'Expected nonempty redeemers')

      for (const item of items) { redeemer(item, position) }
    }
  }

  const witnessSet            = (value: CborValue, position: string): void => {

    for (const [key, item] of fields(value, position, [0, 1, 2, 3, 4, 5, 6, 7])) {

      if (key === 5) { redeemers(item, `${position}.redeemers`); continue }

      // Protocol 11 permits repeated native scripts, datums and key witnesses.
      // Plutus script bytes already enforce uniqueness; PV 12 tightens the rest.
      const entries           = set(item, `${position}.${key}`, !policy.dijkstra || key !== 2, (policy.dijkstra && key === 0) || key === 3 || key === 6 || key === 7)

      if (policy.dijkstra && (key === 1 || key === 4)) {

        // Native scripts and Plutus data are keyed by hashes of their memoized
        // CBOR. Semantically equal values with different encodings are distinct.
        unique(entries, position, entry => encodeCborBuffer(entry).toString('hex'))
      }

      for (const entry of entries) {

        if (key === 0) { primitive.vkeywitness(entry, position) }
        else if (key === 1) { policy.nativeScript(entry, position) }
        else if (key === 2) { primitive.bootstrap_witness(entry, position) }
        else if (key === 4) { conwayPlutusData(entry, position) }
        else { bytes(entry, position) }
      }

      if (policy.dijkstra && key === 2) {

        // BootstrapWitness Ord compares the address-root hash: verification
        // key, chain code and attributes participate, but the signature does not.
        unique(entries, position, entry => {

          const witness       = array(entry, position, 4)

          return identity([witness[0], witness[2], witness[3]])
        })
      }
    }
  }

  return {
    script,
    embeddedData,
    datum,
    output,
    redeemer,
    redeemers,
    witnessSet,
  }
}
