import { dijkstraRaw }        from '../decode-buffer/dijkstra-wire'
import {
  type CborRaw,
  type CborValue,
  type EncodingInfo,
  decodeCbor,
  encodeTransactionHashBuffer,
  isCborByteString,
  isCborMap,
  isCborNumber,
}                             from '../lib'
import { skipCborItem }       from '../lib/reader'
import {
  certificate,
  certificateIdentity,
  proposals,
  votes,
  withdrawals,
}                             from './dijkstra-ledger'
import {
  auxiliaryData,
  embeddedData,
  plutusData,
  witnessSet,
}                             from './dijkstra-scripts'
import {
  type DijkstraValidationError,
  array,
  bytes,
  check,
  credential,
  fields,
  integer,
  map,
  maxInt64,
  maxUint16,
  rewardAccount,
  set,
  uint,
  unique,
}                             from './dijkstra-value'

export type { DijkstraValidationError } from './dijkstra-value'

const inputs                  = (value: CborValue, position: string, nonempty = false): void => {

  for (const [index, input] of set(value, position, nonempty).entries()) {

    const path                = `${position}[${index}]`
    const pair                = array(input, path, 2)

    bytes(pair[0], `${path}.txId`, 32)
    uint(pair[1], `${path}.index`, maxUint16)
  }
}

const multiasset              = (value: CborValue, position: string, mint = false): void => {

  for (const [index, [policy, assets]] of map(value, position, true).entries()) {

    const path                = `${position}[${index}]`

    bytes(policy, `${path}.policy`, 28)

    for (const [asset, quantity] of map(assets, `${path}.assets`, true)) {

      bytes(asset, `${path}.name`, undefined, 32)

      const amount            = mint
        ? integer(quantity, `${path}.quantity`, -0x8000000000000000n, maxInt64)
        : uint(quantity, `${path}.quantity`)

      check(amount !== 0n, `${path}.quantity`, 'Asset quantity must be nonzero')
    }
  }
}

const amount                  = (value: CborValue, position: string): void => {

  if (isCborNumber(value)) {

    uint(value, position)
    return
  }

  const pair                  = array(value, position, 2)

  uint(pair[0], `${position}.coin`)
  multiasset(pair[1], `${position}.assets`)
}

const output                  = (value: CborValue, position: string): void => {

  if (isCborMap(value)) {

    const entries             = fields(value, position, [0, 1, 2, 3], [0, 1])

    bytes(entries.get(0), `${position}.address`)
    amount(entries.get(1), `${position}.amount`)

    if (entries.has(2)) {

      const datum             = array(entries.get(2), `${position}.datum`, 2)
      const type              = uint(datum[0], `${position}.datum.type`, 1n)

      if (type === 0n) {

        bytes(datum[1], `${position}.datum.hash`, 32)
      }

      else {

        embeddedData(datum[1], `${position}.datum.data`)
      }
    }

    if (entries.has(3)) {

      embeddedData(entries.get(3), `${position}.scriptRef`, true)
    }

    return
  }

  const items                 = array(value, position)

  check(items.length === 2 || items.length === 3, position, 'Incorrect legacy output length')
  bytes(items[0], `${position}.address`)
  amount(items[1], `${position}.amount`)

  if (items.length === 3) {

    bytes(items[2], `${position}.datumHash`, 32)
  }
}

const balances                = (value: CborValue, position: string): void => {

  for (const [index, [account, balance]] of map(value, position, true).entries()) {

    const path                = `${position}[${index}]`

    rewardAccount(account, `${path}.account`)

    if (isCborNumber(balance)) {

      uint(balance, `${path}.exact`)
      continue
    }

    const pair                = array(balance, `${path}.interval`, 2)

    check(pair[0] !== null || pair[1] !== null, path, 'Balance interval must have a bound')

    if (pair[0] !== null) {

      uint(pair[0], `${path}.lower`)
    }

    if (pair[1] !== null) {

      uint(pair[1], `${path}.upper`)
    }
  }
}

const body                    = (value: CborValue, position: string, child = false): void => {

  const common                = [0, 1, 3, 4, 5, 7, 8, 9, 11, 14, 15, 18, 19, 20, 21, 22, 24, 25, 26]
  const allowed               = child ? common : [...common, 2, 13, 16, 17, 23, 27]
  const entries               = fields(value, position, allowed, child ? [0, 1] : [0, 1, 2])

  for (const [key, item] of entries) {

    const path                = `${position}.${key}`

    if ([0, 13, 18].includes(key)) {

      inputs(item, path, key !== 0)
    }

    else if (key === 1) {

      for (const [index, entry] of array(item, path).entries()) {

        output(entry, `${path}[${index}]`)
      }
    }

    else if ([2, 3, 8, 17, 21].includes(key)) {

      uint(item, path)
    }

    else if (key === 4) {

      const certificates      = set(item, path, true, false)

      for (const [index, cert] of certificates.entries()) {

        certificate(cert, `${path}[${index}]`)
      }

      unique(certificates, path, certificateIdentity)
    }

    else if (key === 5 || key === 25) {

      withdrawals(item, path)
    }

    else if (key === 7 || key === 11) {

      bytes(item, path, 32)
    }

    else if (key === 9) {

      multiasset(item, path, true)
    }

    else if (key === 14) {

      const guards            = set(item, path)
      const hashes            = Buffer.isBuffer(guards[0]) || isCborByteString(guards[0])

      for (const [index, guard] of guards.entries()) {

        if (hashes) {

          bytes(guard, `${path}[${index}]`, 28)
        }

        else {

          credential(guard, `${path}[${index}]`)
        }
      }
    }

    else if (key === 15) {

      uint(item, path, 1n)
    }

    else if (key === 16) {

      output(item, path)
    }

    else if (key === 19) {

      votes(item, path)
    }

    else if (key === 20) {

      proposals(item, path)
    }

    else if (key === 22) {

      check(uint(item, path) > 0n, path, 'Donation must be positive')
    }

    else if (key === 23) {

      const ids               = new Set<string>()

      for (const [index, entry] of set(item, path, true, false).entries()) {

        const location        = `${path}[${index}]`
        const parts           = array(entry, location, 3)

        body(parts[0], `${location}.body`, true)
        witnessSet(parts[1], `${location}.witnesses`)
        auxiliaryData(parts[2], `${location}.auxiliary`)

        const original        = (parts[0] as EncodingInfo).bytes!
        const id              = encodeTransactionHashBuffer(original).toString('hex')

        check(!ids.has(id), location, 'Duplicate child body ID')
        ids.add(id)
      }
    }

    else if (key === 24) {

      for (const [index, [guard, data]] of map(item, path, true).entries()) {

        credential(guard, `${path}[${index}].credential`)

        if (data !== null) {

          plutusData(data, `${path}[${index}].data`)
        }
      }
    }

    else if (key === 26 || key === 27) {

      balances(item, path)
    }
  }
}

const validate                = (raw: CborRaw, inspect: (value: CborValue) => void): DijkstraValidationError[] => {

  try {

    const bytes               = dijkstraRaw(raw)

    check(skipCborItem(bytes, 0) === bytes.length, 'transaction', 'Trailing CBOR bytes')
    inspect(decodeCbor(bytes, { trackPositions: true }))

    return []
  } catch (error) {

    if (error && typeof error === 'object' && 'position' in error && 'message' in error) {

      return [error as DijkstraValidationError]
    }

    return [{ position: 'transaction', message: 'Malformed CBOR encoding' }]
  }
}

/** Check decoded parts without replacing numbers, containers or encoding state.
 * The caller must separately enforce its block/submission envelope and framing.
 */
export const assertDijkstraTransactionParts = (
  transactionBody:            CborValue,
  witnesses:                  CborValue,
  auxiliary:                  CborValue,
): void => {

  body(transactionBody, 'transaction.body')
  witnessSet(witnesses, 'transaction.witnesses')
  auxiliaryData(auxiliary, 'transaction.auxiliary')
}

/** Explicit pinned Dijkstra submission profile, separate from CIP-21/ledger-state checks. */
export const validateDijkstraSubmissionCbor = (raw: CborRaw): DijkstraValidationError[] =>
  validate(raw, (value) => {

    const parts               = array(value, 'transaction')

    check(
      parts.length === 3 || parts.length === 4,
      'transaction',
      'Expected submission tuple of length 3 or 4',
    )

    if (parts.length === 4) {

      check(parts[2] === true, 'transaction.validity', 'Compatibility submission flag must be true')
    }

    assertDijkstraTransactionParts(parts[0], parts[1], parts[parts.length === 4 ? 3 : 2])
  })

export const validateDijkstraBlockTransactionCbor = (raw: CborRaw): DijkstraValidationError[] =>
  validate(raw, (value) => {

    const parts               = array(value, 'transaction', 4)

    check(typeof parts[3] === 'boolean', 'transaction.validity', 'Expected trailing producer validity flag')
    assertDijkstraTransactionParts(parts[0], parts[1], parts[2])
  })

export const validateDijkstraTransactionBodyCbor = (raw: CborRaw): DijkstraValidationError[] =>
  validate(raw, (value) => body(value, 'transaction.body'))

export const validateDijkstraSubTransactionBodyCbor = (raw: CborRaw): DijkstraValidationError[] =>
  validate(raw, (value) => body(value, 'transaction.body', true))
