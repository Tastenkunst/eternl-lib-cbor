import {
  type EncodedNativeScript,
  type EncodedPlutusData,
  type EncodedPlutusScript,
  type EncodedScript,
  SCRIPT_TYPE,
}                             from '../encode'
import {
  decodeCbor,
  encodeNativeScriptHashBuffer,
  encodePlutusScriptHashBuffer,
  isCborByteString,
}                             from '../lib'
import {
  decodeHashNoNull,
  decodeNativeScript,
  decodePlutusData,
}                             from './index'
import {
  type Script,
  type ScriptNative,
  type ScriptPlutusV1,
  type ScriptPlutusV2,
  type ScriptPlutusV3,
  type ScriptPlutusV4,
  type ScriptRef,
  type ScriptType,
}                             from './types'

export const decodeScript     = (
  scriptRef:                  ScriptRef | undefined
): Script | undefined => {

  if (!scriptRef)             { return undefined }

  const decodedScript         = decodeCbor(scriptRef.cbor) as EncodedScript

  const t                     = decodedScript[0] as ScriptType

  // EncodedNativeScript is already decoded
  // EncodedPlutusScript is not decoded, it's bytes, that we can create a hash and PlutusData from
  const script                = decodedScript[1] as EncodedNativeScript | EncodedPlutusScript

  if (
    t.eq(SCRIPT_TYPE.NATIVE_SCRIPT)
  ) {

    return <ScriptNative>{
      type:                   t,
      script:                 decodeNativeScript(script as EncodedNativeScript),
      hash:                   encodeNativeScriptHashBuffer(script as EncodedNativeScript)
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
      hash:                   encodePlutusScriptHashBuffer(bytes, t)
    }
  }

  throw new Error(`Unknown script ref type (0): ${t}`)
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

  throw new Error(`Unknown script ref type (1): ${t}`)
}

export const isNativeScript   = (script: Script): script is ScriptNative   => script.type.eq(SCRIPT_TYPE.NATIVE_SCRIPT)
export const isPlutusV1Script = (script: Script): script is ScriptPlutusV1 => script.type.eq(SCRIPT_TYPE.PLUTUS_V1_SCRIPT)
export const isPlutusV2Script = (script: Script): script is ScriptPlutusV2 => script.type.eq(SCRIPT_TYPE.PLUTUS_V2_SCRIPT)
export const isPlutusV3Script = (script: Script): script is ScriptPlutusV3 => script.type.eq(SCRIPT_TYPE.PLUTUS_V3_SCRIPT)
export const isPlutusV4Script = (script: Script): script is ScriptPlutusV4 => script.type.eq(SCRIPT_TYPE.PLUTUS_V4_SCRIPT)
