import {
  type CborArray,
  type CborMap,
  type CborNumber,
  type CborValue,
  type EncodingInfo,
  cn,
  createCborMap,
  createCborTag,
  encodeCborBuffer,
  isCborArray,
  isCborByteString,
  isCborMap,
  isCborNumber,
  isCborString,
  isCborTag,
  isCborTextString,
}                             from '../lib'
import { readCborHeader }     from '../lib/reader'

export interface DijkstraValidationError {

  position:                   string
  message:                    string
}

export const maxUint64        = 0xffffffffffffffffn
export const maxInt64         = 0x7fffffffffffffffn
export const maxUint32        = 0xffffffffn
export const maxUint16        = 0xffffn

export const check            = (condition: unknown, position: string, message: string): void => {

  if (!condition) {

    throw { position, message } satisfies DijkstraValidationError
  }
}

export const integer          = (
  value:                      CborValue,
  position:                   string,
  min = -0x10000000000000000n,
  max = maxUint64,
): bigint => {

  // Big's normalized coefficient has no trailing zeroes. An integer's decimal
  // point lies after its last digit; reading these public fields avoids modulo
  // arithmetic and leaves CborNumber's authored width/bytes untouched.
  check(isCborNumber(value) && value.e >= value.c.length - 1, position, 'Expected CBOR integer')

  const number                = BigInt((value as CborNumber).toFixed())

  check(number >= min && number <= max, position, 'Integer outside allowed range')

  return number
}

export const uint             = (value: CborValue, position: string, max = maxUint64): bigint =>
  integer(value, position, 0n, max)

export const bytes            = (value: CborValue, position: string, length?: number, max?: number): Buffer => {

  check(Buffer.isBuffer(value) || isCborByteString(value), position, 'Expected byte string')

  const buffer                = Buffer.isBuffer(value) ? value : Buffer.concat((value as { chunks: Buffer[] }).chunks)

  check(length === undefined || buffer.length === length, position, 'Incorrect byte-string length')
  check(max === undefined || buffer.length <= max, position, 'Byte string exceeds allowed length')

  return buffer
}

export const text             = (value: CborValue, position: string, max: number): void => {

  check(
    typeof value === 'string' || isCborString(value) || isCborTextString(value),
    position,
    'Expected text',
  )

  const string                = isCborTextString(value) ? value.chunks.join('') : value!.toString()
  const original              = (value as EncodingInfo).bytes

  if (original) {

    const header              = readCborHeader(original, 0)
    let offset                = header.isIndefinite ? header.headerLength : 0

    do {

      if (header.isIndefinite && original[offset] === 0xff) {

        break
      }

      const chunk             = readCborHeader(original, offset)
      const start             = offset + chunk.headerLength
      const end               = start + Number(chunk.length)
      const encoded           = original.subarray(start, end)

      // Ordinary decoding replaces invalid UTF-8; structural validation checks
      // the authored bytes, including each independent text-string chunk.
      check(Buffer.from(encoded.toString('utf8'), 'utf8').equals(encoded), position, 'Invalid UTF-8 text')
      offset                  = end
    } while (header.isIndefinite)
  }

  check(Buffer.byteLength(string, 'utf8') <= max, position, 'Text exceeds allowed UTF-8 length')
}

export const array            = (value: CborValue, position: string, length?: number): CborArray<CborValue> => {

  check(isCborArray(value) && !isCborMap(value), position, 'Expected array')

  const items                 = value as CborArray<CborValue>

  check(length === undefined || items.length === length, position, 'Incorrect array length')

  return items
}

// Validation identities ignore width, chunking and map order, while retaining
// semantic tags. Never used to encode or replace a transaction's original bytes.
const identityValue           = (value: CborValue): CborValue => {

  if (isCborNumber(value)) {

    return cn(value.toFixed())
  }

  if (Buffer.isBuffer(value)) {

    return Buffer.from(value)
  }

  if (isCborByteString(value)) {

    return Buffer.concat(value.chunks)
  }

  if (isCborTextString(value)) {

    return value.chunks.join('')
  }

  if (isCborString(value)) {

    return value.toString()
  }

  if (isCborTag(value)) {

    const pair                = value.value

    if (
      value.tag.eq(30) &&
      isCborArray(pair) &&
      pair.length === 2 &&
      isCborNumber(pair[0]) &&
      isCborNumber(pair[1]) &&
      pair[0].mod(1).eq(0) &&
      pair[1].mod(1).eq(0) &&
      pair[0].gte(0) &&
      pair[1].gt(0)
    ) {

      const numerator         = BigInt(pair[0].toFixed())
      const denominator       = BigInt(pair[1].toFixed())
      let divisor             = numerator
      let remainder           = denominator

      while (remainder !== 0n) {

        const next            = divisor % remainder

        divisor               = remainder
        remainder             = next
      }

      return createCborTag([cn(numerator / divisor), cn(denominator / divisor)], cn(30))
    }

    return createCborTag(identityValue(value.value), cn(value.tag.toFixed()))
  }

  if (isCborMap(value)) {

    const entries             = value.map(
      ([key, item]) => [identityValue(key), identityValue(item)] as [CborValue, CborValue],
    )
    const map                 = createCborMap<CborValue, CborValue>()

    entries.sort(([a], [b]) => Buffer.compare(encodeCborBuffer(a), encodeCborBuffer(b)))
    map.push(...entries)

    return map
  }

  if (isCborArray(value)) {

    return value.map(identityValue)
  }

  return value
}

export const identity         = (value: CborValue): string => encodeCborBuffer(identityValue(value)).toString('hex')

export const unique           = (items: CborValue[], position: string, key = identity): void => {

  const seen                  = new Set<string>()

  for (const [index, item] of items.entries()) {

    const id                  = key(item)

    check(!seen.has(id), `${position}[${index}]`, 'Duplicate key or set element')
    seen.add(id)
  }
}

export const map              = (
  value:                      CborValue,
  position:                   string,
  nonempty = false,
  uniqueKeys = true,
): CborMap<CborValue, CborValue> => {

  check(isCborMap(value), position, 'Expected map')

  const entries               = value as CborMap<CborValue, CborValue>

  check(!nonempty || entries.length > 0, position, 'Expected nonempty map')

  if (uniqueKeys) {

    unique(
      entries.map(([key]) => key),
      position,
    )
  }

  return entries
}

export const fields           = (
  value:                      CborValue,
  position:                   string,
  allowed:                    number[],
  required:                   number[] = [],
): Map<number, CborValue> => {

  const result                = new Map<number, CborValue>()

  // These keys must be uint32. Check their numeric identity directly instead of
  // cloning and CBOR-encoding every key before checking its type a second time.
  for (const [index, [key, item]] of map(value, position, false, false).entries()) {

    const number              = Number(uint(key, position, maxUint32))

    check(!result.has(number), `${position}[${index}]`, 'Duplicate key or set element')
    check(
      allowed.includes(number),
      `${position}.${number}`,
      'Field is not supported in this Dijkstra structure',
    )
    result.set(number, item)
  }

  for (const key of required) {

    check(result.has(key), `${position}.${key}`, 'Missing required field')
  }

  return result
}

export const tagged           = (value: CborValue, position: string, tag: number): CborValue => {

  check(isCborTag(value) && value.tag.eq(tag), position, `Expected tag ${tag}`)

  return (value as { value: CborValue }).value
}

export const set              = (
  value:                      CborValue,
  position:                   string,
  nonempty = true,
  uniqueItems = true,
): CborArray<CborValue> => {

  const items                 = array(isCborTag(value) ? tagged(value, position, 258) : value, position)

  check(!nonempty || items.length > 0, position, 'Expected nonempty set')

  if (uniqueItems) {

    unique(items, position)
  }

  return items
}

export const credential       = (value: CborValue, position: string): void => {

  const items                 = array(value, position, 2)

  uint(items[0], `${position}.type`, 1n)
  bytes(items[1], `${position}.hash`, 28)
}

export const rewardAccount    = (value: CborValue, position: string): void => {

  const account               = bytes(value, position, 29)

  check(account[0]! >>> 4 === 14 || account[0]! >>> 4 === 15, position, 'Expected reward-account address')
}

export const rational         = (
  value:                      CborValue,
  position:                   string,
  kind:                       'unit' | 'positive' | 'nonnegative',
): void => {

  const pair                  = array(tagged(value, position, 30), position, 2)
  const numerator             = uint(pair[0], `${position}.numerator`)
  const denominator           = uint(pair[1], `${position}.denominator`)

  check(denominator > 0n, position, 'Rational denominator must be positive')
  check(kind !== 'positive' || numerator > 0n, position, 'Rational numerator must be positive')
  check(kind !== 'unit' || numerator <= denominator, position, 'Unit interval exceeds one')
}

export const exUnits          = (value: CborValue, position: string): void => {

  const pair                  = array(value, position, 2)

  uint(pair[0], `${position}.memory`, maxInt64)
  uint(pair[1], `${position}.steps`, maxInt64)
}
