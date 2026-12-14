import {
  type CborByteString,
  decodeCbor,
}                             from '../lib'
import {
  readCborArrayItems,
  readCborHeader,
  skipCborItem,
}                             from '../lib/reader'

export const dijkstraRaw      = (raw: Buffer | string): Buffer => {

  if (typeof raw !== 'string') { return raw }
  if (raw.length % 2 !== 0 || !/^[\da-f]*$/i.test(raw)) { throw new Error('Dijkstra: invalid CBOR hex') }

  return Buffer.from(raw, 'hex')
}

export const dijkstraArray    = (bytes: Buffer, length?: number): Buffer[] => {

  const result                = readCborArrayItems(bytes, 0)

  if (result.nextOffset !== bytes.length || (length !== undefined && result.items.length !== length)) {

    throw new Error(`Dijkstra: expected array${length === undefined ? '' : ` of length ${length}`} without trailing bytes`)
  }

  return result.items
}

export const dijkstraUInt     = (bytes: Buffer, max = 0xffffffffffffffffn): bigint => {

  const header                = readCborHeader(bytes, 0)

  if (header.major !== 0 || header.value === undefined || header.headerLength !== bytes.length || BigInt(header.value) > max) {

    throw new Error('Dijkstra: expected bounded unsigned integer')
  }

  return BigInt(header.value)
}

export const dijkstraBytes    = (bytes: Buffer, length?: number): Buffer => {

  const header                = readCborHeader(bytes, 0)

  if (header.major === 2 && header.isIndefinite) {

    if (skipCborItem(bytes, 0) !== bytes.length) { throw new Error('Dijkstra: trailing byte string data') }

    const { chunks }          = decodeCbor(bytes) as CborByteString
    const payload             = chunks.length === 1 ? chunks[0]! : Buffer.concat(chunks)

    if (length !== undefined && payload.length !== length) { throw new Error('Dijkstra: byte string size mismatch') }

    return payload
  }

  if (header.major !== 2 || header.isIndefinite || header.length === undefined
    || BigInt(header.length) !== BigInt(bytes.length - header.headerLength)
    || (length !== undefined && BigInt(header.length) !== BigInt(length))) {

    throw new Error('Dijkstra: expected definite byte string of the required size')
  }

  return bytes.subarray(header.headerLength)
}

export const dijkstraIsNull   = (bytes: Buffer): boolean => bytes.length === 1 && bytes[0] === 0xf6
export const dijkstraBool     = (bytes: Buffer): boolean => {

  if (bytes.length !== 1 || (bytes[0] !== 0xf4 && bytes[0] !== 0xf5)) { throw new Error('Dijkstra: expected boolean') }

  return bytes[0] === 0xf5
}

/** Preserve map values as views, rejecting duplicate keys before a Map can hide them. */
export const dijkstraFields   = (bytes: Buffer): Map<number, Buffer> => {

  const header                = readCborHeader(bytes, 0)

  if (header.major !== 5) { throw new Error('Dijkstra: expected field map') }

  const fields                = new Map<number, Buffer>()
  let offset                  = header.headerLength
  let remaining               = header.isIndefinite ? undefined : BigInt(header.length!)

  while (remaining === undefined ? bytes[offset] !== 0xff : remaining > 0n) {

    const keyEnd              = skipCborItem(bytes, offset)
    const key                 = Number(dijkstraUInt(bytes.subarray(offset, keyEnd), 0xffffffffn))
    const end                 = skipCborItem(bytes, keyEnd)

    if (fields.has(key)) { throw new Error('Dijkstra: duplicate field key') }

    fields.set(key, bytes.subarray(keyEnd, end))
    offset                    = end

    if (remaining !== undefined) { remaining-- }
  }

  if (header.isIndefinite) { offset++ }
  if (offset !== bytes.length) { throw new Error('Dijkstra: trailing map bytes') }

  return fields
}

export const dijkstraSet      = (bytes: Buffer): Buffer[] => {

  const header                = readCborHeader(bytes, 0)

  if (header.major === 6) {

    if (header.value === undefined || BigInt(header.value) !== 258n) { throw new Error('Dijkstra: expected set tag 258') }

    return dijkstraArray(bytes.subarray(header.headerLength))
  }

  return dijkstraArray(bytes)
}
