import { type CborHex }       from '@eternl/primitives'
import {
  blake2b224,
  blake2b256,
}                             from '@eternl/tools/lib/blake'

import {
  type Hash32Buffer,
  type NativeScriptBuffer,
  type PlutusDataBuffer,
  type PlutusV1ScriptBuffer,
  type PlutusV2ScriptBuffer,
  type PlutusV3ScriptBuffer,
  type PlutusV4ScriptBuffer,
  type SubTransactionBodyBuffer,
  type SubTransactionBuffer,
  type TransactionBodyBuffer,
  type TransactionBuffer,
  type VKeyBuffer,
}                             from '../decode-buffer/types'
import {
  type Hash32,
  type NativeScript,
  type PlutusData,
  type PlutusV1Script,
  type PlutusV2Script,
  type PlutusV3Script,
  type PlutusV4Script,
  type ScriptType,
  type SubTransaction,
  type SubTransactionBody,
  type Transaction,
  type TransactionBody,
  type VKey,
}                             from '../decode/types'
import {
  type EncodedHash32,
  type EncodedNativeScript,
  type EncodedPlutusData,
  type EncodedPlutusV1Script,
  type EncodedPlutusV2Script,
  type EncodedPlutusV3Script,
  type EncodedPlutusV4Script,
  type EncodedVKey,
  type TransactionEncodeOptions,
  encodeHashNoNull,
  encodeNativeScript,
  encodePlutusData,
  encodePlutusV1Script,
  encodeSubTransaction,
  encodeSubTransactionBody,
  encodeTransaction,
  encodeTransactionBody,
  SCRIPT_TYPE,
}                             from '../encode'
import {
  type EncodedAuxiliaryData,
  type EncodedSubTransaction,
  type EncodedSubTransactionBody,
  type EncodedTransaction,
  type EncodedTransactionBody,
}                             from '../encode/types'
import { encodeCborBuffer }   from './encoder'
import { hashScriptBytes }    from './script-hash'
import {
  type BufferState,
  type CborHexString,
  isCborString,
  isCborTag,
}                             from './values'

export const encodeTransactionHashBuffer = (
  transactionBody:            EncodedTransactionBody | EncodedSubTransactionBody |
                              TransactionBody        | SubTransactionBody |
                              TransactionBodyBuffer  | SubTransactionBodyBuffer |
                              BufferState            | Buffer,
  options?:                   TransactionEncodeOptions
): Buffer => {

  const maybeBytes            = (transactionBody as BufferState)?.bytes

  if (Buffer.isBuffer(maybeBytes)) {

    return Buffer.from(blake2b256(maybeBytes))
  }

  if (Buffer.isBuffer(transactionBody)) {

    return Buffer.from(blake2b256(transactionBody))

  } else if (Array.isArray(transactionBody)) {

    return Buffer.from(blake2b256(encodeCborBuffer(transactionBody)))
  }

  const body: TransactionBody = transactionBody as TransactionBody

  if (
    body.fee              ||
    body.update           ||
    body.collateralInputs ||
    body.collateralReturn ||
    body.totalCollateral  ||
    body.subTransactions
  ) {

    return Buffer.from(blake2b256(encodeCborBuffer( encodeTransactionBody(body, options) )))
  }

  return Buffer.from(blake2b256(encodeCborBuffer( encodeSubTransactionBody(body, options) )))
}

// Returning TransactionHash would be CborHexString
export const encodeTransactionHash = (
  transactionBody:            EncodedTransactionBody | EncodedSubTransactionBody |
                              TransactionBody        | SubTransactionBody |
                              TransactionBodyBuffer  | SubTransactionBodyBuffer |
                              BufferState            | Buffer,
  options?:                   TransactionEncodeOptions
): string => {

  return encodeTransactionHashBuffer(transactionBody, options).toString('hex')
}

export const encodePlutusDataHashBuffer = (
  plutusData:                 EncodedPlutusData | PlutusData | PlutusDataBuffer |
                              BufferState       | Buffer
): Buffer => {

  const maybeBytes            = (plutusData as BufferState)?.bytes

  if (Buffer.isBuffer(maybeBytes)) {

    return Buffer.from(blake2b256(maybeBytes))
  }

  if (Buffer.isBuffer(plutusData)) {

    return Buffer.from(blake2b256(plutusData))
  }

  // We don't deal with EncodedPlutusData as it's already a BufferState.
  return Buffer.from(blake2b256(encodeCborBuffer(encodePlutusData(plutusData as PlutusData | PlutusDataBuffer))))
}

// Returning TransactionHash would be CborHexString
export const encodePlutusDataHash = (
  plutusData:                 EncodedPlutusData | PlutusData | PlutusDataBuffer |
                              BufferState       | Buffer
): string => {

  return encodePlutusDataHashBuffer(plutusData).toString('hex')
}

export const getTransactionSize = (
  transaction:                EncodedTransaction | EncodedSubTransaction |
                              Transaction        | SubTransaction |
                              TransactionBuffer  | SubTransactionBuffer |
                              Buffer,
  options?:                   TransactionEncodeOptions
): number => {

  const maybeBytes            = (transaction as TransactionBuffer)?.bytes

  if (Buffer.isBuffer(maybeBytes)) {

    return maybeBytes.byteLength
  }

  if (Buffer.isBuffer(transaction)) {

    return transaction.byteLength

  } else if (Array.isArray(transaction)) {

    return encodeCborBuffer(transaction).byteLength
  }

  const body: TransactionBody = transaction.body as TransactionBody

  if (
    body.fee              ||
    body.update           ||
    body.collateralInputs ||
    body.collateralReturn ||
    body.totalCollateral  ||
    body.subTransactions
  ) {

    return encodeCborBuffer(encodeTransaction(transaction as Transaction, options)).byteLength
  }

  return encodeCborBuffer(encodeSubTransaction(transaction as SubTransaction, options)).byteLength
}

export const encodeAuxDataHashBuffer = (
  auxiliaryData:              EncodedAuxiliaryData | BufferState | Buffer
): Buffer => {

  const maybeBytes            = (auxiliaryData as BufferState)?.bytes

  if (Buffer.isBuffer(maybeBytes)) {

    return Buffer.from(blake2b256(maybeBytes))
  }

  if (Buffer.isBuffer(auxiliaryData)) {

    return Buffer.from(blake2b256(auxiliaryData))

  } else if (isCborTag(auxiliaryData) || Array.isArray(auxiliaryData)) {

    return Buffer.from(blake2b256(encodeCborBuffer(auxiliaryData)))
  }

  throw new Error('Unsupported auxiliary data type for hashing')
}

export const encodeAuxDataHash = (
  auxiliaryData:              EncodedAuxiliaryData | BufferState | Buffer
): string => {

  return encodeAuxDataHashBuffer(auxiliaryData).toString('hex')
}

export const encodePublicKeyHashBuffer = (
  publicKey:                  EncodedHash32 | Hash32 | Hash32Buffer | BufferState | Buffer
): Buffer => {

  if (Buffer.isBuffer(publicKey)) { return Buffer.from(blake2b224(publicKey)) }

  const maybeBytes            = (publicKey as BufferState)?.bytes

  if (Buffer.isBuffer(maybeBytes)) { return Buffer.from(blake2b224(maybeBytes)) }

  return Buffer.from(blake2b224(encodeHashNoNull(publicKey as Hash32 | Hash32Buffer)))
}

export const encodePublicKeyHash = (
  publicKey:                  EncodedHash32 | Hash32 | Hash32Buffer | BufferState | Buffer
): string => {

  return encodePublicKeyHashBuffer(publicKey).toString('hex')
}

export const encodeVKeyHashBuffer = (
  vKey:                       EncodedVKey | VKey | VKeyBuffer |
                              BufferState | Buffer
): Buffer => {

  return encodePublicKeyHashBuffer(vKey)
}

export const encodeVKeyHash   = (
  vKey:                       EncodedVKey | VKey | VKeyBuffer |
                              BufferState | Buffer
): string => {

  return encodePublicKeyHashBuffer(vKey).toString('hex')
}

export const encodeScriptHashBuffer = (
  script:                     EncodedNativeScript   | NativeScript   | NativeScriptBuffer |
                              EncodedPlutusV1Script | PlutusV1Script | PlutusV1ScriptBuffer |
                              EncodedPlutusV2Script | PlutusV2Script | PlutusV2ScriptBuffer |
                              EncodedPlutusV3Script | PlutusV3Script | PlutusV3ScriptBuffer |
                              EncodedPlutusV4Script | PlutusV4Script | PlutusV4ScriptBuffer |
                              BufferState | Buffer |
                              CborHexString | CborHex,
  scriptType:                 ScriptType | number
): Buffer => {

  const maybeBytes            = (script as BufferState)?.bytes
  const type                  = typeof scriptType === 'number' ? scriptType : scriptType.toNumber()

  if (
    type !== SCRIPT_TYPE.NATIVE_SCRIPT.toNumber()    &&
    type !== SCRIPT_TYPE.PLUTUS_V1_SCRIPT.toNumber() &&
    type !== SCRIPT_TYPE.PLUTUS_V2_SCRIPT.toNumber() &&
    type !== SCRIPT_TYPE.PLUTUS_V3_SCRIPT.toNumber() &&
    type !== SCRIPT_TYPE.PLUTUS_V4_SCRIPT.toNumber()
  ) {

    throw new Error('Unsupported scriptType type (encodeScriptHashBuffer): ' + type.toString())
  }

  if (Buffer.isBuffer(maybeBytes)) {

    return hashScriptBytes(type, maybeBytes)
  }

  if (Buffer.isBuffer(script)) {

    return hashScriptBytes(type, script)
  }

  if (isCborString(script)) {

    const bytes               = Buffer.from(script.toString(), 'hex')

    return hashScriptBytes(type, bytes)
  }

  if (Array.isArray(script)) { // Encoded*Script

    const bytes               = encodeCborBuffer(script)

    return hashScriptBytes(type, bytes)
  }

  let encodedScript: EncodedNativeScript | EncodedPlutusV1Script | undefined

  if (type === SCRIPT_TYPE.NATIVE_SCRIPT.toNumber()) {

    encodedScript             = encodeNativeScript(script as NativeScript | NativeScriptBuffer)

  } else if (type === SCRIPT_TYPE.PLUTUS_V1_SCRIPT.toNumber() ||
             type === SCRIPT_TYPE.PLUTUS_V2_SCRIPT.toNumber() ||
             type === SCRIPT_TYPE.PLUTUS_V3_SCRIPT.toNumber() ||
             type === SCRIPT_TYPE.PLUTUS_V4_SCRIPT.toNumber()) {

    encodedScript             = encodePlutusV1Script(script as PlutusV1Script | PlutusV1ScriptBuffer |
                                                               PlutusV2Script | PlutusV2ScriptBuffer |
                                                               PlutusV3Script | PlutusV3ScriptBuffer |
                                                               PlutusV4Script | PlutusV4ScriptBuffer)
  }

  if (!encodedScript) {

    throw new Error('Unsupported script type for hashing')
  }

  return hashScriptBytes(type, encodeCborBuffer(encodedScript))
}

export const encodeNativeScriptHashBuffer = (
  nativeScript:               EncodedNativeScript | NativeScript | NativeScriptBuffer |
                              BufferState | Buffer | CborHexString | CborHex
): Buffer => {

  return encodeScriptHashBuffer(nativeScript, SCRIPT_TYPE.NATIVE_SCRIPT)
}

export const encodeNativeScriptHash = (
  nativeScript:               EncodedNativeScript | NativeScript | NativeScriptBuffer |
                              BufferState | Buffer | CborHexString | CborHex
): string => {

  return encodeScriptHashBuffer(nativeScript, SCRIPT_TYPE.NATIVE_SCRIPT).toString('hex')
}

export const encodePlutusScriptHashBuffer = (
  plutusScript:               EncodedPlutusV1Script | PlutusV1Script | PlutusV1ScriptBuffer |
                              EncodedPlutusV2Script | PlutusV2Script | PlutusV2ScriptBuffer |
                              EncodedPlutusV3Script | PlutusV3Script | PlutusV3ScriptBuffer |
                              EncodedPlutusV4Script | PlutusV4Script | PlutusV4ScriptBuffer |
                              BufferState | Buffer | CborHexString | CborHex,
  scriptType:                 ScriptType | number
): Buffer => {

  const type                   = typeof scriptType === 'number' ? scriptType : scriptType.toNumber()

  if (
    type !== SCRIPT_TYPE.PLUTUS_V1_SCRIPT.toNumber() &&
    type !== SCRIPT_TYPE.PLUTUS_V2_SCRIPT.toNumber() &&
    type !== SCRIPT_TYPE.PLUTUS_V3_SCRIPT.toNumber() &&
    type !== SCRIPT_TYPE.PLUTUS_V4_SCRIPT.toNumber()
  ) {

    throw new Error('Unsupported script type (encodePlutusScriptHashBuffer)')
  }

  return encodeScriptHashBuffer(plutusScript, scriptType)
}

export const encodePlutusScriptHash = (
  plutusScript:               EncodedPlutusV1Script | PlutusV1Script | PlutusV1ScriptBuffer |
                              EncodedPlutusV2Script | PlutusV2Script | PlutusV2ScriptBuffer |
                              EncodedPlutusV3Script | PlutusV3Script | PlutusV3ScriptBuffer |
                              EncodedPlutusV4Script | PlutusV4Script | PlutusV4ScriptBuffer |
                              BufferState | Buffer | CborHexString | CborHex,
  scriptType:                 ScriptType | number
): string => {

  const type                   = typeof scriptType === 'number' ? scriptType : scriptType.toNumber()

  if (
    type !== SCRIPT_TYPE.PLUTUS_V1_SCRIPT.toNumber() &&
    type !== SCRIPT_TYPE.PLUTUS_V2_SCRIPT.toNumber() &&
    type !== SCRIPT_TYPE.PLUTUS_V3_SCRIPT.toNumber() &&
    type !== SCRIPT_TYPE.PLUTUS_V4_SCRIPT.toNumber()
  ) {

    throw new Error('Unsupported script type (encodePlutusScriptHash)')
  }

  return encodeScriptHashBuffer(plutusScript, scriptType).toString('hex')
}
