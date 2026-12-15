import { type BigSource }     from '@eternl/big'
import { blake2b256Str }      from '@eternl/tools/lib/blake'

import {
  type PlutusDataSet,
  type Redeemer,
  type SubTransaction,
  type Transaction,
}                             from '../decode'
import {
  type RedeemerEncodingStyle,
  encodePlutusDataSet,
  encodeRedeemers,
}                             from '../encode'
import { CBOR_TAG, ERA }      from '../encode/types'
import {
  type BufferState,
  type CborValue,
  cn,
  encodeCborBuffer,
}                             from '../lib'
import {
  getMinimumTransactionEra,
}                             from './era'

export type PlutusLanguage    = 'PlutusV1' | 'PlutusV2' | 'PlutusV3' | 'PlutusV4'
export type DatumSetEncodingStyle = 'array' | 'tag258'

export type ScriptIntegrityCostModel =
  | BigSource[]
  | Record<string, BigSource>

export type ScriptIntegrityCostModels = Partial<Record<PlutusLanguage, ScriptIntegrityCostModel>>
  & Partial<Record<string | number, ScriptIntegrityCostModel>>

export interface ScriptIntegrityHashValidationOptions {
  languages:                  PlutusLanguage[]
  costModels?:                ScriptIntegrityCostModels | null
  redeemerEncoding?:          RedeemerEncodingStyle
  datumSetEncoding?:          DatumSetEncodingStyle
}

export interface ScriptIntegrityHashValidationResult {
  providedHash?:              string | null
  computedHash?:              string | null
  missingCostModels:          PlutusLanguage[]
  unsupportedCostModels:      PlutusLanguage[]
}

const LANGUAGE_ID: Record<PlutusLanguage, number> = {
  PlutusV1:                   0,
  PlutusV2:                   1,
  PlutusV3:                   2,
  PlutusV4:                   3
}

const getTrackedBytes        = (
  value:                      unknown
): Buffer | undefined => {

  if (value === null || value === undefined) { return undefined }
  if (typeof value !== 'object')             { return undefined }

  const bytes                 = (value as BufferState).bytes

  return Buffer.isBuffer(bytes) ? bytes : undefined
}

const encodeMajorHeader      = (
  major:                      number,
  length:                     number
): Buffer => {

  if (length < 24)            { return Buffer.from([ (major << 5) | length ]) }
  if (length <= 0xff)         { return Buffer.from([ (major << 5) | 24, length ]) }
  if (length <= 0xffff)       { return Buffer.from([ (major << 5) | 25, length >> 8, length & 0xff ]) }
  if (length <= 0xffffffff) {

    const buffer              = Buffer.alloc(5)
    buffer[0]                 = (major << 5) | 26
    buffer.writeUInt32BE(length, 1)

    return buffer
  }

  throw new Error(`CBOR length is too large: ${length}`)
}

const encodeBytes            = (
  bytes:                      Buffer
): Buffer => Buffer.concat([
  encodeMajorHeader(2, bytes.byteLength),
  bytes
])

const encodeArrayHeader      = (
  length:                     number
): Buffer => encodeMajorHeader(4, length)

const encodeMapHeader        = (
  length:                     number
): Buffer => encodeMajorHeader(5, length)

const normalizeCostModel     = (
  model:                      ScriptIntegrityCostModel | undefined
): BigSource[] | null => {

  if (!model)                 { return null }
  if (Array.isArray(model))   { return model }

  const entries               = Object.entries(model)
  const numericEntries        = entries
    .map(([ key, value ]) => [ Number(key), value ] as const)
    .filter(([ key ]) => Number.isInteger(key) && key >= 0)

  if (numericEntries.length === entries.length) {

    return numericEntries
      .sort(([ a ], [ b ]) => a - b)
      .map(([, value ]) => value)
  }

  return entries.map(([, value ]) => value)
}

const getCostModel           = (
  costModels:                 ScriptIntegrityCostModels | null | undefined,
  language:                   PlutusLanguage
): ScriptIntegrityCostModel | undefined => {

  const languageId            = LANGUAGE_ID[language]

  return costModels?.[language] ??
    costModels?.[languageId] ??
    costModels?.[String(languageId)]
}

const encodeDefiniteCostModel = (
  params:                     BigSource[]
): Buffer => Buffer.concat([
  encodeArrayHeader(params.length),
  ...params.map(param => encodeCborBuffer(cn(param) as CborValue))
])

const encodeIndefiniteCostModel = (
  params:                     BigSource[]
): Buffer => Buffer.concat([
  Buffer.from([ 0x9f ]),
  ...params.map(param => encodeCborBuffer(cn(param) as CborValue)),
  Buffer.from([ 0xff ])
])

const encodeLanguageView    = (
  language:                   PlutusLanguage,
  costModels:                 ScriptIntegrityCostModels | null | undefined
): { key: Buffer, value: Buffer } | null => {

  const languageId            = LANGUAGE_ID[language]
  const params                = normalizeCostModel(getCostModel(costModels, language))

  if (!params)                { return null }

  if (language === 'PlutusV1') {

    const languageBytes       = encodeCborBuffer(cn(languageId) as CborValue)
    const costModelBytes      = encodeIndefiniteCostModel(params)

    return {
      key:                    encodeBytes(languageBytes),
      value:                  encodeBytes(costModelBytes)
    }
  }

  return {
    key:                      encodeCborBuffer(cn(languageId) as CborValue),
    value:                    encodeDefiniteCostModel(params)
  }
}

const encodeLanguageViews   = (
  languages:                  PlutusLanguage[],
  costModels:                 ScriptIntegrityCostModels | null | undefined
) => {

  const seen                  = new Set<PlutusLanguage>()
  const views                 = []
  const missingCostModels     = <PlutusLanguage[]>[]

  for (const language of languages) {

    if (seen.has(language))   { continue }

    seen.add(language)

    const view                = encodeLanguageView(language, costModels)

    if (!view) {

      missingCostModels.push(language)
      continue
    }

    views.push(view)
  }

  views.sort((a, b) => (
    a.key.byteLength - b.key.byteLength ||
    Buffer.compare(a.key, b.key)
  ))

  return {
    missingCostModels,
    bytes:                    Buffer.concat([
      encodeMapHeader(views.length),
      ...views.flatMap(view => [ view.key, view.value ])
    ])
  }
}

const hasScriptIntegrityData = (
  tx:                         Transaction | SubTransaction,
  languageCount:              number
): boolean => (
  (tx.witnessSet?.redeemers?.length   ?? 0) > 0 ||
  (tx.witnessSet?.plutusData?.length  ?? 0) > 0 ||
  languageCount > 0
)

const normalizeRedeemerNumber = (
  value:                      BigSource
) => cn(value?.toString?.() ?? value)

const normalizeRedeemers     = (
  redeemers:                  Redeemer[] | undefined
): Redeemer[] => {

  return (redeemers ?? []).map(redeemer => ({
    ...redeemer,
    tag:                      normalizeRedeemerNumber(redeemer.tag) as never,
    index:                    normalizeRedeemerNumber(redeemer.index) as never,
    exUnits:                  Array.isArray(redeemer.exUnits)
      ? [
        normalizeRedeemerNumber(redeemer.exUnits[0]),
        normalizeRedeemerNumber(redeemer.exUnits[1])
      ] as never
      : redeemer.exUnits
  }))
}

const getDatumSetForEncoding = (
  dataItems:                  PlutusDataSet,
  datumSetEncoding?:          DatumSetEncodingStyle
): PlutusDataSet => {

  if (!datumSetEncoding)      { return dataItems }

  const cloned                = <PlutusDataSet>[ ...dataItems ]

  if (dataItems.encoding !== undefined) {

    cloned.encoding           = dataItems.encoding
  }

  if (datumSetEncoding === 'tag258') {

    cloned.tag                = CBOR_TAG.TAG_258
  }

  return cloned
}

export const computeScriptIntegrityHash = (
  tx:                         Transaction | SubTransaction,
  options:                    ScriptIntegrityHashValidationOptions
): ScriptIntegrityHashValidationResult => {

  const providedHash          = tx.body.scriptDataHash?.toString() ?? null
  const languageViews         = encodeLanguageViews(options.languages, options.costModels)

  if (!hasScriptIntegrityData(tx, options.languages.length)) {

    return {
      providedHash,
      computedHash:           null,
      missingCostModels:      [],
      unsupportedCostModels:  []
    }
  }

  if (languageViews.missingCostModels.length > 0) {

    return {
      providedHash,
      missingCostModels:      languageViews.missingCostModels,
      unsupportedCostModels:  []
    }
  }

  const minimumEra            = 'fee' in tx.body ? getMinimumTransactionEra(tx as Transaction) : ERA.DIJKSTRA
  const redeemerBytes         = options.redeemerEncoding
    ? encodeCborBuffer(encodeRedeemers(normalizeRedeemers(tx.witnessSet?.redeemers), options.redeemerEncoding))
    : getTrackedBytes(tx.witnessSet?.redeemers)
    ?? encodeCborBuffer(encodeRedeemers(
      tx.witnessSet?.redeemers ?? [],
      minimumEra === ERA.CONWAY || minimumEra === ERA.DIJKSTRA ? 'map' : 'array'
    ))
  const plutusData            = tx.witnessSet?.plutusData
  const datumBytes            = (plutusData?.length ?? 0) === 0
    ? Buffer.alloc(0)
    : encodeCborBuffer(encodePlutusDataSet(getDatumSetForEncoding(
      plutusData!,
      options.datumSetEncoding
    )))
  const preimage              = Buffer.concat([
    redeemerBytes,
    datumBytes,
    languageViews.bytes
  ])

  return {
    providedHash,
    computedHash:             blake2b256Str(preimage),
    missingCostModels:        [],
    unsupportedCostModels:    []
  }
}

export const validateScriptIntegrityHash = (
  tx:                         Transaction | SubTransaction,
  options:                    ScriptIntegrityHashValidationOptions
): ScriptIntegrityHashValidationResult => computeScriptIntegrityHash(tx, options)
