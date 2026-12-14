import {
  createLedgerPrimitives,
}                             from './ledger-primitives'
import { conwayPolicy }       from './ledger-validation-policy'

export const conwayPrimitives = createLedgerPrimitives(conwayPolicy)
