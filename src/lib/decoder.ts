import { type CborHex }       from '@eternl/primitives'

import {
  ADDITIONAL_INFO,
  CBOR_ENCODING,
  MAJOR_TYPE,
}                             from './constants'
import {
  type BufferState,
  type CborAdditionalInfo,
  type CborArray,
  type CborBuffer,
  type CborByteString,
  type CborHexString,
  type CborMap,
  type CborNumber,
  type CborTextString,
  type CborValue,
  type DecodeOptions,
  type SizeInfo,
  type TagType,
  CborString,
  cn,
  createCborArray,
  createCborBuffer,
  createCborByteString,
  createCborMap,
  createCborTag,
  createCborTextString,
  getAdditionalInfo,
  getMajorType,
  isCborString,
}                             from './values'

interface DecoderState {
  buffer:                     Buffer
  offset:                     number
  trackPositions?:            boolean
}

const isBreakByte             = (state: DecoderState): boolean => { // Check if the next byte is the break byte (0xff)

  if (state.offset >= state.buffer.length) { return false }

  return state.buffer[state.offset]! === 0xff
}
const consumeBreakByte        = (state: DecoderState): void => { // Consume the break byte (0xff) and advance offset

  const byte                  = readUint8(state)

  if (byte !== 0xff) {

    throw new Error(`Expected break byte (0xff) but got 0x${byte.toString(16)}`)
  }
}
const readChunklessIndefiniteByteString = (
  state:                      DecoderState,
  offsetStart:                number
): CborByteString => {

  const start                 = state.offset

  while (!isBreakByte(state)) {

    if (state.offset >= state.buffer.length) {

      throw new Error(`Unexpected end of chunkless indefinite byte string at offset ${start}`)
    }

    state.offset             += 1
  }

  const chunk                 = createCborBuffer(state.buffer, start, state.offset - start)

  consumeBreakByte(state)

  const value                 = createCborByteString([ chunk ])

  if (state.trackPositions === true) {

    value.bytes               = createCborBuffer(state.buffer, offsetStart, state.offset - offsetStart)
  }

  return value
}
const ensureBytes             = (state: DecoderState, count: number): void => {

  if (state.offset + count > state.buffer.length) {

    throw new Error(`Unexpected end of CBOR data: need ${count} bytes at offset ${state.offset}, buffer length ${state.buffer.length}`)
  }
}

const readUint8               = (state: DecoderState): number => { // Read a single byte and advance offset

  ensureBytes(state, 1)

  const value                 = state.buffer[state.offset]!

  state.offset                += 1

  return value
}
const readUint16              = (state: DecoderState): number => { // Read 2 bytes (big-endian) and advance offset

  ensureBytes(state, 2)

  const value                 = state.buffer.readUInt16BE(state.offset)

  state.offset                += 2

  return value
}
const readUint32              = (state: DecoderState): number => { // Read 4 bytes (big-endian) and advance offset

  ensureBytes(state, 4)

  const value                 = state.buffer.readUInt32BE(state.offset)

  state.offset                += 4

  return value
}
const readUint64              = (state: DecoderState): number | bigint => { // Read 8 bytes (big-endian) and advance offset

  // Returns a number if it fits in JavaScript's safe integer range, otherwise BigInt

  ensureBytes(state, 8)

  const value                 = state.buffer.readBigUInt64BE(state.offset)

  state.offset                += 8

  // Return number if it fits in safe integer range, otherwise BigInt
  if (value <= Number.MAX_SAFE_INTEGER) { return Number(value) }

  return value
}
const readFloat16             = (state: DecoderState): number => { // Read float16 (half-precision float)

  // Note: Cardano rarely uses floats, but we support it for completeness

  ensureBytes(state, 2)

  const bytes                 = state.buffer.readUInt16BE(state.offset)

  state.offset                += 2

  // IEEE 754 half-precision: 1 sign bit, 5 exponent bits, 10 mantissa bits
  const sign                  = (bytes & 0x8000) >> 15
  const exponent              = (bytes & 0x7c00) >> 10
  const fraction              = (bytes & 0x03ff)

  if (exponent === 0) {

    // Subnormal or zero
    return (sign ? -1 : 1) * Math.pow(2, -14) * (fraction / 1024)

  } else if (exponent === 0x1f) {

    // Infinity or NaN
    return fraction ? NaN : (sign ? -Infinity : Infinity)
  }

  // Normalized value
  return (sign ? -1 : 1) * Math.pow(2, exponent - 15) * (1 + fraction / 1024)
}
const readFloat32             = (state: DecoderState): number => { // Read float32 (single-precision float)

  ensureBytes(state, 4)

  const value                 = state.buffer.readFloatBE(state.offset)

  state.offset                += 4

  return value
}
const readFloat64             = (state: DecoderState): number => { // Read float64 (double-precision float)

  ensureBytes(state, 8)

  const value = state.buffer.readDoubleBE(state.offset)

  state.offset += 8

  return value
}

// Decode length from additional info
// Returns:
// - For 0-23: The value itself
// - For 24-27: Read 1, 2, 4, or 8 bytes
// - For 31: -1 (indefinite length)
// - Otherwise: Error
const decodeLength            = (state: DecoderState, additionalInfo: number): number => {

  if (additionalInfo < 24)    { return additionalInfo }

  switch (additionalInfo) {

    case ADDITIONAL_INFO.UINT8_FOLLOWS:  return  readUint8(state)
    case ADDITIONAL_INFO.UINT16_FOLLOWS: return readUint16(state)
    case ADDITIONAL_INFO.UINT32_FOLLOWS: return readUint32(state)
    case ADDITIONAL_INFO.UINT64_FOLLOWS: {

      const value             = readUint64(state)

      if (typeof value === 'bigint') { throw new Error('Length exceeds maximum safe integer') }

      return value
    }
    case ADDITIONAL_INFO.INDEFINITE:     return -1 // Indefinite length marker

    default: throw new Error(`Invalid additional info: ${additionalInfo}`)
  }
}
type ContainerFrame =
  | { kind: 'array', start: number, remaining: number, value: CborArray<CborValue> }
  | { kind: 'map', start: number, remaining: number, value: CborMap<CborValue, CborValue>, hasKey: boolean, key?: CborValue }
  | { kind: 'tag', start: number, tag: TagType }

const trackValue              = (state: DecoderState, value: CborValue, start: number): void => {

  if (state.trackPositions === true && typeof value === 'object' && value !== null) {

    (value as BufferState).bytes = createCborBuffer(state.buffer, start, state.offset - start)
  }
}

// Keep nesting on the heap: a valid 16 KiB native script can contain more than
// ten thousand CBOR arrays. Scalar and chunk decoding retain their byte rules.
const decodeNext              = (state: DecoderState): CborValue => {

  const frames                = [] as ContainerFrame[]

  for (;;) {

    if (state.offset >= state.buffer.length) { throw new Error('Unexpected end of CBOR data') }

    const start               = state.offset
    const initialByte         = readUint8(state)
    const majorType           = getMajorType(initialByte)
    const additionalInfo      = getAdditionalInfo(initialByte)
    let value: CborValue

    switch (majorType) {

      case MAJOR_TYPE.UNSIGNED_INT:    value = decodeUnsignedInt(state, additionalInfo); break
      case MAJOR_TYPE.NEGATIVE_INT:    value = decodeNegativeInt(state, additionalInfo); break
      case MAJOR_TYPE.BYTE_STRING:     value = decodeByteString(state, additionalInfo); break
      case MAJOR_TYPE.TEXT_STRING:     value = decodeTextString(state, additionalInfo); break
      case MAJOR_TYPE.SIMPLE_OR_FLOAT: value = decodeSimpleOrFloat(state, additionalInfo); break
      case MAJOR_TYPE.TAG:
        frames.push({ kind: 'tag', start, tag: decodeUnsignedInt(state, additionalInfo) })
        continue
      case MAJOR_TYPE.ARRAY:
      case MAJOR_TYPE.MAP: {

        const remaining       = decodeLength(state, additionalInfo)
        const encoding        = remaining < 0 ? CBOR_ENCODING.INDEFINITE : undefined
        const frame: ContainerFrame = majorType === MAJOR_TYPE.ARRAY
          ? { kind: 'array', start, remaining, value: createCborArray(encoding) }
          : { kind: 'map', start, remaining, value: createCborMap(encoding), hasKey: false }

        // Only non-minimal definite heads need extra state on the common path.
        if ((additionalInfo === 24 && remaining < 24)
          || (additionalInfo === 25 && remaining <= 0xff)
          || (additionalInfo === 26 && remaining <= 0xffff)
          || (additionalInfo === 27 && remaining <= 0xffffffff)) {

          frame.value.additionalInfo = additionalInfo
        }

        if (remaining !== 0 && !(remaining < 0 && isBreakByte(state))) {

          frames.push(frame)
          continue
        }

        if (remaining < 0) { consumeBreakByte(state) }

        value                 = frame.value
        break
      }
      default: throw new Error(`Unknown major type: ${majorType}`)
    }

    trackValue(state, value, start)

    for (;;) {

      const frame             = frames.at(-1)

      if (!frame)             { return value }

      if (frame.kind === 'tag') {

        const tagged          = createCborTag(value, frame.tag)
        const info            = (value as SizeInfo | null | undefined)?.additionalInfo

        if (info !== undefined) { tagged.additionalInfo = info }

        value                 = tagged
      }
      else {

        if (frame.kind === 'array') {

          frame.value.push(value)
        }
        else if (!frame.hasKey) {

          frame.key           = value
          frame.hasKey        = true
          break
        }
        else {

          frame.value.push([frame.key, value])
          frame.key           = undefined
          frame.hasKey        = false
        }

        if (frame.remaining > 0) { frame.remaining-- }

        if (frame.remaining !== 0) {

          if (frame.remaining > 0 || !isBreakByte(state)) { break }

          consumeBreakByte(state)
        }

        value                 = frame.value
      }

      frames.pop()
      trackValue(state, value, frame.start)
    }
  }
}

const decodeUnsignedInt       = (state: DecoderState, additionalInfo: CborAdditionalInfo): CborNumber => {

  if (additionalInfo === ADDITIONAL_INFO.INDEFINITE) {

    throw new Error('Indefinite length not supported for integers')
  }

  if (additionalInfo < 24)    { return cn(additionalInfo) }

  let value: number | bigint

  switch (additionalInfo) {
    case ADDITIONAL_INFO.UINT8_FOLLOWS:  value =  readUint8(state); break
    case ADDITIONAL_INFO.UINT16_FOLLOWS: value = readUint16(state); break
    case ADDITIONAL_INFO.UINT32_FOLLOWS: value = readUint32(state); break
    case ADDITIONAL_INFO.UINT64_FOLLOWS: value = readUint64(state); break
    default:
      throw new Error(`Invalid additional info for integer: ${additionalInfo}`)
  }

  return cn(value, additionalInfo)
}
const decodeNegativeInt       = (state: DecoderState, additionalInfo: CborAdditionalInfo): CborNumber => {

  if (additionalInfo === ADDITIONAL_INFO.INDEFINITE) {

    throw new Error('Indefinite length not supported for integers')
  }

  if (additionalInfo < 24)    { return cn(-1 - additionalInfo) }

  let value: number | bigint

  switch (additionalInfo) {
    case ADDITIONAL_INFO.UINT8_FOLLOWS:   value =  readUint8(state); break
    case ADDITIONAL_INFO.UINT16_FOLLOWS:  value = readUint16(state); break
    case ADDITIONAL_INFO.UINT32_FOLLOWS:  value = readUint32(state); break
    case ADDITIONAL_INFO.UINT64_FOLLOWS:  value = readUint64(state); break
    default:
      throw new Error(`Invalid additional info for integer: ${additionalInfo}`)
  }

  if (typeof value === 'number') {

    // For negative integers, the value is -1 - n
    return cn(-1 - value, additionalInfo)

  } else {

    // BigInt case - use Big for large values
    // Formula: -1 - n = -(n + 1)
    // return new EncodedBig(new EncodedBig(value.toString()).plus(1).times(-1), additionalInfo)

    return cn(-1n - value, additionalInfo)
  }
}
const decodeByteString        = (state: DecoderState, additionalInfo: CborAdditionalInfo): CborBuffer | CborByteString => {

  if (additionalInfo === ADDITIONAL_INFO.INDEFINITE) {

    // Indefinite byte string: 0x5f + chunks + 0xff
    const chunks: CborBuffer[] = []

    const offsetStart         = state.offset - 1

    while (!isBreakByte(state)) {

      // Each chunk must be a definite byte string
      const initialByte         = readUint8(state)
      const chunkMajorType      = getMajorType(initialByte)
      const chunkAdditionalInfo = getAdditionalInfo(initialByte)

      if (chunkMajorType      !== MAJOR_TYPE.BYTE_STRING) {

        state.offset          -= 1

        return readChunklessIndefiniteByteString(state, offsetStart)
      }
      if (chunkAdditionalInfo === ADDITIONAL_INFO.INDEFINITE) { throw new Error('Indefinite byte string chunk cannot be indefinite') }

      const length            = decodeLength(state, chunkAdditionalInfo)

      // TODO: Here we would need to assert that the length does not exceed some maximum total length,
      //  e.g.
      //      4:                ipv4
      //      8: distinct_bytes
      //     16: distinct_bytes ipv6
      //     20: distinct_bytes
      //     24: distinct_bytes
      //     28: hash28
      //     30: distinct_bytes
      //     32: distinct_bytes chain_code hash32 vkey vrf_vkey kes_vkey
      //     64: signkey_kes signature
      //    448: kes_signature
      //  <= 32: asset_name
      //  <= 64: bounded_bytes metadatum

      ensureBytes(state, length)

      chunks.push(createCborBuffer(state.buffer, state.offset, length, chunkAdditionalInfo)) // Copy the chunk

      state.offset            += length
    }

    consumeBreakByte(state)

    return createCborByteString(chunks)
  }

  // Definite byte string
  const length                = decodeLength(state, additionalInfo)

  ensureBytes(state, length)

  const bytes                 = createCborBuffer(state.buffer, state.offset, length, additionalInfo)

  state.offset                += length

  return bytes
}
const decodeTextString        = (state: DecoderState, additionalInfo: CborAdditionalInfo): CborString | CborTextString => {

  if (additionalInfo === ADDITIONAL_INFO.INDEFINITE) {

    // Indefinite text string: 0x7f + chunks + 0xff
    const chunks: string[]    = []
    let chunkHeads: (CborAdditionalInfo | undefined)[] | undefined

    while (!isBreakByte(state)) {

      // Each chunk must be a definite text string
      const initialByte         = readUint8(state)
      const chunkMajorType      = getMajorType(initialByte)
      const chunkAdditionalInfo = getAdditionalInfo(initialByte)

      if (chunkMajorType      !==      MAJOR_TYPE.TEXT_STRING) { throw new Error('Indefinite text string chunk must be a text string') }
      if (chunkAdditionalInfo === ADDITIONAL_INFO.INDEFINITE)  { throw new Error('Indefinite text string chunk cannot be indefinite') }

      const length            = decodeLength(state, chunkAdditionalInfo)

      ensureBytes(state, length)

      const chunk             = state.buffer.subarray(state.offset, state.offset + length).toString('utf8')

      state.offset            += length

      if ((chunkAdditionalInfo === 24 && length < 24)
        || (chunkAdditionalInfo === 25 && length <= 0xff)
        || (chunkAdditionalInfo === 26 && length <= 0xffff)
        || (chunkAdditionalInfo === 27 && length <= 0xffffffff)) {

        chunkHeads ??= []
        chunkHeads[chunks.length] = chunkAdditionalInfo
      }

      chunks.push(chunk)
    }

    consumeBreakByte(state)

    const text                = createCborTextString(chunks)

    if (chunkHeads)           { text.chunkAdditionalInfo = chunkHeads }

    return text
  }

  const length                = decodeLength(state, additionalInfo)

  ensureBytes(state, length)

  const text                  = state.buffer.subarray(state.offset, state.offset + length).toString('utf8')

  state.offset                += length

  const value                 = new CborString(text, additionalInfo === ADDITIONAL_INFO.UINT8_FOLLOWS && length < 24)

  if ((additionalInfo === 25 && length <= 0xff)
    || (additionalInfo === 26 && length <= 0xffff)
    || (additionalInfo === 27 && length <= 0xffffffff)) {

    value.additionalInfo      = additionalInfo
  }

  return value
}
const decodeSimpleOrFloat     = (state: DecoderState, additionalInfo: CborAdditionalInfo): CborValue => {

  // Simple values
  if (additionalInfo === 20)  { return false }
  if (additionalInfo === 21)  { return true }
  if (additionalInfo === 22)  { return null }
  if (additionalInfo === 23)  { return undefined }

  // Floats are not used in Cardano CBOR data
  // throw new Error(`Unsupported simple value: ${additionalInfo}`)

  // Floats
  if (additionalInfo === 25)  { return readFloat16(state) }
  if (additionalInfo === 26)  { return readFloat32(state) }
  if (additionalInfo === 27)  { return readFloat64(state) }

  // Simple values 0-19
  if (additionalInfo   < 20)  { return additionalInfo }

  // Simple values with 1-byte value
  if (additionalInfo === 24)  { return readUint8(state) }

  throw new Error(`Unsupported simple value: ${additionalInfo}`)
}

export const decodeCbor       = (
  cbor:                       Buffer | CborHexString | CborHex,
  options?:                   DecodeOptions
): CborValue => {

  let buffer: Buffer

  if (Buffer.isBuffer(cbor)) {

    buffer                    = cbor

  } else if (Buffer.isBuffer((cbor as CborHexString).bytes)) {

    buffer                    = (cbor as CborHexString).bytes!

  } else if (isCborString(cbor)) {

    buffer                    = Buffer.from(cbor.toString(), 'hex')

  } else {

    throw new Error('Input must be a Buffer or hex string')
  }

  const state: DecoderState   = {
    buffer,
    offset:                   0
  }

  if (options?.trackPositions !== undefined) {

    state.trackPositions      = options.trackPositions
  }

  const value                 = decodeNext(state)

  // Verify we consumed the entire buffer
  if (state.offset !== buffer.length) {

    throw new Error(`CBOR data contains extra bytes: decoded ${state.offset} bytes but buffer has ${buffer.length} bytes`)
  }

  return value
}
