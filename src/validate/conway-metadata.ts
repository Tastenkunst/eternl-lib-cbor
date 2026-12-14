import {
  createLedgerAuxiliary,
}                             from './ledger-metadata'
import { conwayPolicy }       from './ledger-validation-policy'

export {
  metadatum as conwayMetadatum,
  metadata as conwayMetadata,
}                             from './ledger-metadata'

export const {
  auxiliaryScripts: conwayAuxiliaryScripts,
  auxiliaryArray: conwayAuxiliaryArray,
  auxiliaryMap: conwayAuxiliaryMap,
  auxiliaryData: conwayAuxiliaryData,
}                             = createLedgerAuxiliary(conwayPolicy)
