import {
  type AuxiliaryDataBuffer,
  type NativeScriptBuffer,
  type ScriptRequireGuardBuffer,
  type SubTransactionBodyBuffer,
  type TransactionBodyBuffer,
  type TransactionBuffer,
  type TransactionOutputBuffer,
  type TransactionWitnessSetBuffer,
}                             from '../decode-buffer/types'
import {
  type AuxiliaryData,
  type NativeScript,
  type ScriptAll,
  type ScriptAny,
  type ScriptNOfK,
  type ScriptRequireGuard,
  type SubTransactionBody,
  type Transaction,
  type TransactionBody,
  type TransactionOutput,
  type TransactionWitnessSet,
}                             from '../decode/types'
import {
  type Era,
  AUXILIARY_DATA_FORMAT,
  CERTIFICATE_TYPE,
  CREDENTIAL_TYPE,
  DATUM,
  ERA,
  ERA_ORDER,
  NATIVE_SCRIPT_TYPE,
  REDEEMER_TAG,
}                             from '../encode/types'
import {
  getBodySetLikeList,
  getSubTransactionList,
  getWitnessSetLikeList,
  hasAnyTag258InTx,
  isTopLevelBodyLike,
  setSetTag258,
}                             from './set-tag'

const getEraOrderIndex        = (
  era:                        Era
): number => {

  const eraIndex              = ERA_ORDER.indexOf(era)

  if (eraIndex < 0) {

    throw new Error(`Unknown era: ${era}`)
  }

  return eraIndex
}

const isGuardNativeScript     = (
  nativeScript:               NativeScript | NativeScriptBuffer
): nativeScript is ScriptRequireGuard | ScriptRequireGuardBuffer => {

  return nativeScript.type.eq(NATIVE_SCRIPT_TYPE.SCRIPT_REQUIRE_GUARD)
}

const hasNestedNativeScripts  = (
  script:                     NativeScript | NativeScriptBuffer
): script is ScriptAll | ScriptAny | ScriptNOfK => {

  return (
       script.type.eq(NATIVE_SCRIPT_TYPE.SCRIPT_ALL)
    || script.type.eq(NATIVE_SCRIPT_TYPE.SCRIPT_ANY)
    || script.type.eq(NATIVE_SCRIPT_TYPE.SCRIPT_N_OF_K
    )
  )
}

const hasDijkstraNativeScript = (
  script:                     NativeScript | NativeScriptBuffer
): boolean => {

  const pending               = [script]

  while (pending.length) {

    const current             = pending.pop()!

    if (isGuardNativeScript(current)) { return true }

    if (hasNestedNativeScripts(current)) {

      for (const child of current.scripts) pending.push(child)
    }
  }

  return false
}

const getAuxiliaryDataMinimumEra = (
  auxiliaryData:              AuxiliaryData | AuxiliaryDataBuffer | null | undefined
): Era => {

  if (!auxiliaryData)         { return ERA.SHELLEY }

  let era: Era                = ERA.SHELLEY

  if (auxiliaryData.format === AUXILIARY_DATA_FORMAT.ALLEGRA) {

    era                       = pickHigherEra(era, ERA.ALLEGRA)
  }

  if (auxiliaryData.format === AUXILIARY_DATA_FORMAT.ALONZO) {

    era                       = pickHigherEra(era, ERA.ALONZO)
  }

  if (auxiliaryData.format !== AUXILIARY_DATA_FORMAT.ALONZO) { return era }

  if (auxiliaryData.plutusV3Scripts?.length) {

    era                       = pickHigherEra(era, ERA.CONWAY)
  }

  if (
    auxiliaryData.plutusV4Scripts?.length ||
    auxiliaryData.nativeScripts?.some(script => hasDijkstraNativeScript(script))
  ) {

    era                       = pickHigherEra(era, ERA.DIJKSTRA)
  }

  return era
}

export const ensureTransactionOutputFormat = (
  output:                     TransactionOutput | TransactionOutputBuffer | undefined
) => {

  if (!output)                { return undefined }

  const hasInlineDatum        = output.datum?.type.eq(DATUM.INLINE) ?? false

  if (!output.isMap && (hasInlineDatum || output.scriptRef !== undefined)) {

    output.isMap              = true
  }

  return output
}

export const pickHigherEra    = (
  currentEra:                 Era,
  nextEra:                    Era
): Era => {

  return getEraOrderIndex(nextEra) > getEraOrderIndex(currentEra) ? nextEra : currentEra
}

const hasConwayBodyParts      = (
  body:                       TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer
) => {

  return (
    body.votingProcedures     !== undefined ||
    body.proposalProcedures   !== undefined ||
    body.currentTreasuryValue !== undefined ||
    body.treasuryDonation     !== undefined ||
    body.certificates?.some(certificate => {

      const type              = certificate.type

      return (
        type.eq(CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT) ||
        type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT) ||
        type.eq(CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT) ||
        type.eq(CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT) ||
        type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT) ||
        type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT) ||
        type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT) ||
        type.eq(CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT) ||
        type.eq(CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT) ||
        type.eq(CERTIFICATE_TYPE.DREP_REGISTRATION_CERT) ||
        type.eq(CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT) ||
        type.eq(CERTIFICATE_TYPE.DREP_UPDATE_CERT)
      )
    }) === true
  )
}

const hasDijkstraBodyParts    = (
  body:                       TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer
) => {

  return (
    getSubTransactionList(body).length > 0
    || ('requiredTopLevelGuards' in body && body.requiredTopLevelGuards !== undefined)
    || body.directDeposits            !== undefined
    || body.accountBalanceIntervals   !== undefined
    || ('startingAccountBalanceIntervals' in body && body.startingAccountBalanceIntervals !== undefined)
    || body.guards?.some(guard => guard.type.eq(CREDENTIAL_TYPE.SCRIPT)) === true
  )
}

const hasBabbageOutputFormat  = (
  output:                     TransactionOutput | TransactionOutputBuffer | undefined
) => {

  if (!output)                { return false }

  ensureTransactionOutputFormat(output)

  return output.isMap === true
}

const getBodyMinimumEra       = (
  body:                       TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer
): Era => {

  let era: Era                = ERA.SHELLEY
  const topLevelBody          = isTopLevelBodyLike(body) ? body : undefined

  if (body.validityIntervalStart    !== undefined) { era = pickHigherEra(era, ERA.ALLEGRA) }
  if (body.mint                     !== undefined) { era = pickHigherEra(era, ERA.MARY)    }

  if (
    body.scriptDataHash             !== undefined ||
    topLevelBody?.collateralInputs  !== undefined ||
    body.guards                     !== undefined ||
    body.outputs.some(output => output.datum !== undefined) ||
    topLevelBody?.collateralReturn?.datum !== undefined
  ) {

    era                       = pickHigherEra(era, ERA.ALONZO)
  }

  if (
    body.networkId                  !== undefined ||
    topLevelBody?.collateralReturn  !== undefined ||
    topLevelBody?.totalCollateral   !== undefined ||
    body.referenceInputs            !== undefined ||
    body.outputs.some(output => hasBabbageOutputFormat(output)) ||
    hasBabbageOutputFormat(topLevelBody?.collateralReturn)
  ) {

    era                       = pickHigherEra(era, ERA.BABBAGE)
  }

  if (hasConwayBodyParts(body)) {

    era                       = pickHigherEra(era, ERA.CONWAY)
  }

  if (hasDijkstraBodyParts(body)) {

    era                       = pickHigherEra(era, ERA.DIJKSTRA)
  }

  return era
}

const getWitnessSetMinimumEra = (
  witnessSet?:                TransactionWitnessSet | TransactionWitnessSetBuffer
): Era => {

  if (!witnessSet)            { return ERA.SHELLEY }

  let era: Era                = ERA.SHELLEY

  if (
    witnessSet.plutusData?.length ||
    witnessSet.redeemers?.length ||
    witnessSet.plutusV1Script?.length
  ) {

    era                       = pickHigherEra(era, ERA.ALONZO)
  }

  if (witnessSet.plutusV2Script?.length) {

    era                       = pickHigherEra(era, ERA.BABBAGE)
  }

  if (witnessSet.plutusV3Script?.length) {

    era                       = pickHigherEra(era, ERA.CONWAY)
  }

  if (
    witnessSet.plutusV4Script?.length ||
    witnessSet.redeemers?.some(redeemer => redeemer.tag.eq(REDEEMER_TAG.GUARDING)) ||
    witnessSet.nativeScript?.some(script => hasDijkstraNativeScript(script))
  ) {

    era                       = pickHigherEra(era, ERA.DIJKSTRA)
  }

  return era
}

const normalizeSetTagStyle    = (
  body:                       TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer,
  witnessSet:                 TransactionWitnessSet | TransactionWitnessSetBuffer | undefined,
  useTag258:                  boolean,
  preserveSignedSubTransactions = false,
) => {

  for (const setLike of getBodySetLikeList(body)) {

    setSetTag258(setLike, useTag258)
  }

  for (const setLike of getWitnessSetLikeList(witnessSet)) {

    setSetTag258(setLike, useTag258)
  }

  for (const subTransaction of getSubTransactionList(body)) {

    if (
      preserveSignedSubTransactions &&
      (subTransaction.witnessSet.vKeyWitness?.length || subTransaction.witnessSet.bootstrapWitness?.length)
    ) {

      continue
    }

    normalizeSetTagStyle(subTransaction.body, subTransaction.witnessSet, useTag258, preserveSignedSubTransactions)
  }
}

const normalizeOutputFormat   = (
  body:                       TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer,
  preserveSignedSubTransactions = false,
) => {

  for (const output of body.outputs) {

    ensureTransactionOutputFormat(output)
  }

  if (isTopLevelBodyLike(body)) {

    ensureTransactionOutputFormat(body.collateralReturn)
  }

  for (const subTransaction of getSubTransactionList(body)) {

    if (
      preserveSignedSubTransactions &&
      (subTransaction.witnessSet.vKeyWitness?.length || subTransaction.witnessSet.bootstrapWitness?.length)
    ) {

      continue
    }

    normalizeOutputFormat(subTransaction.body, preserveSignedSubTransactions)
  }
}

export const getMinimumTransactionEra = (
  tx:                         Transaction | TransactionBuffer
): Era => {

  let era: Era                = ERA.SHELLEY

  era = pickHigherEra(era, getBodyMinimumEra(tx.body))
  era = pickHigherEra(era, getWitnessSetMinimumEra(tx.witnessSet))
  era = pickHigherEra(era, getAuxiliaryDataMinimumEra(tx.auxiliaryData))

  if (hasAnyTag258InTx(tx)) {

    era                       = pickHigherEra(era, ERA.CONWAY)
  }

  return era
}

export const ensureTransactionEraStyle = (
  tx:                         Transaction | TransactionBuffer,
  options?:                   { preserveSignedSubTransactions?: boolean },
) => {

  normalizeOutputFormat(tx.body, options?.preserveSignedSubTransactions)

  const minimumEra            = getMinimumTransactionEra(tx)
  const useTag258             = getEraOrderIndex(minimumEra) >= getEraOrderIndex(ERA.CONWAY)

  normalizeSetTagStyle(tx.body, tx.witnessSet, useTag258, options?.preserveSignedSubTransactions)

  return tx
}

export const upgradeTransactionEra = (
  tx:                         Transaction | TransactionBuffer
) => ensureTransactionEraStyle(tx)
