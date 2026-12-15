import {
  type CertificateBuffer,
  type GovActionBuffer,
  type PoolRegistrationCertificateBuffer,
  type SubTransactionBodyBuffer,
  type SubTransactionBuffer,
  type TransactionBodyBuffer,
  type TransactionBuffer,
  type TransactionWitnessSetBuffer,
  type UpdateCommitteeActionBuffer,
}                             from '../decode-buffer/types'
import {
  type Certificate,
  type GovAction,
  type PoolRegistrationCertificate,
  type SubTransaction,
  type SubTransactionBody,
  type Transaction,
  type TransactionBody,
  type TransactionWitnessSet,
  type UpdateCommitteeAction,
}                             from '../decode/types'
import {
  CBOR_TAG,
  CERTIFICATE_TYPE,
  GOV_ACTION_TYPE,
}                             from '../encode/types'
import { type CborArray }     from '../lib'

export const isTopLevelBodyLike      = (
  txBody:                     TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer
): txBody is TransactionBody | TransactionBodyBuffer => {

  return 'fee' in txBody
}

const isPoolRegistrationCertificate = (
  certificate:                Certificate | CertificateBuffer
): certificate is PoolRegistrationCertificate | PoolRegistrationCertificateBuffer => {

  return certificate.type.eq(CERTIFICATE_TYPE.POOL_REGISTRATION)
}

const isUpdateCommitteeAction = (
  govAction:                  GovAction | GovActionBuffer
): govAction is UpdateCommitteeAction | UpdateCommitteeActionBuffer => {

  return govAction.type.eq(GOV_ACTION_TYPE.UPDATE_COMMITTEE)
}

export const hasSetTag258     = (
  setLike:                    CborArray<unknown>
): boolean => {

  const maybeTag              = setLike.tag

  if (maybeTag === undefined) { return false }

  return maybeTag.eq(CBOR_TAG.TAG_258)
}

export const setSetTag258     = (
  setLike:                    CborArray<unknown>,
  useTag258:                  boolean
) => {

  if (setLike.length === 0 || !useTag258) {

    delete setLike.tag

    return
  }

  setLike.tag                 = CBOR_TAG.TAG_258
}

const getPoolOwnerSetList     = (
  txBody:                     TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer
): CborArray<unknown>[] => {

  if (!txBody.certificates)   { return [] }

  return txBody.certificates
    .filter(isPoolRegistrationCertificate)
    .map(certificate => certificate.poolParams.poolOwners)
}

const getMembersToRemoveSetList = (
  txBody:                     TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer
): CborArray<unknown>[] => {

  if (!txBody.proposalProcedures) { return [] }

  return txBody.proposalProcedures
    .map(proposal => proposal.govAction)
    .filter(isUpdateCommitteeAction)
    .map(govAction => govAction.membersToRemove)
}

export const getSubTransactionList = (
  txBody:                     TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer
): Array<SubTransaction | SubTransactionBuffer> => {

  if (!isTopLevelBodyLike(txBody))    { return [] }
  if (txBody.subTransactions === undefined) { return [] }

  return txBody.subTransactions
}

export const getBodySetLikeList = (
  txBody:                     TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer
): CborArray<unknown>[] => {

  const setLikeList: CborArray<unknown>[] = [ txBody.inputs ]

  if (txBody.certificates)       { setLikeList.push(txBody.certificates) }
  if (txBody.guards)             { setLikeList.push(txBody.guards)       }
  if (txBody.referenceInputs)    { setLikeList.push(txBody.referenceInputs) }
  if (txBody.proposalProcedures) { setLikeList.push(txBody.proposalProcedures) }

  if (isTopLevelBodyLike(txBody)) {

    if (txBody.collateralInputs) { setLikeList.push(txBody.collateralInputs) }
    if (txBody.subTransactions)  { setLikeList.push(txBody.subTransactions)  }
  }

  setLikeList.push(...getPoolOwnerSetList(txBody))
  setLikeList.push(...getMembersToRemoveSetList(txBody))

  return setLikeList
}

export const getWitnessSetLikeList = (
  witnessSet:                 TransactionWitnessSet | TransactionWitnessSetBuffer | undefined
): CborArray<unknown>[] => {

  if (!witnessSet)            { return [] }

  const setLikeList: CborArray<unknown>[] = []

  if (witnessSet.vKeyWitness)      { setLikeList.push(witnessSet.vKeyWitness)      }
  if (witnessSet.nativeScript)     { setLikeList.push(witnessSet.nativeScript)     }
  if (witnessSet.bootstrapWitness) { setLikeList.push(witnessSet.bootstrapWitness) }
  if (witnessSet.plutusV1Script)   { setLikeList.push(witnessSet.plutusV1Script)   }
  if (witnessSet.plutusV2Script)   { setLikeList.push(witnessSet.plutusV2Script)   }
  if (witnessSet.plutusV3Script)   { setLikeList.push(witnessSet.plutusV3Script)   }
  if (witnessSet.plutusV4Script)   { setLikeList.push(witnessSet.plutusV4Script)   }
  if (witnessSet.plutusData)       { setLikeList.push(witnessSet.plutusData)       }

  return setLikeList
}

export const getSetTagStates  = (
  txBody:                     TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer
): boolean[] => {

  return getBodySetLikeList(txBody).map(setLike => hasSetTag258(setLike))
}

export const getWitnessSetTagStates = (
  witnessSet:                 TransactionWitnessSet | TransactionWitnessSetBuffer
): boolean[] => {

  return getWitnessSetLikeList(witnessSet).map(setLike => hasSetTag258(setLike))
}

export const getTransactionTagStates = (
  txBody:                     TransactionBody | TransactionBodyBuffer | SubTransactionBody | SubTransactionBodyBuffer,
  witnessSet:                 TransactionWitnessSet | TransactionWitnessSetBuffer
): boolean[] => [
  ...getSetTagStates(txBody),
  ...getWitnessSetTagStates(witnessSet)
]

const hasAnyTag258InSubTransactions = (
  subTransactions:            Array<SubTransaction | SubTransactionBuffer>
): boolean => {

  return subTransactions.some((subTransaction) => (
       getSetTagStates(subTransaction.body).some((hasTag) => hasTag)
    || getWitnessSetTagStates(subTransaction.witnessSet).some((hasTag) => hasTag)
    || hasAnyTag258InSubTransactions(getSubTransactionList(subTransaction.body))
  ))
}

export const hasAnyTag258InTx = (
  tx:                         Transaction | TransactionBuffer
): boolean => {

  if (getSetTagStates(tx.body).some((hasTag) => hasTag))          { return true }
  if (getWitnessSetTagStates(tx.witnessSet).some((hasTag) => hasTag)) { return true }

  return hasAnyTag258InSubTransactions(getSubTransactionList(tx.body))
}
