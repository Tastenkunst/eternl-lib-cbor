import { type PlutusData }    from '../decode/types'

export type UplcConstantType   = 'integer' | 'bytestring' | 'string' | 'unit' | 'boolean' | 'data'
  | { list: UplcConstantType }
  | { pair: readonly [UplcConstantType, UplcConstantType] }

export type UplcConstantValue  = bigint | Uint8Array | string | undefined | boolean | PlutusData | UplcConstantValue[]

export interface UplcConstant {
  type:                       UplcConstantType
  value:                      UplcConstantValue
}

/** Variables use the wire format's one-based de Bruijn indices. */
export type UplcTerm           =
  | { kind: 'variable', index: bigint }
  | { kind: 'delay' | 'lambda' | 'force', body: UplcTerm }
  | { kind: 'application', func: UplcTerm, arg: UplcTerm }
  | { kind: 'constant', constant: UplcConstant }
  | { kind: 'error' }
  | { kind: 'builtin', id: number }
  | { kind: 'constr', tag: bigint, fields: UplcTerm[] }
  | { kind: 'case', scrutinee: UplcTerm, branches: UplcTerm[] }

/**
 * Program representation for the limited UPLC 1.0.0/1.1.0 Flat codec.
 * Decoding does not prove variable scope, builtin-era validity or successful execution.
 */
export interface UplcProgram {
  version:                    readonly [number, number, number]
  body:                       UplcTerm
}

export interface UplcCodecOptions {
  /** Defaults to raw Flat. CBOR decoding accepts one or two byte-string wrappers. */
  format?:                    'flat' | 'cbor'
  /** Maximum serialized input/output size, including wrappers. Default: 1 MiB. */
  maxBytes?:                  number
  /** Maximum nesting of terms, constant types/values and data. Default: 512. */
  maxDepth?:                  number
}
