import { type CborHex }       from '@eternl/primitives'

import {
  type Certificate,
  type Credential,
  type InlineDatum,
  type PlutusData,
  type TransactionHash,
  type TransactionOutput,
  type Value,
  decodePlutusData,
  decodeTransactionOutput,
  decodeValue,
  isAccountRegistrationDelegationToDRepCertificate,
  isAccountRegistrationDelegationToStakePoolAndDRepCertificate,
  isDelegationToDRepCertificate,
  isDelegationToStakePoolAndDRepCertificate,
}                             from '../decode'
import {
  decodeTransactionCbor,
}                             from '../decode-buffer'
import {
  type EncodedPlutusData,
  type EncodedTransactionOutput,
  type EncodedValue,
  CREDENTIAL_TYPE,
  encodeTransactionOutput,
  encodeValue,
}                             from '../encode'
import {
  decodeCbor,
  encodeCbor,
  encodeCborBuffer,
  encodeTransactionHash,
}                             from './index'

export const getTransactionHashFromCbor = (txCbor: CborHex | null): TransactionHash | null => {

  if (!txCbor)                { return null }

  const tx                    = decodeTransactionCbor(txCbor)

  if (!tx?.body.bytes)        { return null }

  return encodeTransactionHash(tx.body.bytes)
}

export const getPlutusDataFromInlineDatum = (inlineDatum: InlineDatum): PlutusData | null => {

  if (!inlineDatum)                            { return null }
  if (!inlineDatum.bytes && !inlineDatum.data) { return null }

  let encodedPlutusData       = decodeCbor(inlineDatum.data ?? inlineDatum.bytes) as EncodedPlutusData

  return decodePlutusData(encodedPlutusData)
}

export const isKeyCredential  = (credential: Credential): boolean => {

  if (!credential)            { return false }
  if (!credential.type)       { return false }

  return credential.type.eq(CREDENTIAL_TYPE.KEY)
}

export const isScriptCredential = (credential: Credential): boolean => {

  if (!credential)            { return false }
  if (!credential.type)       { return false }
  if (!credential.type.eq)       {
    console.warn('credential', credential)
    return false }

  return credential.type.eq(CREDENTIAL_TYPE.SCRIPT)
}

export const getValueCbor = (
  value:                      Value
): CborHex => encodeCbor(encodeValue(value))

export const getValueFromCbor = (valueCbor: CborHex): Value => {

  const encodedValue          = decodeCbor(valueCbor) as EncodedValue

  return decodeValue(encodedValue) as Value
}

export const getTransactionOutputCbor = (
  output:                     TransactionOutput
): CborHex => encodeCbor(encodeTransactionOutput(output))

export const getTransactionOutputSize = (output: TransactionOutput): number => {

  return encodeCborBuffer(encodeTransactionOutput(output)).byteLength
}

export const getValueSize     = (value: Value): number => {

  return encodeCborBuffer(encodeValue(value)).byteLength
}

export const getTransactionOutputFromCbor   = (
  cbor:                       CborHex
): TransactionOutput => {

  return decodeTransactionOutput(decodeCbor(cbor) as EncodedTransactionOutput)
}

export const getDRepDelegationStakeCred = (
  cert:                       Certificate
): string | undefined => {

  if (
    isDelegationToDRepCertificate(cert) ||
    isDelegationToStakePoolAndDRepCertificate(cert) ||
    isAccountRegistrationDelegationToDRepCertificate(cert) ||
    isAccountRegistrationDelegationToStakePoolAndDRepCertificate(cert)
  ) {

    return cert.stakeCred.hash.toString()
  }
}
