import {
  type EncodedTransaction,
  CERTIFICATE_TYPE,
  TRANSACTION_BODY_MAP_KEY,
}                             from '../encode'
import {
  type CborArray,
  type CborMap,
  type CborNumber,
  type CborValue,
  decodeCbor,
  isCborMap,
}                             from '../lib'

export interface UnknownCertificateType {
  index:                      number
  type:                       string
}

export interface CertificateTypeValidationResult {
  unknownCertificateTypes:    UnknownCertificateType[]
}

const KNOWN_CERTIFICATE_TYPES = [
  CERTIFICATE_TYPE.STAKE_REGISTRATION,
  CERTIFICATE_TYPE.STAKE_DEREGISTRATION,
  CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_CERT,
  CERTIFICATE_TYPE.POOL_REGISTRATION,
  CERTIFICATE_TYPE.POOL_RETIREMENT,
  CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION,
  CERTIFICATE_TYPE.MIR_CERT,
  CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT,
  CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT,
  CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT,
  CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT,
  CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT,
  CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT,
  CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT,
  CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT,
  CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT,
  CERTIFICATE_TYPE.DREP_REGISTRATION_CERT,
  CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT,
  CERTIFICATE_TYPE.DREP_UPDATE_CERT
]

const isKnownCertificateType = (
  type:                       CborNumber
): boolean => KNOWN_CERTIFICATE_TYPES.some(knownType => type.eq(knownType))

const cborNumberToString    = (
  value:                      CborNumber | CborValue
): string => (value as CborNumber)?.toString?.() ?? `${value}`

const getTransactionBodyCertificates = (
  txCbor:                     string | Buffer
): CborArray<CborArray<CborValue>> | undefined => {

  const tx                    = decodeCbor(txCbor) as EncodedTransaction
  const body                  = tx?.[0] as CborMap<CborValue, CborValue> | undefined

  if (!isCborMap(body))       { return undefined }

  for (const [key, value] of body) {

    if ((key as CborNumber)?.eq?.(TRANSACTION_BODY_MAP_KEY.CERTIFICATES)) {

      return value as CborArray<CborArray<CborValue>>
    }
  }

  return undefined
}

export const validateTransactionCertificateTypes = (
  txCbor:                     string | Buffer
): CertificateTypeValidationResult => {

  const certificates          = getTransactionBodyCertificates(txCbor)
  const unknownCertificateTypes = <UnknownCertificateType[]>[]

  for (const [index, certificate] of (certificates ?? []).entries()) {

    const type                = certificate?.[0] as CborNumber | undefined

    if (!type?.eq || !isKnownCertificateType(type)) {

      unknownCertificateTypes.push({
        index,
        type:                 type ? cborNumberToString(type) : 'undefined'
      })
    }
  }

  return {
    unknownCertificateTypes
  }
}
