import { Big }                from '@eternl/big'
import { type CborHex }       from '@eternl/primitives'

import {
  ADDITIONAL_INFO,
  MAJOR_TYPE,
}                             from './constants'
import {
  type CborAdditionalInfo,
  type CborArray,
  type CborBuffer,
  type CborByteString,
  type CborMajorType,
  type CborMap,
  type CborNumber,
  type CborTag,
  type CborTextString,
  type CborValue,
  CborString,
  isCborArray,
  isCborBuffer,
  isCborByteString,
  isCborMap,
  isCborNumber,
  isCborString,
  isCborTag,
  isCborTextString,
  isIndefinite,
  makeInitialByte,
}                             from './values'

interface EncoderState {
  buffers:                    Buffer[]
}

const BREAK_BYTE              = 0xff
const FALSE_BYTE              = 0xf4
const TRUE_BYTE               = 0xf5
const NULL_BYTE               = 0xf6
const UNDEFINED_BYTE          = 0xf7
const ZERO                    = '0'
const MAX_UINT64_STR          = '18446744073709551615'

// ########
// ENCODING
// ########

const appendBuffer            = (state: EncoderState, buffer: Buffer): void => {

  state.buffers.push(buffer)
}
const appendByte              = (state: EncoderState, byte: number): void => {

  state.buffers.push(Buffer.from([byte]))
}

// Encode an unsigned integer with the given major type
// Automatically chooses the smallest encoding, except when uintSize is specified
// For arguments > 2^64-1, uses positive/negative CBOR bignum tags (2/3).
const encodeUint              = (
  state:                      EncoderState,
  majorType:                  CborMajorType,
  _numValue:                  bigint | CborNumber,
  uintSize?:                  CborAdditionalInfo | undefined
): void => {

  // Check if value exceeds uint64 max (2^64 - 1 = 18,446,744,073,709,551,615)
  // Use string comparison to avoid BigInt
  const numValue              = typeof _numValue === 'bigint' ? _numValue : _numValue.toBigInt() // Ensure it's a BigInt for comparison
  const valueStr              = numValue.toString() // Convert to string for comparison

  // Check if we need bignum tag (value > 2^64-1)
  const needsBignum = valueStr.length   > MAX_UINT64_STR.length ||
                     (valueStr.length === MAX_UINT64_STR.length && valueStr > MAX_UINT64_STR)

  if (needsBignum) {

    // Negative integers store -1-n as the argument; tag 3 preserves that sign.
    const tagHeader           = makeInitialByte(MAJOR_TYPE.TAG, majorType === MAJOR_TYPE.NEGATIVE_INT ? 3 : 2)

    appendByte(state, tagHeader)

    // Convert decimal string to big-endian bytes without using BigInt
    const bytes               = decimalStringToBytes(valueStr)

    // Encode the byte string
    encodeUint(state, MAJOR_TYPE.BYTE_STRING, Big(bytes.length))
    appendBuffer(state, bytes)

    return
  }

  let header: number
  let additional: Buffer | null = null

  if (numValue < 24n) {

    // Direct encoding in initial byte
    header                    = makeInitialByte(majorType, Number(numValue))

  } else {

    if (!uintSize) {

      if (numValue < 256n) {

        uintSize               = ADDITIONAL_INFO.UINT8_FOLLOWS

      } else if (numValue < 65536n) {

        uintSize               = ADDITIONAL_INFO.UINT16_FOLLOWS

      } else if (numValue < 4294967296n) {

        uintSize               = ADDITIONAL_INFO.UINT32_FOLLOWS

      } else {

        uintSize               = ADDITIONAL_INFO.UINT64_FOLLOWS
      }
    }

    header                      = makeInitialByte(majorType, uintSize)

    if (uintSize === ADDITIONAL_INFO.UINT8_FOLLOWS) {

      // 1-byte follows after initial byte
      additional                = Buffer.from([Number(numValue)])

    } else if (uintSize === ADDITIONAL_INFO.UINT16_FOLLOWS) {

      // 2-byte follows after initial byte
      additional                = Buffer.allocUnsafe(2)
      additional.writeUInt16BE(Number(numValue), 0)

    } else if (uintSize === ADDITIONAL_INFO.UINT32_FOLLOWS) {

      // 4-byte follows after initial byte
      additional                = Buffer.allocUnsafe(4)
      additional.writeUInt32BE(Number(numValue), 0)

    } else if (uintSize === ADDITIONAL_INFO.UINT64_FOLLOWS) {

      // 8-byte follows after initial byte
      additional                = Buffer.allocUnsafe(8)
      additional.writeBigUInt64BE(BigInt(numValue), 0)

    } else {

      throw new Error(`Invalid uintSize for encoding unsigned integer: ${uintSize}`)
    }
  }

  appendByte(state, header)

  if (additional) { appendBuffer(state, additional) }
}

// Convert decimal string to big-endian bytes
// Uses long division algorithm to avoid BigInt dependency
const decimalStringToBytes    = (decimal: string): Buffer =>{

  if (decimal === ZERO)       { return Buffer.from([0]) }

  const bytes: number[]       = []

  let num                     = decimal

  // Repeatedly divide by 256, collect remainders as bytes
  while (num !== ZERO) {

    let remainder             = 0
    let quotient              = ''

    // Long division: divide decimal string by 256
    for (let i = 0; i < num.length; i++) {

      const digit             = parseInt(num[i]!, 10)
      const current           = remainder * 10 + digit
      const q                 = Math.floor(current / 256)

      if (quotient.length > 0 || q > 0) {

        quotient              += q
      }

      remainder               = current % 256
    }

    bytes.unshift(remainder)

    num                       = quotient || ZERO
  }

  return Buffer.from(bytes)
}

const encodeUintForced        = (
  state:                      EncoderState,
  majorType:                  CborMajorType,
  value:                      bigint,
  additionalInfo:             CborAdditionalInfo
): void => {

  // An edited value may outgrow its original head. Preserve widths only while
  // they can represent the current value; never truncate an edit.
  if ((additionalInfo === 24 && value > 0xffn)
    || (additionalInfo === 25 && value > 0xffffn)
    || (additionalInfo === 26 && value > 0xffffffffn)
    || (additionalInfo === 27 && value > 0xffffffffffffffffn)) {

    return encodeUint(state, majorType, value)
  }

  if (additionalInfo === ADDITIONAL_INFO.UINT64_FOLLOWS) {

    appendByte(state, makeInitialByte(majorType, ADDITIONAL_INFO.UINT64_FOLLOWS))
    const bytes               = [
      (value >> 56n) & 0xFFn,
      (value >> 48n) & 0xFFn,
      (value >> 40n) & 0xFFn,
      (value >> 32n) & 0xFFn,
      (value >> 24n) & 0xFFn,
      (value >> 16n) & 0xFFn,
      (value >>  8n) & 0xFFn,
      value & 0xFFn
    ].map(Number)

    for (const byte of bytes) { appendByte(state, byte) }

  } else if (additionalInfo === ADDITIONAL_INFO.UINT32_FOLLOWS) {

    appendByte(state, makeInitialByte(majorType, ADDITIONAL_INFO.UINT32_FOLLOWS))
    const bytes               = [
      (value >> 24n) & 0xFFn,
      (value >> 16n) & 0xFFn,
      (value >> 8n) & 0xFFn,
      value & 0xFFn
    ].map(Number)

    for (const byte of bytes) { appendByte(state, byte) }

  } else if (additionalInfo === ADDITIONAL_INFO.UINT16_FOLLOWS) {

    appendByte(state, makeInitialByte(majorType, ADDITIONAL_INFO.UINT16_FOLLOWS))
    const bytes               = [
      (value >> 8n) & 0xFFn,
      value & 0xFFn
    ].map(Number)

    for (const byte of bytes) { appendByte(state, byte) }

  } else if (additionalInfo === ADDITIONAL_INFO.UINT8_FOLLOWS) {

    appendByte(state, makeInitialByte(majorType, ADDITIONAL_INFO.UINT8_FOLLOWS))
    appendByte(state, Number(value & 0xFFn))

  } else {

    encodeUint(state, majorType, BigInt(value))
  }
}

const encodeCborNumber        = (
  state:                      EncoderState,
  num:                        CborNumber
): void => {

  const bigIntValue           = num.toBigInt()
  const isNegative            = bigIntValue < 0n
  const absValue              = isNegative ? -bigIntValue : bigIntValue

  if (typeof num.additionalInfo === 'number') {

    if (isNegative) { return encodeUintForced(state, MAJOR_TYPE.NEGATIVE_INT, absValue - 1n, num.additionalInfo) }
    else            { return encodeUintForced(state, MAJOR_TYPE.UNSIGNED_INT, absValue,      num.additionalInfo) }

  } else {

    if (isNegative) { return       encodeUint(state, MAJOR_TYPE.NEGATIVE_INT, absValue - 1n) }
    else            { return       encodeUint(state, MAJOR_TYPE.UNSIGNED_INT, absValue) }
  }
}

const encodeByteString        = (state: EncoderState, value: CborBuffer,
                                 uintSize?: CborAdditionalInfo | undefined): void => {

  if (value.byteChunks !== undefined) {

    appendByte(state, makeInitialByte(MAJOR_TYPE.BYTE_STRING, ADDITIONAL_INFO.INDEFINITE))

    let offset                = 0

    for (const chunk of value.byteChunks) {

      const end               = Math.min(offset + chunk.length, value.length)

      encodeByteString(state, value.subarray(offset, end), chunk.additionalInfo)
      offset                  = end
    }

    if (offset < value.length) { encodeByteString(state, value.subarray(offset)) }

    appendByte(state, BREAK_BYTE)
    return
  }

  if (typeof uintSize === 'number') {

    encodeUintForced(state, MAJOR_TYPE.BYTE_STRING, BigInt(value.length), uintSize)

  } else if ((value as CborBuffer).additionalInfo !== undefined) {

    encodeUintForced(state, MAJOR_TYPE.BYTE_STRING, BigInt(value.length), value.additionalInfo!)

  } else {

    encodeUint(state, MAJOR_TYPE.BYTE_STRING, BigInt(value.length))
  }

  appendBuffer(state, value)
}
const encodeCborString        = (state: EncoderState, value: CborString | string): void => {

  const bytes                 = Buffer.from(value.toString(), 'utf8')
  const _cborString           = value as CborString

  if (_cborString.additionalInfo !== undefined) {

    encodeUintForced(state, MAJOR_TYPE.TEXT_STRING, BigInt(bytes.length), _cborString.additionalInfo)
    appendBuffer(state, bytes)
    return
  }

  if (_cborString.explicitLength && bytes.length < 24) {

    appendByte(state, makeInitialByte(MAJOR_TYPE.TEXT_STRING, ADDITIONAL_INFO.UINT8_FOLLOWS))
    appendByte(state, bytes.length)
    appendBuffer(state, bytes)

    return
  }

  encodeUint(state, MAJOR_TYPE.TEXT_STRING, BigInt(bytes.length))
  appendBuffer(state, bytes)
}
const encodeCborByteString    = (state: EncoderState, value: CborByteString): void => {

  const header                = makeInitialByte(MAJOR_TYPE.BYTE_STRING, ADDITIONAL_INFO.INDEFINITE)

  appendByte(state, header)

  // Encode each chunk as a definite byte string
  for (const chunk of value.chunks) {

    encodeByteString(state, chunk)
  }

  appendByte(state, BREAK_BYTE)
}
const encodeCborTextString    = (state: EncoderState, value: CborTextString): void => {

  const header                = makeInitialByte(MAJOR_TYPE.TEXT_STRING, ADDITIONAL_INFO.INDEFINITE)

  appendByte(state, header)

  // Encode each chunk as a definite text string
  for (let index = 0; index < value.chunks.length; index++) {

    const additionalInfo      = value.chunkAdditionalInfo?.[index]
    const chunk               = value.chunks[index]!

    if (additionalInfo === undefined) { encodeCborString(state, chunk) }
    else {

      const text              = new CborString(chunk, false)

      text.additionalInfo     = additionalInfo
      encodeCborString(state, text)
    }
  }

  appendByte(state, BREAK_BYTE)
}
const encodeLeaf              = (state: EncoderState, value: CborValue,
                                 uintSize?: CborAdditionalInfo | undefined): void => {

  if (value === null)                   { return            appendByte(state, NULL_BYTE) }
  if (value === undefined)              { return            appendByte(state, UNDEFINED_BYTE) }
  if (value === false)                  { return            appendByte(state, FALSE_BYTE) }
  if (value === true)                   { return            appendByte(state, TRUE_BYTE)  }

  if (isCborBuffer(value))              { return      encodeByteString(state, value, uintSize) }

  if (isCborByteString(value))          { return  encodeCborByteString(state, value) }
  if (isCborTextString(value))          { return  encodeCborTextString(state, value) }

  if (isCborNumber(value))              { return      encodeCborNumber(state, value) }
  if (isCborString(value))              { return      encodeCborString(state, value) }

  console.error(value)
  console.error(state)

  throw new Error(`Unsupported value type: ${typeof value}, value: ${value?.toString()}`)
}

type EncodeFrame             =
  | { kind: 'array', value: CborArray, index: number, indefinite: boolean }
  | { kind: 'map', value: CborMap, index: number, indefinite: boolean }
  | { kind: 'tag', value: CborTag }

const encodeValue             = (state: EncoderState, root: CborValue): void => {

  // Keep only the active ancestors, not a pending task for every sibling.
  // This supports accepted-chain nesting without depending on the JS stack.
  const frames: EncodeFrame[] = []
  const ancestors             = new Set<CborArray | CborTag>()
  let value                   = root
  let uintSize: CborAdditionalInfo | undefined

  for (;;) {

    if (isCborBuffer(value)) { encodeByteString(state, value, uintSize) }

    else if (isCborMap(value) || isCborArray(value)) {

      if (ancestors.has(value)) { throw new Error('Cannot encode cyclic CBOR containers') }

      const map               = isCborMap(value)
      const major             = map ? MAJOR_TYPE.MAP : MAJOR_TYPE.ARRAY
      const indefinite        = isIndefinite(value)

      if (indefinite) { appendByte(state, makeInitialByte(major, ADDITIONAL_INFO.INDEFINITE)) }
      else if (value.additionalInfo !== undefined) { encodeUintForced(state, major, BigInt(value.length), value.additionalInfo) }
      else { encodeUint(state, major, BigInt(value.length)) }

      ancestors.add(value)
      frames.push(map
        ? { kind: 'map', value: value as CborMap, index: 0, indefinite }
        : { kind: 'array', value, index: 0, indefinite })
    }

    else if (isCborTag(value)) {

      if (ancestors.has(value)) { throw new Error('Cannot encode cyclic CBOR containers') }

      if (value.tag.additionalInfo !== undefined) { encodeUintForced(state, MAJOR_TYPE.TAG, value.tag.toBigInt(), value.tag.additionalInfo) }
      else { encodeUint(state, MAJOR_TYPE.TAG, value.tag.toBigInt()) }

      ancestors.add(value)
      frames.push({ kind: 'tag', value })
      uintSize                = value.additionalInfo
      value                   = value.value
      continue
    }

    else { encodeLeaf(state, value, uintSize) }

    uintSize                  = undefined

    for (;;) {

      const frame             = frames.at(-1)

      if (!frame)             { return }

      if (frame.kind === 'array' && frame.index < frame.value.length) {

        value                 = frame.value[frame.index++]
        break
      }

      if (frame.kind === 'map' && frame.index < frame.value.length * 2) {

        const index           = frame.index++

        value                 = frame.value[Math.floor(index / 2)]![index % 2]
        break
      }

      if (frame.kind !== 'tag' && frame.indefinite) { appendByte(state, BREAK_BYTE) }

      ancestors.delete(frame.value)
      frames.pop()
    }
  }
}

export const encodeCborBuffer = (
  value:                      CborValue
): Buffer => {

  const state: EncoderState   = { buffers: [] }

  encodeValue(state, value)

  return Buffer.concat(state.buffers)
}

export const encodeCbor       = (
  value:                      CborValue
): CborHex => {

  return encodeCborBuffer(value).toString('hex')
}
