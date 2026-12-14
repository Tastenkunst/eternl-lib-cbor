import {
  type CborValue,
  isCborNumber,
  isCborTag,
  isIndefinite,
}                             from '../lib'
import {
  array,
  bytes,
  check,
  integer,
  maxInt64,
  maxUint64,
  tagged,
  uint,
}                             from './dijkstra-value'

// The Conway ledger's bytes decoder requires definite strings for these fields;
// Plutus bounded_bytes is handled separately and explicitly permits chunks.
export const conwayBytes      = (value: CborValue, position: string, length?: number, max?: number): Buffer => {

  check(Buffer.isBuffer(value), position, 'Expected definite byte string')
  return bytes(value, position, length, max)
}

export const conwayCredential = (value: CborValue, position: string): void => {

  const pair                  = array(value, position, 2)

  uint(pair[0], `${position}.type`, 1n)
  conwayBytes(pair[1], `${position}.hash`, 28)
}

export const conwayExUnits    = (value: CborValue, position: string): void => {

  const pair                  = array(value, position, 2)

  check(!isIndefinite(pair), position, 'Expected definite ex_units tuple')
  uint(pair[0], `${position}.memory`, maxInt64)
  uint(pair[1], `${position}.steps`, maxInt64)
}

const unboundedInteger        = (value: CborValue, position: string): bigint => {

  if (isCborNumber(value)) { return integer(value, position) }

  check(isCborTag(value) && (value.tag.eq(2) || value.tag.eq(3)), position, 'Expected integer or bignum')

  if (!isCborTag(value)) throw new Error('Expected bignum')

  const magnitude             = conwayBytes(value.value, position)
  let result                  = 0n

  for (const byte of magnitude) { result = (result << 8n) | BigInt(byte) }

  return value.tag.eq(3) ? -1n - result : result
}

export const conwayRational   = (value: CborValue, position: string, unit: boolean): void => {

  const pair                  = array(tagged(value, position, 30), position, 2)
  let numerator               = unboundedInteger(pair[0], `${position}.numerator`)
  let denominator             = unboundedInteger(pair[1], `${position}.denominator`)

  check(denominator !== 0n, position, 'Rational denominator must be nonzero')

  if (denominator < 0n) { numerator = -numerator; denominator = -denominator }

  check(numerator >= 0n, position, 'Expected nonnegative rational')

  // The ledger bounds the reduced ratio, not the authored numerator/denominator.
  // Do not write the reduction back: their original CborNumbers must survive.
  let divisor                 = numerator
  let remainder               = denominator

  while (remainder !== 0n) {

    const next                = divisor % remainder

    divisor                   = remainder
    remainder                 = next
  }

  numerator                  /= divisor
  denominator                /= divisor
  check(numerator <= maxUint64 && denominator <= maxUint64, position, 'Reduced rational exceeds uint64')
  check(!unit || numerator <= denominator, position, 'Unit interval exceeds one')
}
