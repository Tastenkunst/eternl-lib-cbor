import {
  type CborValue,
  isCborByteString,
}                             from '../codec'

// Used only for semantic comparisons and rebuilt embedded wrappers after field
// validation. Sorting retains the original byte-string objects and chunk heads.
export const ledgerBytes      = (value: CborValue): Buffer =>
  isCborByteString(value) ? Buffer.concat(value.chunks) : value as Buffer
