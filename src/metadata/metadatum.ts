import { isHexString }        from '@eternl/tools/lib/hex'

import {
  type TransactionMetadatum,
  createMetadatumBytes,
  createMetadatumInteger,
  createMetadatumList,
  createMetadatumMap,
  createMetadatumText,
}                             from '../decode'
import { decodeNestedData }   from '../decode/nested-data'
import {
  type EncodedMetadatum,
  METADATUM_TYPE,
}                             from '../encode'
import {
  type CborArray,
  type CborMap,
  type CborValue,
  CborHexString,
  CborString,
  cn,
  decodeCbor,
  isCborBuffer,
  isCborByteString,
  isCborNumber,
  isCborString,
  isCborTextString,
}                             from '../lib'
import {
  type MetadataEntry,
  type MetadataJsonEntry,
  type MetadataLabel,
  MetadataJsonSchema,
}                             from './types'

const INTEGER_PATTERN         = /^-?\d+$/
const MAX_METADATA_LABEL      = BigInt('18446744073709551615')

interface DetailedMapEntry {
  k:                          unknown
  v:                          unknown
}

const normalizeHex            = (
  value:                      string,
  label:                      string,
  allow0xPrefix:              boolean = true
): string => {

  let normalized             = value.trim()

  if (allow0xPrefix)         { normalized = normalized.replace(/^0x/i, '') }

  if (!isHexString(normalized)) {

    throw new Error(`${label}: invalid hex string`)
  }

  return normalized.toLowerCase()
}

const assertMetadataBytesLength = (
  bytes:                      Buffer,
  label:                      string
): void => {

  if (bytes.length > 64)     { throw new Error(`${label}: max 64 bytes allowed`) }
}

const assertMetadataTextLength = (
  text:                       string,
  label:                      string
): void => {

  if (Buffer.byteLength(text, 'utf8') > 64) { throw new Error(`${label}: max 64 byte string allowed`) }
}

const createTextMetadatum     = (
  text:                       string,
  label:                      string
): TransactionMetadatum => {

  assertMetadataTextLength(text, label)

  return createMetadatumText(new CborString(text, false))
}

const createBytesMetadatum    = (
  bytes:                      Buffer,
  label:                      string
): TransactionMetadatum => {

  assertMetadataBytesLength(bytes, label)

  return createMetadatumBytes(new CborHexString(bytes.toString('hex')))
}

const toIntegerMetadatum      = (
  value:                      number | bigint,
  label:                      string
): TransactionMetadatum => {

  if (typeof value === 'number' && !Number.isInteger(value)) {

    throw new Error(`${label}: floats not allowed in metadata`)
  }

  if (typeof value === 'number' && !Number.isSafeInteger(value)) {

    throw new Error(`${label}: use bigint for metadata integers outside the safe number range`)
  }

  return createMetadatumInteger(cn(value))
}

const isIntegerString         = (
  value:                      string
): boolean => INTEGER_PATTERN.test(value)

const toDetailedMapEntries    = (
  value:                      unknown,
  label:                      string
): DetailedMapEntry[] => {

  if (!Array.isArray(value))  { throw new Error(`${label}: detailed map requires entry array`) }

  return value.map((entry, index) => {

    if (!entry || typeof entry !== 'object') {

      throw new Error(`${label}: map entry ${index} must be an object`)
    }

    if (!('k' in entry) || !('v' in entry)) {

      throw new Error(`${label}: map entry ${index} must contain k and v`)
    }

    return entry as DetailedMapEntry
  })
}

const convertDetailedSchema   = (
  value:                      unknown,
  label:                      string
): TransactionMetadatum => {

  if (!value || typeof value !== 'object' || Array.isArray(value)) {

    throw new Error('DetailedSchema requires types to be tagged objects')
  }

  const entries              = Object.entries(value)

  if (entries.length !== 1)  { throw new Error('DetailedSchema requires types to be tagged objects') }

  const [ key, taggedValue ] = entries[0]!

  switch (key) {

    case 'int':
      if (typeof taggedValue === 'bigint') { return toIntegerMetadatum(taggedValue, label) }
      if (typeof taggedValue === 'number') { return toIntegerMetadatum(taggedValue, label) }

      throw new Error('key does not match type')

    case 'string':
      if (typeof taggedValue !== 'string') { throw new Error('key does not match type') }

      return createTextMetadatum(taggedValue, label)

    case 'bytes':
      if (typeof taggedValue !== 'string') { throw new Error('key does not match type') }

      return createBytesMetadatum(Buffer.from(normalizeHex(taggedValue, label, false), 'hex'), label)

    case 'list':
      if (!Array.isArray(taggedValue))     { throw new Error('key does not match type') }

      return createMetadatumList(taggedValue.map((entry, index) => convertJsonToMetadatum(entry, MetadataJsonSchema.DetailedSchema, `${label}.list[${index}]`)))

    case 'map':
      return createMetadatumMap(toDetailedMapEntries(taggedValue, label).map((entry, index) => ([
        convertJsonToMetadatum(entry.k, MetadataJsonSchema.DetailedSchema, `${label}.map[${index}].k`),
        convertJsonToMetadatum(entry.v, MetadataJsonSchema.DetailedSchema, `${label}.map[${index}].v`)
      ])))
  }

  throw new Error(`key '${key}' in tagged object not valid`)
}

const convertBasicKey         = (
  rawKey:                     string,
  label:                      string
): TransactionMetadatum => {

  if (isIntegerString(rawKey)) { return createMetadatumInteger(cn(rawKey)) }

  return convertStringToMetadatum(rawKey, MetadataJsonSchema.BasicConversions, label)
}

const convertStringToMetadatum = (
  value:                      string,
  schema:                     MetadataJsonSchema,
  label:                      string
): TransactionMetadatum => {

  if (schema === MetadataJsonSchema.BasicConversions && /^0x/i.test(value)) {

    return createBytesMetadatum(Buffer.from(normalizeHex(value, label), 'hex'), label)
  }

  return createTextMetadatum(value, label)
}

export const convertJsonToMetadatum = (
  value:                      unknown,
  schema:                     MetadataJsonSchema,
  label:                      string = 'metadata'
): TransactionMetadatum => {

  if (schema === MetadataJsonSchema.DetailedSchema) {

    return convertDetailedSchema(value, label)
  }

      if (value === null)         { throw new Error('null not allowed in metadata') }
  if (typeof value === 'boolean') { throw new Error('bools not allowed in metadata') }
  if (typeof value === 'bigint')  { return toIntegerMetadatum(value, label) }
  if (typeof value === 'number')  { return toIntegerMetadatum(value, label) }
  if (typeof value === 'string')  { return convertStringToMetadatum(value, schema, label) }

  if (Array.isArray(value)) {

    return createMetadatumList(value.map((entry, index) => convertJsonToMetadatum(entry, schema, `${label}[${index}]`)))
  }

  if (!value || typeof value !== 'object') {

    throw new Error(`${label}: unsupported metadata type`)
  }

  return createMetadatumMap(Object.entries(value).map(([ rawKey, entryValue ]) => {

    const key                = schema === MetadataJsonSchema.BasicConversions
      ? convertBasicKey(rawKey, `${label}.${rawKey}`)
      : createTextMetadatum(rawKey, `${label}.${rawKey}`)

    return [
      key,
      convertJsonToMetadatum(entryValue, schema, `${label}.${rawKey}`)
    ]
  }))
}

const cborByteStringToBuffer  = (
  value:                      { chunks: Buffer[] }
): Buffer => Buffer.concat(value.chunks)

const cborTextStringToText    = (
  value:                      { chunks: string[] }
): string => value.chunks.join('')

export const decodeMetadataHex = (
  bytes:                      string
): TransactionMetadatum => {

  const decoded              = decodeCbor(normalizeHex(bytes, 'metadata bytes')) as CborValue

  return decodeCborMetadatum(decoded)
}

export const decodeCborMetadatum = (value: CborValue): TransactionMetadatum => decodeNestedData<TransactionMetadatum>(value, {
  // The metadata utility normalizes values rather than retaining their CBOR.
  preserveEncoding:           false,
  list:                       createMetadatumList,
  map:                        createMetadatumMap,
  leaf: item => {

    if (isCborNumber(item))   { return createMetadatumInteger(item) }
    if (isCborString(item))   { return createTextMetadatum(item.toString(), 'metadata text') }
    if (isCborTextString(item)) {

      return createTextMetadatum(cborTextStringToText(item), 'metadata text')
    }

    if (isCborBuffer(item))   { return createBytesMetadatum(Buffer.from(item), 'metadata bytes') }
    if (isCborByteString(item)) {

      return createBytesMetadatum(cborByteStringToBuffer(item), 'metadata bytes')
    }

    throw new Error(`Unknown metadatum type: ${typeof item}`)
  }
})

export const parseMetadataLabel = (
  label:                      MetadataLabel
) => {

  let parsed: bigint

  if (typeof label === 'bigint') {

    parsed                   = label

  } else if (typeof label === 'number') {

    if (!Number.isInteger(label) || !Number.isSafeInteger(label)) {

      throw new Error(`Invalid metadata label: ${label}`)
    }

    parsed                   = BigInt(label)

  } else if (typeof label === 'string') {

    const normalized         = label.trim()

    if (!INTEGER_PATTERN.test(normalized)) {

      throw new Error(`Invalid metadata label: ${label}`)
    }

    parsed                   = BigInt(normalized)

  } else {

    throw new Error(`Invalid metadata label: ${label}`)
  }

  if (parsed < 0n || parsed > MAX_METADATA_LABEL) {

    throw new Error(`Invalid metadata label: ${label}`)
  }

  return cn(parsed)
}

export const getEntryMetadatum = (
  entry:                      MetadataEntry,
  schema:                     MetadataJsonSchema
): TransactionMetadatum => {

  if ('bytes' in entry)       { return decodeMetadataHex(entry.bytes) }

  return convertJsonToMetadatum((entry as MetadataJsonEntry).metadatum, schema, `metadata.${entry.label}`)
}


const toMetadatumListJson =<T, S>(
  items:                      CborArray<S>,
  encodeItem:                 (item: S) => T
): Array<T> => {

  const arr                   = new Array<T>()

  for (const item of items)   { arr.push(encodeItem(item)) }

  return arr
}

const toMetadatumMapJson =<T extends string | number | symbol, S, K, V>(
  items:                      CborMap,
  encodeKey:                  (  key: K) => T,
  encodeValue:                (value: V) => S
): Record<T, S> => {

  const map                   = <Record<T, S>>{}

  for (const [ key, value ] of items)   {

    map[encodeKey(key)]       = encodeValue(value)
  }

  return map
}

export const toMetadatumJson = (
  metadatum:                  TransactionMetadatum
): any => {

  if (!metadatum || typeof metadatum !== 'object') { return metadatum }
  if (!metadatum.type)                             { return metadatum }

  const type                  = metadatum.type

  if (type === METADATUM_TYPE.MAP) {

    return <CborMap<EncodedMetadatum, EncodedMetadatum>>toMetadatumMapJson(
      metadatum.map,
      (k: TransactionMetadatum) => toMetadatumJson(k),
      (v: TransactionMetadatum) => toMetadatumJson(v)
    )
  }

  if (type === METADATUM_TYPE.LIST) {

    return <CborArray<EncodedMetadatum>>toMetadatumListJson(
      metadatum.list,
      (v: TransactionMetadatum) => toMetadatumJson(v)
    )
  }

  if (type === METADATUM_TYPE.INTEGER) {

    // Keep distinct integer keys distinct when converting a metadata map to JSON.
    const decimal             = metadatum.value.toFixed()
    const numeric             = Number(decimal)

    return Number.isSafeInteger(numeric) ? numeric : decimal
  }

  if (type === METADATUM_TYPE.BYTES)   { return metadatum.bytes.toString() }
  if (type === METADATUM_TYPE.TEXT)    { return metadatum.text.toString() }

  throw new Error(`Unhandled metadatum type: ${type}`)
}
