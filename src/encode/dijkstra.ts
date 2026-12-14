import {
  type TransactionBuffer,
}                             from '../decode-buffer/types'
import { type Transaction }   from '../decode/types'
import {
  type CborArray,
  type CborValue,
  encodeCborBuffer,
}                             from '../codec'
import {
  encodeAuxiliaryData,
  encodeTransaction,
  encodeTransactionBody,
  encodeTransactionWitnessSet,
}                             from './index'
import { ERA }                from './types'

export interface DijkstraSubmissionEncodeOptions {

  format?:                    'flagless' | 'legacy-true'
}

// mempool_transaction = [transaction_body, transaction_witness_set, auxiliary_data / nil]
//                     / [transaction_body, transaction_witness_set, true, auxiliary_data / nil]
export const encodeDijkstraSubmission = (
  transaction:                Transaction | TransactionBuffer,
  options?:                   DijkstraSubmissionEncodeOptions,
): CborArray<CborValue> => {

  if (transaction.isValid === false) {

    throw new Error('Dijkstra transactions must not encode isValid = false')
  }

  const format                =
    options?.format ??
    (('submissionFormat' in transaction && transaction.submissionFormat === 'legacy-true') ||
    transaction.isValid === true
      ? 'legacy-true'
      : 'flagless')
  const { isValid, ...author } = transaction

  return encodeTransaction(format === 'legacy-true' ? { ...author, isValid: true } : author, {

    targetEra:                ERA.DIJKSTRA,
  })
}

// block_transaction = [transaction_body, transaction_witness_set, auxiliary_data / nil, bool]
export const encodeDijkstraBlockTransaction = (
  transaction:                Transaction | TransactionBuffer,
  isValid:                    boolean,
): CborArray<CborValue> => [
  encodeTransactionBody(transaction.body, { targetEra: ERA.DIJKSTRA }),
  encodeTransactionWitnessSet(transaction.witnessSet, ERA.DIJKSTRA),
  encodeAuxiliaryData(transaction.auxiliaryData) ?? null,
  isValid,
]

export const encodeDijkstraSubmissionCbor = (
  transaction:                Transaction | TransactionBuffer,
  options?:                   DijkstraSubmissionEncodeOptions,
): Buffer => encodeCborBuffer(encodeDijkstraSubmission(transaction, options))

export const encodeDijkstraBlockTransactionCbor = (
  transaction:                Transaction | TransactionBuffer,
  isValid:                    boolean,
): Buffer => encodeCborBuffer(encodeDijkstraBlockTransaction(transaction, isValid))
