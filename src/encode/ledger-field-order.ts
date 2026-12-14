import {
  type CborArray,
  type CborMap,
  type CborNumber,
  type CborValue,
  cn,
  createCborTag,
  isCborMap,
  isCborTag,
}                             from '../codec'
import {
  conwayLedgerAddress,
  conwayLedgerScriptRef,
}                             from './conway-embedded'
import { ledgerBytes }        from './ledger-field-bytes'

type Compare                  = (left: CborValue, right: CborValue) => number
const number                  = (value: CborValue) => (value as CborNumber).toNumber()
const bytes: Compare          = (left, right) => Buffer.compare(ledgerBytes(left), ledgerBytes(right))
const uint: Compare           = (left, right) => (left as CborNumber).cmp(right as CborNumber)

// The pinned ledger's derived Ord is semantic, not encoded CBOR order:
// Credential: ScriptHashObj < KeyHashObj; Voter: committee < DRep < pool.
const credential: Compare     = (left, right) => {

  const a                     = left as CborArray
  const b                     = right as CborArray

  return number(b[0]) - number(a[0]) || bytes(a[1], b[1])
}
const voterRanks              = [1, 0, 3, 2, 4]
const voter: Compare          = (left, right) => {

  const a                     = left as CborArray
  const b                     = right as CborArray

  return voterRanks[number(a[0])]! - voterRanks[number(b[0])]! || bytes(a[1], b[1])
}
const reward: Compare         = (left, right) => {

  const a                     = ledgerBytes(left)
  const b                     = ledgerBytes(right)

  return (a[0]! & 15) - (b[0]! & 15) || (b[0]! >>> 4) - (a[0]! >>> 4) || Buffer.compare(a.subarray(1), b.subarray(1))
}
const govId: Compare          = (left, right) => {

  const a                     = left as CborArray
  const b                     = right as CborArray

  return bytes(a[0], b[0]) || uint(a[1], b[1])
}

// Preserve numeric objects and container head preferences, never stale bytes.
const array                   = (items: CborValue[], source: CborValue): CborArray => {

  const original              = source as CborArray
  const result                = items as CborArray

  if (original.additionalInfo !== undefined) { result.additionalInfo = original.additionalInfo }
  if (original.encoding !== undefined) { result.encoding = original.encoding }

  return result
}
const map                     = (value: CborValue, compare: Compare, child: (value: CborValue) => CborValue = value => value): CborMap => {

  const entries               = (value as CborMap).map(([key, item]) => [key, child(item)] as [CborValue, CborValue])

  entries.sort((a, b) => compare(a[0], b[0]))

  const result                = array(entries, value) as CborMap

  result.isMap                = true

  return result
}
const set                     = (value: CborValue, child: (value: CborValue) => CborValue, compare?: Compare): CborValue => {

  const original              = isCborTag(value) ? value.value : value
  const items                 = (original as CborArray).map(child)

  if (compare) { items.sort(compare) }

  return createCborTag(array(items, original), isCborTag(value) ? value.tag : cn(258))
}
const identity                = (value: CborValue) => value
const multiasset              = (value: CborValue) => map(value, bytes, assets => map(assets, bytes))
const amount                  = (value: CborValue): CborValue => {

  if (!Array.isArray(value)) { return value }
  if ((value[1] as CborMap).length === 0) { return value[0] }

  return array([value[0], multiasset(value[1])], value)
}
const parameters              = (value: CborValue): CborValue => {

  const result                = map(value, uint)

  for (const entry of result) {

    if (number(entry[0]) === 18) { entry[1] = map(entry[1], uint) }
  }

  return result
}
export const createLedgerFieldOrder = (dijkstraReference = false) => {

  const certificate           = (value: CborValue): CborValue => {

    const tuple               = value as CborArray

    if (number(tuple[0]) !== 3) { return value }

    const result              = array([...tuple], tuple)

    // The pinned ledger omits an absent BLS key even if an explicit null was
    // authored. A present key stays in the newer eleven-field certificate.
    if (dijkstraReference && result.length === 11 && result[3] === null) { result.splice(3, 1) }

    const owners              = dijkstraReference && result.length === 11 ? 8 : 7

    result[owners]              = set(result[owners], identity, bytes)

    return result
  }
  const governance            = (value: CborValue): CborValue => {

    const tuple               = value as CborArray
    const result              = array([...tuple], tuple)
    const kind                = number(tuple[0])

    if (kind === 0) { result[2] = parameters(tuple[2]) }
    if (kind === 2) { result[1] = map(tuple[1], reward) }

    if (kind === 4) {

      result[2]                 = set(tuple[2], identity, credential)
      result[3]                 = map(tuple[3], credential)
    }

    return result
  }
  const proposal              = (value: CborValue): CborValue => {

    const tuple               = value as CborArray

    return array([tuple[0], tuple[1], governance(tuple[2]), tuple[3]], tuple)
  }
  const output                = (value: CborValue): CborValue => {

    if (!isCborMap(value)) {

      const result            = array([...(value as CborArray)], value)

      result[0]                 = conwayLedgerAddress(result[0])
      result[1]                 = amount(result[1])

      return result
    }

    const fields              = new Map((value as CborMap).map(([key, item]) => [number(key), item]))
    const datum               = fields.get(2) as CborArray | undefined
    const encodedValue        = amount(fields.get(1))
    const address             = conwayLedgerAddress(fields.get(0))

    // BabbageTxOut chooses its compact array form when there is no reference
    // script or inline datum, regardless of the authored input container.
    if (!fields.has(3) && (!datum || number(datum[0]) === 0)) {

      return datum ? [address, encodedValue, datum[1]] : [address, encodedValue]
    }

    const result              = map(value, uint)

    for (const entry of result) {

      if (number(entry[0]) === 0) { entry[1] = address }
      if (number(entry[0]) === 1) { entry[1] = encodedValue }
      if (number(entry[0]) === 3) { entry[1] = conwayLedgerScriptRef(entry[1]) }
    }

    return result
  }

  const order                 = (value: CborValue, rule: string): CborValue => {

    switch (rule) {

      case '%multiasset<positive_coin>':
      case 'mint': return multiasset(value)
      case 'value': return amount(value)
      case 'address': return conwayLedgerAddress(value)
      case 'account_balance_intervals': return map(value, credential)
      case 'withdrawals': return map(value, reward)
      case 'voting_procedures': return map(value, voter, votes => map(votes, govId))
      case 'cost_models': return map(value, uint)
      case 'protocol_param_update': return parameters(value)
      case 'certificate': return certificate(value)
      case 'certificates': return set(value, certificate)
      case 'gov_action': return governance(value)
      case 'proposal_procedure': return proposal(value)
      case 'proposal_procedures': return set(value, proposal)
      case 'transaction_output':
      case 'alonzo_transaction_output':
      case 'babbage_transaction_output': return output(value)
      default: return value
    }
  }

  return order
}
