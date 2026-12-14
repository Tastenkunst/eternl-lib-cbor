import { type CborHex }       from '@eternl/primitives'
import {
  isHexString,
  toHexBuffer,
}                             from '@eternl/tools/lib/hex'

import {
  type EncodedNativeScript,
  type EncodedNativeScriptSet,
  type EncodedPlutusData,
  type EncodedPlutusScript,
  type EncodedScript,
  SCRIPT_TYPE,
}                             from '../encode'
import {
  type CborHexString,
  decodeCbor,
  encodeNativeScriptHash,
  encodePlutusScriptHash,
  isCborByteString,
  toSlotNo,
}                             from '../lib'
import { decodeArray }        from './common'
import {
  type InvalidHereafter,
  type ScriptPubkey,
  createInvalidHereafter,
  createScriptPubkey,
  decodeHashNoNull,
  decodeNativeScript,
  decodePlutusData,
}                             from './index'
import {
  type NativeScript,
  type NativeScriptSet,
  type PlutusV1Script,
  type PlutusV2Script,
  type PlutusV3Script,
  type PlutusV4Script,
  type Script,
  type ScriptNative,
  type ScriptPlutusV1,
  type ScriptPlutusV2,
  type ScriptPlutusV3,
  type ScriptPlutusV4,
  type ScriptRef,
  type ScriptType,
}                             from './types'

export const UI_SCRIPT_TYPE   = {
  NATIVE_SCRIPT:              'multisig',
  PLUTUS_V1_SCRIPT:           'plutusV1',
  PLUTUS_V2_SCRIPT:           'plutusV2',
  PLUTUS_V3_SCRIPT:           'plutusV3',
  PLUTUS_V4_SCRIPT:           'plutusV4',
  UNKNOWN:                    'unknown'
}

export type UIScriptType      = typeof UI_SCRIPT_TYPE[keyof typeof UI_SCRIPT_TYPE]

export const mapUIScriptType  = (scriptType: ScriptType | undefined): UIScriptType => {

  if (!scriptType)            { return UI_SCRIPT_TYPE.UNKNOWN }

       if (scriptType.eq(SCRIPT_TYPE.NATIVE_SCRIPT))    { return UI_SCRIPT_TYPE.NATIVE_SCRIPT }
  else if (scriptType.eq(SCRIPT_TYPE.PLUTUS_V1_SCRIPT)) { return UI_SCRIPT_TYPE.PLUTUS_V1_SCRIPT }
  else if (scriptType.eq(SCRIPT_TYPE.PLUTUS_V2_SCRIPT)) { return UI_SCRIPT_TYPE.PLUTUS_V2_SCRIPT }
  else if (scriptType.eq(SCRIPT_TYPE.PLUTUS_V3_SCRIPT)) { return UI_SCRIPT_TYPE.PLUTUS_V3_SCRIPT }
  else if (scriptType.eq(SCRIPT_TYPE.PLUTUS_V4_SCRIPT)) { return UI_SCRIPT_TYPE.PLUTUS_V4_SCRIPT }

  return UI_SCRIPT_TYPE.UNKNOWN
}

export const decodeScriptType = (
  scriptRef:                  ScriptRef | undefined
): ScriptType | undefined => {

  if (!scriptRef)             { return undefined }

  const decodedScript         = decodeCbor(scriptRef.cbor) as EncodedScript

  const t                     = decodedScript[0] as ScriptType

  if (
    t.eq(SCRIPT_TYPE.NATIVE_SCRIPT) ||
    t.eq(SCRIPT_TYPE.PLUTUS_V1_SCRIPT) ||
    t.eq(SCRIPT_TYPE.PLUTUS_V2_SCRIPT) ||
    t.eq(SCRIPT_TYPE.PLUTUS_V3_SCRIPT) ||
    t.eq(SCRIPT_TYPE.PLUTUS_V4_SCRIPT)
  ) {

    return t
  }

  return undefined
}

export const decodeScript     = (
  scriptRef:                  ScriptRef | undefined
): Script | undefined => {

  if (!scriptRef)             { return undefined }

  const decodedScriptBuffer   = toHexBuffer(scriptRef.cbor.toString())
  const decodedScript         = decodeCbor(decodedScriptBuffer) as EncodedScript

  const t                     = decodedScript[0] as ScriptType

  // EncodedNativeScript is already decoded
  // EncodedPlutusScript is not decoded, it's bytes, that we can create a hash and PlutusData from
  const script                = decodedScript[1] as EncodedNativeScript | EncodedPlutusScript

  if (
    t.eq(SCRIPT_TYPE.NATIVE_SCRIPT)
  ) {

    return <ScriptNative>{
      type:                   t,
      script:                 decodeNativeScript(    script as EncodedNativeScript),
      hash:                   encodeNativeScriptHash(script as EncodedNativeScript)
    }

  } else if (
    t.eq(SCRIPT_TYPE.PLUTUS_V1_SCRIPT) ||
    t.eq(SCRIPT_TYPE.PLUTUS_V2_SCRIPT) ||
    t.eq(SCRIPT_TYPE.PLUTUS_V3_SCRIPT) ||
    t.eq(SCRIPT_TYPE.PLUTUS_V4_SCRIPT)
  ) {

    const bytes               = isCborByteString(script) ? Buffer.concat(script.chunks) : script as Buffer

    return <ScriptPlutusV1 | ScriptPlutusV2 | ScriptPlutusV3 | ScriptPlutusV4>{
      type:                   t,
      script:                 decodeHashNoNull(bytes), // bytes as hex string
      data:                   decodePlutusData(decodeCbor(bytes) as EncodedPlutusData),
      hash:                   encodePlutusScriptHash(bytes, t)
    }
  }

  throw new Error(`Unknown script ref type (0): ${t}`)
}

export const decodeNativeScriptHex = (
  nativeScriptHex:            string,
): NativeScript => {

  const decodedScriptBuffer   = toHexBuffer(nativeScriptHex)
  const decodedScript         = decodeCbor(decodedScriptBuffer) as EncodedNativeScript

  return decodeNativeScript(decodedScript)
}

export const decodeNativeScriptSetHex = (
  nativeScriptSetHex:            string,
): NativeScriptSet => {

  const decodedScriptSetBuffer  = toHexBuffer(nativeScriptSetHex)
  const decodedScriptSet        = decodeCbor(decodedScriptSetBuffer) as EncodedNativeScriptSet

  return decodeArray( decodedScriptSet, (item: EncodedNativeScript) => decodeNativeScript(item) )
}

export const decodeScriptNative = (
  nativeScript:               NativeScript | undefined
): ScriptNative | undefined => {

  if (!nativeScript)          { return undefined }

  return <ScriptNative>{
    type:                     SCRIPT_TYPE.NATIVE_SCRIPT,
    script:                   nativeScript,
    hash:                     encodeNativeScriptHash(nativeScript)
  }
}

export const decodeScriptPlutus = (
  scriptBytes:                PlutusV1Script | PlutusV2Script | PlutusV3Script | PlutusV4Script | undefined,
  scriptType:                 ScriptType
): ScriptPlutusV1 | ScriptPlutusV2 | ScriptPlutusV3 | ScriptPlutusV4 | undefined => {

  if (!scriptBytes)           { return undefined }
  if (
    scriptType.eq(SCRIPT_TYPE.PLUTUS_V1_SCRIPT) ||
    scriptType.eq(SCRIPT_TYPE.PLUTUS_V2_SCRIPT) ||
    scriptType.eq(SCRIPT_TYPE.PLUTUS_V3_SCRIPT) ||
    scriptType.eq(SCRIPT_TYPE.PLUTUS_V4_SCRIPT)
  ) {

    // PlutusV*Script is bytes. Decoding it to EncodedPlutusData
    const script              = toHexBuffer(scriptBytes.toString())
    const decodedScript       = decodeCbor(script) as EncodedPlutusData

    return <ScriptPlutusV1 | ScriptPlutusV2 | ScriptPlutusV3 | ScriptPlutusV4>{
      type:                   scriptType,
      script:                 decodeHashNoNull(script), // bytes as hex string
      data:                   decodePlutusData(decodedScript),
      hash:                   encodePlutusScriptHash(script as EncodedPlutusScript, scriptType)
    }
  }

  return undefined
}

export const isNativeScript   = (script: Script): script is ScriptNative   => script.type.eq(SCRIPT_TYPE.NATIVE_SCRIPT)
export const isPlutusV1Script = (script: Script): script is ScriptPlutusV1 => script.type.eq(SCRIPT_TYPE.PLUTUS_V1_SCRIPT)
export const isPlutusV2Script = (script: Script): script is ScriptPlutusV2 => script.type.eq(SCRIPT_TYPE.PLUTUS_V2_SCRIPT)
export const isPlutusV3Script = (script: Script): script is ScriptPlutusV3 => script.type.eq(SCRIPT_TYPE.PLUTUS_V3_SCRIPT)
export const isPlutusV4Script = (script: Script): script is ScriptPlutusV4 => script.type.eq(SCRIPT_TYPE.PLUTUS_V4_SCRIPT)

export const getScriptRef     = (
  maybeScriptRef:             Script | ScriptRef | CborHexString | CborHex | null | undefined
): ScriptRef | null => {

  if (!maybeScriptRef)        { return null }

  if (typeof maybeScriptRef === 'string' || maybeScriptRef instanceof String) {

    return {
      cbor: toHexBuffer(maybeScriptRef.toString()).toString('hex')
    }
  }

  if ('cbor' in maybeScriptRef) {
    return maybeScriptRef as ScriptRef
  }

  return null
}

export const getScriptPubkey  = (
  cred:                       string | null | undefined
): ScriptPubkey | null => {

  if (!cred)                  { return null}
  if (!isHexString(cred))     { return null }

  return createScriptPubkey(cred)
}

export const getInvalidHereafter  = (
  slotNo:                     number | null | undefined
): InvalidHereafter | null => {

  if (!slotNo)                { return null}

  return createInvalidHereafter(toSlotNo(slotNo))
}
