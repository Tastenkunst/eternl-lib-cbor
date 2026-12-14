import {
  type BigInstance,
  type BigSource,
  Big,
}                             from '@eternl/big'

import {
  type ByteChunkEncoding,
}                             from './byte-chunks'
import {
  ADDITIONAL_INFO,
  CBOR_ENCODING,
  MAJOR_TYPE,
}                             from './constants'

// Special CBOR bytes
const FALSE_BYTE              = 0xf4    // Major type 7, additional info 20
const TRUE_BYTE               = 0xf5    // Major type 7, additional info 21
const NULL_BYTE               = 0xf6    // Major type 7, additional info 22

export const CBOR_FALSE       = Buffer.from([ FALSE_BYTE ])
export const CBOR_TRUE        = Buffer.from([ TRUE_BYTE ])
export const CBOR_NULL        = Buffer.from([ NULL_BYTE ])
export const CBOR_ARRAY_3     = Buffer.from([ 0x83 ])
export const CBOR_ARRAY_4     = Buffer.from([ 0x84 ])

export type CborMajorType     = typeof      MAJOR_TYPE[keyof typeof MAJOR_TYPE]
export type CborAdditionalInfo= typeof ADDITIONAL_INFO[keyof typeof ADDITIONAL_INFO]
export type CborEncoding      = typeof   CBOR_ENCODING[keyof typeof CBOR_ENCODING]

export interface StateBuffer extends Buffer {
  o?:                         number
  l?:                         number
}

export interface BufferState {
  bytes?:                     StateBuffer
}

export interface SizeInfo {
  additionalInfo?:            CborAdditionalInfo | undefined
}

type Num                      = number | bigint

export type CborNumber        =
  BigInstance
  & SizeInfo
  & BufferState

type NumLike                  = Num | CborNumber

export type TagType           = CborNumber
export type CborRaw           = Buffer | string
export interface CborHeader {
  major:                      CborMajorType
  ai:                         number
  headerLength:               number
  value?:                     number | bigint
  length?:                    number | bigint
  isIndefinite:               boolean
  isBreak:                    boolean
}

export interface EncodingInfo extends BufferState, SizeInfo {
  encoding?:                  CborEncoding    | undefined
  tag?:                       TagType         | undefined
  isMap?:                     boolean         | undefined
  keyOrder?:                  any[]           | undefined // Any because cbor map keys can be anything.
}

export interface CborArray<T = any>          extends Array<T>, EncodingInfo {}
export interface   CborMap<K = any, T = any> extends CborArray<[K, T]>   {}

type CborSimpleValue =
  | number
  | string
  | false
  | true
  | null
  | undefined

export class CborString extends String implements BufferState, SizeInfo {

  additionalInfo?:            CborAdditionalInfo | undefined

  explicitLength:             boolean
  bytes?:                     StateBuffer

  constructor(value: string, isExplicitLength: boolean) {

    super(value)

    this.explicitLength       = isExplicitLength
  }
}

export class CborHexString extends String implements SizeInfo, BufferState, ByteChunkEncoding {

  additionalInfo?:            CborAdditionalInfo | undefined
  declare byteChunks?:        ByteChunkEncoding['byteChunks']
  bytes?:                     StateBuffer

  constructor(value: string, additionalInfo?: CborAdditionalInfo) {

    super(value)

    if (additionalInfo !== undefined) {

      this.additionalInfo     = additionalInfo
    }
  }
}

export interface CborBuffer extends StateBuffer, SizeInfo, ByteChunkEncoding {}

// Preserves the chunked structure: 0x5f + chunks + 0xff
export interface CborByteString extends SizeInfo, BufferState {
  chunks:                     CborBuffer[]
  bytes?:                     StateBuffer
}

// Preserves the chunked structure: 0x7f + chunks + 0xff
export interface CborTextString extends BufferState {
  chunks:                     string[]
  chunkAdditionalInfo?:       (CborAdditionalInfo | undefined)[]
  // Distinguishes empty text chunks from an empty byte string.
  isText?:                    true
}

// Used for semantic tags (e.g., Tag 121 for Plutus constructors, Tag 258 for nonempty_set)
export interface CborTag<T = CborValue, Tag extends TagType = TagType> extends SizeInfo, BufferState {
  tag:                        Tag
  value:                      T
  bytes?:                     StateBuffer
}

export type CborValue         =
  | CborSimpleValue
  | CborString
  | CborBuffer
  | CborTextString
  | CborByteString
  | CborTag
  | CborNumber
  | CborArray<CborValue>
  | CborMap<CborValue, CborValue>

type MaybeCborBuffer          = any
type MaybeCborByteString      = any
type MaybeCborTextString      = any
type MaybeCborTag             = any
type MaybeCborString          = any
type MaybeCborArray           = any
type MaybeCborMap             = any
type MaybeCborNumber          = any

export interface DecodeOptions {
  trackPositions?:            boolean
}

export const getCborBytes     = (
  value:                      CborValue,
  label:                      string
): Buffer => {

  const bytes                 = (value as BufferState).bytes

  if (!Buffer.isBuffer(bytes)) { throw new Error(`${label}: expected CBOR bytes`) }

  return bytes
}

export const createCborArray  =    <T>(encoding?: CborEncoding, tag?: TagType): CborArray<T>  => {

  const arr                   = <CborArray<T>>[]

  if (encoding !== undefined && (encoding === CBOR_ENCODING.INDEFINITE || encoding === CBOR_ENCODING.DEFINITE)) {

    arr.encoding              = encoding
  }

  if (tag !== undefined)      { arr.tag = tag }

  return arr
}
export const createCborMap    = <K, T>(encoding?: CborEncoding, tag?: TagType): CborMap<K, T> => {

  const arr                   = <CborMap<K, T>>[]

  if (encoding !== undefined && (encoding === CBOR_ENCODING.INDEFINITE || encoding === CBOR_ENCODING.DEFINITE)) {

    arr.encoding              = encoding
  }

  if (tag !== undefined)      { arr.tag = tag }

  arr.isMap                   = true

  return arr
}

export const createCborBuffer     = (buffer: Buffer, offset: number, length: number, additionalInfo?: CborAdditionalInfo | undefined): CborBuffer => {

  const view                  = buffer.subarray(offset, offset + length) as CborBuffer

  view.o                      = offset
  view.l                      = length

  if (additionalInfo !== undefined) {

    view.additionalInfo       = additionalInfo
  }

  return view
}
export const createCborByteString = (chunks: CborBuffer[], additionalInfo?: CborAdditionalInfo | undefined): CborByteString => {

  const str = <CborByteString>{ chunks }

  if (additionalInfo !== undefined) {

    str.additionalInfo        = additionalInfo
  }

  return str
}
export const createCborTextString = (chunks:     string[]                                             ): CborTextString => {

  return chunks.length === 0 ? { chunks, isText: true } : { chunks }
}
const toCborBigInt            = (
  value:                      NumLike,
  label:                      string = 'CBOR number'
): bigint => {

  if (value instanceof Big) { return value.toBigInt() }

  if (typeof value === 'bigint') { return value }

  if (typeof value === 'number') {

    if (!Number.isInteger(value)) { throw new Error(`${label} must be an integer: ${value}`) }

    return BigInt(value)
  }

  throw new Error(`${label} is not a valid integer source`)
}

export function cn(
  value:                      BigSource,
  additionalInfo?:            CborAdditionalInfo
): CborNumber {

  const num                   = new Big(value as BigSource) as CborNumber

  if (additionalInfo !== undefined) {

    num.additionalInfo        = additionalInfo
  }

  return num
}
export const createCborTag        = <T extends CborValue, Tag extends TagType = TagType>(
  value:                      T,
  tag:                        Tag
): CborTag<T, Tag> => {

  return <CborTag<T, Tag>>{
    tag,
    value
  }
}

export const isCborBuffer     = (value: MaybeCborBuffer):     value is CborBuffer      => {

  return !!value && Buffer.isBuffer(value)
}
export const isCborByteString = (value: MaybeCborByteString): value is CborByteString  => {

  if (!value || typeof value !== 'object') { return false }
  if (!('chunks' in value))                { return false }
  if (value.isText === true)              { return false }

  if (!Array.isArray((value as CborByteString).chunks)) { return false }

  if (value.chunks.length > 0) {

    if (!Buffer.isBuffer((value as CborByteString).chunks[0])) {

      return false
    }
  }

  return true
}
export const isCborTextString = (value: MaybeCborTextString): value is CborTextString  => {

  if (!value || typeof value !== 'object') { return false }
  if (!('chunks' in value))                { return false }

  if (!Array.isArray((value as CborTextString).chunks)) { return false }

  if (value.chunks.length > 0) {

    if (typeof (value as CborTextString).chunks[0] !== 'string') {

      return false
    }
  }

  return value.chunks.length > 0 || value.isText === true
}
export const isCborTag        = (value: MaybeCborTag):        value is CborTag         => {

  if (!value || typeof value !== 'object') {

    return false
  }

  return 'tag' in value && 'value' in value
}
export const isIndefinite     = (arr: EncodingInfo | undefined): boolean               => {

  if (!arr)                   { return false }

  return arr.encoding === CBOR_ENCODING.INDEFINITE
}
export const isCborArray      = (arr: MaybeCborArray):          arr is CborArray       => {

  return Array.isArray(arr) && (arr as CborArray).isMap !== true
}
export const isCborMap        = (map: MaybeCborMap):            map is CborMap         => {

  return Array.isArray(map) && (map as CborMap).isMap === true
}
export const isCborNumber     = (num: MaybeCborNumber):         num is CborNumber      => {

  if (!num || typeof num !== 'object') { return false }

  return num instanceof Big
}
export const isCborString     = (str: MaybeCborString):         str is CborString      => {

  return typeof str === 'string' || str instanceof String
}

export const getMajorType     =                              (byte: number): CborMajorType      => ((byte >> 5) & 0x07) as CborMajorType  // Extract major type from initial byte
export const getAdditionalInfo=                              (byte: number): CborAdditionalInfo => (byte & 0x1f) as CborAdditionalInfo        // Extract additional info from initial byte
export const makeInitialByte  = (majorType: number, additionalInfo: number): number             => (majorType << 5) | additionalInfo      // Create initial byte from major type and additional info

export const add              = (n: CborNumber, m: NumLike): CborNumber => {

  const _num                  = n.add(m) as CborNumber
  const additionalInfo        = (n as SizeInfo).additionalInfo

  if (additionalInfo !== undefined) {

    _num.additionalInfo       = additionalInfo
  }

  return _num
}

export const sub              = (n: CborNumber, m: NumLike): CborNumber => {

  const _num                  = n.minus(m) as CborNumber
  const additionalInfo        = (n as SizeInfo).additionalInfo

  if (additionalInfo !== undefined) {

    _num.additionalInfo       = additionalInfo
  }

  return _num
}

const getEncoding             = (
  arr:                        EncodingInfo | undefined,
  skipDefinite?:              boolean
): CborEncoding | undefined => {

  if (!arr)                   { return undefined }

  const encoding              = arr.encoding

  if (skipDefinite && encoding === CBOR_ENCODING.DEFINITE) {

    return undefined
  }

  if (encoding === CBOR_ENCODING.INDEFINITE || encoding === CBOR_ENCODING.DEFINITE) {

    return encoding
  }

  return undefined
}

const getMapKeyOrder          = <K>(
  map:                        CborMap<K, any> | undefined
): K[] | undefined => {

  if (!map)                   { return undefined }
  if (!isCborMap(map))        { return undefined }

  let keys: K[] | undefined   = undefined

  for (const item of map) {

    if (!Array.isArray(item) || item.length !== 2) {

      continue
    }

    if (!keys)                { keys = [] }

    keys.push(item[0])
  }

  return keys
}

export const getMapValue      = <K, V>(
  map:                        CborMap<K, V> | undefined,
  key:                        any
): V | undefined => {

  if (!map)                   { return undefined }
  if (!isCborMap(map))        { return undefined }

  let value: V | undefined    = undefined

  for (const item of map) {

    if (!Array.isArray(item) || item.length !== 2) {

      continue
    }

    const _key                = item[0]

    if (isCborBuffer(_key) && isCborBuffer(key)) {

      if (_key.equals(key)) {

        value                   = item[1]

        break
      }

    } else if (isCborString(_key) && isCborString(key)) {

      if (_key.toString() === key.toString()) {

        value                   = item[1]

        break
      }
    } else if (isCborNumber(_key) && typeof key === 'number') {

      if (_key.eq(key)) {

        value                   = item[1]

        break
      }

    } else if (isCborNumber(_key) && isCborNumber(key)) {

      if (_key.eq(key)) {

        value                   = item[1]

        break
      }
    } else {

      if (_key === key) {

        value                   = item[1]

        break
      }
    }
  }

  return value
}

export const updateEncodingInfo = (
  target:                     EncodingInfo,
  source:                     EncodingInfo
): void => {

  if (!source) {

    console.error('updateEncodingInfo', target, source)

    return
  }

  if (source.bytes !== undefined) {

    target.bytes              = source.bytes
  }

  if (source.additionalInfo !== undefined) {

    target.additionalInfo     = source.additionalInfo
  }

  const encoding              = getEncoding(source, true)

  if (encoding !== undefined) {

    target.encoding           = encoding
  }

  if (source.isMap === true) {

    target.isMap              = true

    if (source.keyOrder !== undefined) {

      target.keyOrder         = source.keyOrder

    } else if(isCborMap(source)) {

      const keyOrder          = getMapKeyOrder(source) as number[]

      if (keyOrder !== undefined) {

        target.keyOrder       = keyOrder
      }
    }
  }

  if (source.tag !== undefined) {

    target.tag                = source.tag
  }
}
