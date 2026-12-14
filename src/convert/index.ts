import { isCborNumber }       from '../lib'

export type CborJsonPrimitive =
  | null
  | boolean
  | number
  | string

export type CborJsonValue     =
  | CborJsonPrimitive
  | CborJsonValue[]
  | { [key: string]: CborJsonValue }

export type CborJsonObject    = { [key: string]: CborJsonValue }

const SKIP_KEYS               = new Set([
  'encoding',
  'tag',
  'isMap',
  'keyOrder',
  'additionalInfo',
  'bytes',
  'explicitLength'
])

const isBufferLike            = (
  v:                          unknown
): v is Buffer | Uint8Array => Buffer.isBuffer(v) || v instanceof Uint8Array

export const normalizeCborJson = (
  value:                      unknown
): CborJsonValue => {

  if (value === null || value === undefined) { return null }

  if (isCborNumber(value)) {
    return value.toString()
  }

  if (typeof value === 'bigint')  { return value.toString() }
  if (typeof value === 'string')  { return value }
  if (typeof value === 'number')  { return Number.isFinite(value) ? value : String(value) }
  if (typeof value === 'boolean') { return value }
  if (value instanceof String)    { return value.toString() }
  if (isBufferLike(value))        { return Buffer.from(value).toString('hex') }
  if (Array.isArray(value))       { return value.map((item) => normalizeCborJson(item)) }

  if (typeof value === 'object') {

    const out: CborJsonObject = {}

    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {

      if (SKIP_KEYS.has(key)) { continue }
      out[key]               = normalizeCborJson(item)
    }

    return out
  }

  return String(value)
}
