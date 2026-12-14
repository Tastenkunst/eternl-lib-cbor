import {
  type CborValue,
  encodeCborBuffer,
}                             from '../codec'
import {
  type DijkstraReferenceFieldRule,
  assertDijkstraReferenceField,
}                             from '../validate/dijkstra-reference'
import {
  createLedgerFieldOrder,
}                             from './ledger-field-order'

const referenceOrder          = createLedgerFieldOrder(true)

/**
 * Opt-in standalone-field serialization following the pinned Dijkstra ledger ordering and
 * representation choices. Ordinary encoders continue preserving authored form.
 * Memoized transaction bodies, scripts, witnesses and auxiliary data retain
 * their supplied encoding; their nested fields must not be reordered here.
 */
export const encodeDijkstraReferenceLedgerField = (value: CborValue, rule: DijkstraReferenceFieldRule): Buffer => {

  assertDijkstraReferenceField(value, rule)

  return encodeCborBuffer(referenceOrder(value, rule))
}
