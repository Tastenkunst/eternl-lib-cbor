import {
  type CborValue,
  encodeCborBuffer,
}                             from '../codec'
import {
  type ConwayFieldRule,
  assertConwayField,
}                             from '../validate/conway'
import { conwayLedgerOrder }  from './conway-order'

/**
 * Opt-in standalone-field serialization following Conway ledger ordering and
 * representation choices. Ordinary encoders continue preserving authored form.
 * Memoized transaction bodies, scripts, witnesses and auxiliary data retain
 * their supplied encoding; their nested fields must not be reordered here.
 */
export const encodeConwayLedgerField = (value: CborValue, rule: ConwayFieldRule): Buffer => {

  assertConwayField(value, rule)

  return encodeCborBuffer(conwayLedgerOrder(value, rule))
}
