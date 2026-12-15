import {
  type Coin,
  type Transaction,
  type TransactionInput,
  type TransactionOutput,
}                             from '../decode'
import {
  encodeTransactionOutput,
  encodeValue,
}                             from '../encode'
import {
  type BufferState,
  encodeCborBuffer,
}                             from '../lib'

export interface TxProtocolLimits {
  maxTxSize?:                 number
  maxValueSize?:              number
  maxCollateralInputs?:       number
  txFeeFixed?:                number
  txFeePerByte?:              number
  utxoCostPerSize?:           number
  requiresCollateral?:        boolean
}

export interface TxProtocolLimitValidationResult {
  txSize?: {
    actual:                   number
    max:                      number
  }
  outputValueSizes: {
    index:                    number
    actual:                   number
    max:                      number
  }[]
  collateralInputCount?: {
    actual:                   number
    max:                      number
  }
  minimumFee?: {
    provided:                 string
    minimum:                  string
  }
  insufficientlyFundedOutputs: {
    index:                    number
    lovelace:                 string
    minimumRequiredValue:     string
  }[]
  missingCollateral?:         boolean
  duplicateInputReference?: {
    transactionId:            string
    index:                    number
  }
}

const toBigIntValue          = (
  value:                      Coin
): bigint => BigInt(value.toString())

const getTrackedBytes        = (
  value:                      unknown
): Buffer | undefined => {

  if (value === null || value === undefined) { return undefined }
  if (typeof value !== 'object')             { return undefined }

  const bytes                 = (value as BufferState).bytes

  return Buffer.isBuffer(bytes) ? bytes : undefined
}

const getOutputSize          = (
  output:                     TransactionOutput
): number => {

  return getTrackedBytes(output)?.byteLength
    ?? encodeCborBuffer(encodeTransactionOutput(output)).byteLength
}

const getValueSize           = (
  value:                      TransactionOutput['amount']
): number => {

  return getTrackedBytes(value)?.byteLength
    ?? encodeCborBuffer(encodeValue(value)).byteLength
}

const getInputKey            = (
  input:                      TransactionInput
): string => `${input.transactionId}#${input.index?.toString?.() ?? input.index}`

export const validateTxProtocolLimits = (
  tx:                         Transaction,
  txCbor:                     string | Buffer | Uint8Array,
  limits:                     TxProtocolLimits
): TxProtocolLimitValidationResult => {

  const txSize                = typeof txCbor === 'string'
    ? Buffer.byteLength(txCbor, 'hex')
    : txCbor.byteLength
  const result: TxProtocolLimitValidationResult = {
    outputValueSizes:         [],
    insufficientlyFundedOutputs: []
  }

  if (limits.maxTxSize && limits.maxTxSize > 0) {

    if (txSize > limits.maxTxSize) {

      result.txSize           = {
        actual:               txSize,
        max:                  limits.maxTxSize
      }
    }
  }

  if (limits.maxValueSize && limits.maxValueSize > 0) {

    for (let i = 0; i < tx.body.outputs.length; i++) {

      const output            = tx.body.outputs[i]!
      const valueSize         = getValueSize(output.amount)

      if (valueSize > limits.maxValueSize) {

        result.outputValueSizes.push({
          index:              i,
          actual:             valueSize,
          max:                limits.maxValueSize
        })
      }
    }
  }

  if (limits.txFeeFixed && limits.txFeePerByte) {

    const minimumFee          = BigInt(limits.txFeeFixed) + BigInt(limits.txFeePerByte) * BigInt(txSize)
    const providedFee         = toBigIntValue(tx.body.fee)

    if (providedFee < minimumFee) {

      result.minimumFee       = {
        provided:             providedFee.toString(),
        minimum:              minimumFee.toString()
      }
    }
  }

  if (limits.utxoCostPerSize && limits.utxoCostPerSize > 0) {

    for (let i = 0; i < tx.body.outputs.length; i++) {

      const output            = tx.body.outputs[i]!
      const minimumValue      = BigInt(getOutputSize(output) + 160) * BigInt(limits.utxoCostPerSize)
      const lovelace          = toBigIntValue(output.amount.coin)

      if (lovelace < minimumValue) {

        result.insufficientlyFundedOutputs.push({
          index:              i,
          lovelace:           lovelace.toString(),
          minimumRequiredValue: minimumValue.toString()
        })
      }
    }
  }

  if (limits.maxCollateralInputs && limits.maxCollateralInputs > 0) {

    const collateralInputCount = tx.body.collateralInputs?.length ?? 0

    if (collateralInputCount > limits.maxCollateralInputs) {

      result.collateralInputCount = {
        actual:               collateralInputCount,
        max:                  limits.maxCollateralInputs
      }
    }
  }

  if (limits.requiresCollateral && (tx.body.collateralInputs?.length ?? 0) === 0) {

    result.missingCollateral  = true
  }

  const inputSet              = new Set((tx.body.inputs ?? []).map(getInputKey))

  for (const input of tx.body.referenceInputs ?? []) {

    const key                 = getInputKey(input)

    if (inputSet.has(key)) {

      result.duplicateInputReference = {
        transactionId:        input.transactionId.toString(),
        index:                Number(input.index?.toString?.() ?? input.index)
      }
      break
    }
  }

  return result
}
