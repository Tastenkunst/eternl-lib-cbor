import {
  type PlutusData,
  decodePlutusData,
}                             from '../decode'
import {
  type EncodedPlutusData,
  encodePlutusData,
}                             from '../encode'
import {
  UPLC_ERROR,
  UplcError,
}                             from '../error/uplc'
import {
  type CborValue,
  cn,
  createCborArray,
  createCborMap,
  createCborTag,
  decodeCbor,
  encodeCborBuffer,
  isCborArray,
  isCborBuffer,
  isCborByteString,
  isCborMap,
  isCborNumber,
  isCborTag,
}                             from '../lib'
import { checkDepth }         from './flat'

const dataBytes               = (bytes: Buffer): CborValue => {

  if (bytes.length <= 64)      { return Buffer.from(bytes) }

  const chunks                = createCborArray<Buffer>()

  for (let offset = 0; offset < bytes.length; offset += 64) {

    chunks.push(Buffer.from(bytes.subarray(offset, offset + 64)))
  }

  return { chunks }
}

const integer                = (value: bigint): CborValue => {

  const magnitude             = value < 0n ? -value - 1n : value

  if (magnitude <= 0xffff_ffff_ffff_ffffn) { return cn(value) }

  const hex                   = magnitude.toString(16)
  const bytes                 = Buffer.from(hex.padStart(hex.length + hex.length % 2, '0'), 'hex')

  return createCborTag(dataBytes(bytes), cn(value < 0n ? 3 : 2))
}

// Normalize only the UPLC data boundary. Ordinary transaction/datum encoding
// continues preserving its original encoding metadata. Nonempty collections
// are indefinite and long byte strings use 64-byte chunks.
const normalizeData           = (value: CborValue, maxDepth: number, depth = 0): CborValue => {

  checkDepth(depth, maxDepth)

  const child                 = (item: CborValue) => normalizeData(item, maxDepth, depth + 1)
  const fail                  = (): never => { throw new UplcError(UPLC_ERROR.INVALID, 'Plutus data constant') }

  if (isCborNumber(value))     { return integer(value.toBigInt()) }
  if (isCborBuffer(value))     { return dataBytes(value) }
  if (isCborByteString(value)) { return dataBytes(Buffer.concat(value.chunks)) }

  if (isCborMap(value)) {

    const result              = createCborMap<CborValue, CborValue>(value.length ? 'indefinite' : 'definite')

    for (const [key, item] of value) { result.push([child(key), child(item)]) }

    return result
  }

  if (isCborArray(value)) {

    const result              = createCborArray<CborValue>(value.length ? 'indefinite' : 'definite')

    for (const item of value)  { result.push(child(item)) }

    return result
  }

  if (isCborTag(value)) {

    const tag                 = value.tag.toBigInt()

    if (tag === 2n || tag === 3n) {

      const bytes             = isCborBuffer(value.value) ? value.value
        : isCborByteString(value.value) ? Buffer.concat(value.value.chunks) : fail()
      const magnitude         = bytes.length ? BigInt(`0x${bytes.toString('hex')}`) : 0n

      return integer(tag === 2n ? magnitude : -magnitude - 1n)
    }

    let alternative: bigint
    let fields: CborValue

    if (tag >= 121n && tag <= 127n) {

      alternative             = tag - 121n
      fields                  = value.value

    } else if (tag >= 1280n && tag <= 1400n) {

      alternative             = tag - 1280n + 7n
      fields                  = value.value

    } else if (tag === 102n && isCborArray(value.value) && !isCborMap(value.value) &&
      value.value.length === 2 && isCborNumber(value.value[0])) {

      alternative             = value.value[0].toBigInt()
      fields                  = value.value[1]!

    } else { return fail() }

    if (alternative < 0n || alternative > 0xffff_ffff_ffff_ffffn || !isCborArray(fields) || isCborMap(fields)) { return fail() }

    const normalized          = child(fields)

    if (alternative < 7n)     { return createCborTag(normalized, cn(121n + alternative)) }
    if (alternative < 128n)   { return createCborTag(normalized, cn(1280n + alternative - 7n)) }

    return createCborTag([cn(alternative), normalized], cn(102))
  }

  return fail()
}

export const decodeUplcData   = (bytes: Buffer, maxDepth: number): PlutusData => {

  // Validate before handing data to the existing permissive ledger decoder.
  const encoded               = normalizeData(decodeCbor(bytes), maxDepth)

  return decodePlutusData(encoded as EncodedPlutusData)
}

export const encodeUplcData   = (value: PlutusData, maxDepth: number): Buffer => {

  return encodeCborBuffer(normalizeData(encodePlutusData(value), maxDepth))
}
