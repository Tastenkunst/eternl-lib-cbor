import { type Transaction }   from '../decode'
import {
  encodeAuxiliaryData,
}                             from '../encode'
import {
  encodeAuxDataHash,
  encodeCborBuffer,
}                             from '../lib'

export type AuxiliaryDataHashValidationResult = {
  missingHash?:               string
  orphanHash?:                string
  providedHash?:              string
  computedHash?:              string
}

export const validateAuxiliaryDataHash = (
  tx:                         Transaction
): AuxiliaryDataHashValidationResult => {

  const providedHash          = tx.body.auxiliaryDataHash?.toString()
  const auxiliaryData         = tx.auxiliaryData ?? null

  if (auxiliaryData && !providedHash) {

    return {
      missingHash:            encodeAuxDataHash(encodeCborBuffer(encodeAuxiliaryData(auxiliaryData)!))
    }
  }

  if (!auxiliaryData && providedHash) {

    return {
      orphanHash:             providedHash
    }
  }

  if (!auxiliaryData || !providedHash) { return {} }

  const computedHash          = encodeAuxDataHash(encodeCborBuffer(encodeAuxiliaryData(auxiliaryData)!))

  if (providedHash !== computedHash) {

    return {
      providedHash,
      computedHash
    }
  }

  return {}
}
