import {
  createLedgerGovernance,
}                             from './ledger-governance'
import {
  createLedgerAuxiliary,
}                             from './ledger-metadata'
import {
  createLedgerPrimitives,
}                             from './ledger-primitives'
import {
  createLedgerScriptFields,
}                             from './ledger-script-fields'
import {
  dijkstraReferencePolicy,
}                             from './ledger-validation-policy'

export const referencePrimitives = createLedgerPrimitives(dijkstraReferencePolicy)
export const referenceGovernance = createLedgerGovernance(dijkstraReferencePolicy, referencePrimitives)
export const referenceAuxiliary = createLedgerAuxiliary(dijkstraReferencePolicy)
export const referenceScripts = createLedgerScriptFields(dijkstraReferencePolicy, referencePrimitives)
