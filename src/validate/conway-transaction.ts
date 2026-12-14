import { type CborValue }     from '../lib'
import {
  conwayCertificates,
  conwayProposals,
  conwayVotes,
  conwayWithdrawals,
}                             from './conway-ledger'
import {
  conwayAuxiliaryData,
}                             from './conway-metadata'
import {
  conwayPrimitives            as primitive,
}                             from './conway-primitives'
import {
  conwayBytes                 as bytes,
}                             from './conway-value'
import {
  array,
  check,
  fields,
  set,
  uint,
}                             from './dijkstra-value'
import {
  createLedgerScriptFields,
}                             from './ledger-script-fields'
import { conwayPolicy }       from './ledger-validation-policy'

export const {
  script: conwayScript,
  embeddedData: conwayEmbeddedData,
  datum: conwayDatum,
  output: conwayOutput,
  redeemer: conwayRedeemer,
  redeemers: conwayRedeemers,
  witnessSet: conwayWitnessSet,
}                             = createLedgerScriptFields(conwayPolicy, primitive)

export const conwayBody       = (value: CborValue, position: string): void => {

  const allowed               = [0, 1, 2, 3, 4, 5, 7, 8, 9, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]

  for (const [key, item] of fields(value, position, allowed, [0, 1, 2])) {

    const path                = `${position}.${key}`

    if ([0, 13, 18].includes(key)) {

      for (const input of set(item, path, key !== 0)) { primitive.transaction_input(input, path) }
    }

    else if (key === 1) { for (const output of array(item, path)) { conwayOutput(output, path) } }

    else if (key === 4) { conwayCertificates(item, path) }

    else if (key === 5) { conwayWithdrawals(item, path) }

    else if (key === 7 || key === 11) { bytes(item, path, 32) }

    else if (key === 9) { primitive.mint(item, path) }

    else if (key === 14) { for (const hash of set(item, path)) { bytes(hash, path, 28) } }

    else if (key === 15) { primitive.network_id(item, path) }

    else if (key === 16) { conwayOutput(item, path) }

    else if (key === 19) { conwayVotes(item, path) }

    else if (key === 20) { conwayProposals(item, path) }

    else if (key === 22) { primitive.positive_coin(item, path) }

    else { uint(item, path) }
  }
}

export const conwayTransaction = (value: CborValue, position: string): void => {

  const items                 = array(value, position, 4)

  conwayBody(items[0], `${position}.body`)
  conwayWitnessSet(items[1], `${position}.witnesses`)
  check(typeof items[2] === 'boolean', `${position}.isValid`, 'Expected boolean')

  if (items[3] !== null) { conwayAuxiliaryData(items[3], `${position}.auxiliary`) }
}
