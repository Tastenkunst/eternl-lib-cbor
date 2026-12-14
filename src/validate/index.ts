import { type CborHex }       from '@eternl/primitives'

import {
  type AccountBalanceIntervals,
  type AccountRegistrationDelegationToDRepCertificate,
  type AccountRegistrationDelegationToStakePoolAndDRepCertificate,
  type AccountRegistrationDelegationToStakePoolCertificate,
  type AccountRegistrationDepositCertificate,
  type AccountUnregistrationDepositCertificate,
  type Certificate,
  type Coin,
  type Credential,
  type DRepRegistrationCertificate,
  type DRepUnregistrationCertificate,
  type MultiAsset,
  type PoolRegistrationCertificate,
  type PoolRetirementCertificate,
  type ProposalProcedure,
  type SubTransaction,
  type SubTransactionBody,
  type Transaction,
  type TransactionBody,
  type TransactionInput,
  type TransactionOutput,
  type TransactionWitnessSet,
  type UpdateCommitteeAction,
  type VotingProcedures,
  type Withdrawals,
  decodeTransaction,
  decodeTransactionBody,
  isInlineDatum,
}                             from '../decode'
import {
  type TransactionBodyBuffer,
  type TransactionBuffer,
  type TransactionWitnessSetBuffer,
}                             from '../decode-buffer'
import {
  type EncodedTransaction,
  type EncodedTransactionBody,
  CERTIFICATE_TYPE,
  encodeBootstrapWitness,
  encodeCertificate,
  encodeCredential,
  encodeHashNoNull,
  encodeNativeScript,
  encodePlutusData,
  encodePlutusV1Script,
  encodePlutusV2Script,
  encodePlutusV3Script,
  encodePlutusV4Script,
  encodeProposalProcedure,
  encodeSubTransaction,
  encodeTransaction,
  encodeTransactionBody,
  encodeTransactionInput,
  encodeVKeyWitness,
  ERA,
  GOV_ACTION_TYPE,
  SUB_TRANSACTION_BODY_MAP_KEY,
  TRANSACTION_BODY_MAP_KEY,
}                             from '../encode'
import {
  type BufferState,
  type CborArray,
  type CborNumber,
  type CborValue,
  cn,
  createCborArray,
  createCborMap,
  createCborTag,
  decodeCbor,
  encodeCborBuffer,
  isCborArray,
  isCborBuffer,
  isCborByteString,
  isCborMap,
  isCborNumber,
  isCborString,
  isCborTag,
  isCborTextString,
}                             from '../lib'
import {
  getMinimumTransactionEra,
  pickHigherEra,
}                             from './era'
import {
  getSetTagStates,
  getTransactionTagStates,
  hasAnyTag258InTx,
}                             from './set-tag'
import {
  type IValidationFeature,
  type ValidateOptions,
  type ValidationError,
  type ValidationMode,
  err,
  isCanonicalCborEnabled,
  isCip21RestrictionsEnabled,
  VALIDATION_MODE,
  ValidationErrorReason,
  validationModeFeaturesMap,
}                             from './types'

export *                      from './types'
export *                      from './auxiliaryData'
export *                      from './certificates'
export *                      from './limits'
export *                      from './scriptIntegrity'

const UINT16_MAX              = 65535
const MAX_UINT_64             = 18446744073709551615n
const MIN_INT_64              = -9223372036854775808n
const MAX_INT_64              = 9223372036854775807n

type ValidatorReturnType      = Generator<ValidationError>
type CollectionWithLength     = { length: number }
type NumericLike              = CborNumber | number | bigint
type SetElementKeyFn<T>       = (item: T) => string

interface ValidateContext {
  mode:                       ValidationMode
  features:                   IValidationFeature
  transactionEra:             typeof ERA[keyof typeof ERA]
}

const DEFAULT_VALIDATE_CONTEXT: ValidateContext = {
  mode:                       VALIDATION_MODE.LEDGER,
  features:                   validationModeFeaturesMap[VALIDATION_MODE.LEDGER],
  transactionEra:             ERA.SHELLEY
}

const DEFAULT_HARDWARE_WALLET_CONTEXT: ValidateContext = {
  mode:                       VALIDATION_MODE.EXTENDED,
  features:                   validationModeFeaturesMap[VALIDATION_MODE.EXTENDED],
  transactionEra:             ERA.SHELLEY
}

const getTrackedBytes         = (
  value:                      unknown
): Buffer | undefined => {

  if (value === null || value === undefined) { return undefined }
  if (typeof value !== 'object')             { return undefined }

  const bytes                = (value as BufferState).bytes

  return Buffer.isBuffer(bytes) ? bytes : undefined
}

const hasEncodedTxBodyField   = (
  encodedTxBody:              EncodedTransactionBody,
  key:                        CborNumber
): boolean => {

  return encodedTxBody.some((item) => item?.[0]?.eq(key) === true)
}

/**
 * Validate condition and yield one error if it fails.
 */
function* validate(
  cond:                       boolean,
  validationError:            ValidationError
): ValidatorReturnType {

  if (!cond)                  { yield validationError }
}

/**
 * Run validator only when the optional value is present.
 */
function* validateOptional<T>(
  value:                      T | undefined | null,
  validateFn:                 (value: T) => ValidatorReturnType
): ValidatorReturnType {

  if (value != null)          { yield* validateFn(value) }
}

/**
 * Validate list/map constraints in CIP-21:
 * - optional empty list/map must not be included
 * - length must be <= UINT16_MAX
 */
function* validateCollectionConstraints(
  collection:                 CollectionWithLength,
  position:                   string,
  requiredCollection:         boolean
): ValidatorReturnType {

  if (!requiredCollection) {

    yield* validate(
      collection.length > 0,
      err(
        ValidationErrorReason.OPTIONAL_EMPTY_LISTS_AND_MAPS_MUST_NOT_BE_INCLUDED,
        position
      )
    )
  }

  yield* validate(
    collection.length <= UINT16_MAX,
    err(ValidationErrorReason.NUMBER_OF_ELEMENTS_EXCEEDS_UINT16, position)
  )
}

function* validateUniqueSetElements<T>(
  items:                      Array<T>,
  position:                   string,
  keyFn:                      SetElementKeyFn<T>
): ValidatorReturnType {

  const seen                  = new Set<string>()

  for (const [i, item] of items.entries()) {

    const key                 = keyFn(item)

    if (seen.has(key)) {

      yield err(
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        `${position}[${i}]`
      )
      continue
    }

    seen.add(key)
  }
}

const toBigInt                = (
  n:                          NumericLike
): bigint => {

  if (isCborNumber(n)) {

    return BigInt(n.toString())
  }

  return BigInt(n)
}

const validateUint64          = (
  n:                          NumericLike,
  position:                   string
) => validate(
  toBigInt(n) >= 0n && toBigInt(n) <= MAX_UINT_64,
  err(ValidationErrorReason.UNSIGNED_INTEGER_NOT_UINT64, position)
)

const validateInt64           = (
  n:                          NumericLike,
  position:                   string
) => validate(
  toBigInt(n) >= MIN_INT_64 && toBigInt(n) <= MAX_INT_64,
  err(ValidationErrorReason.INTEGER_NOT_INT64, position)
)

const getEncodedMapValue      = (
  value:                      CborValue,
  key:                        CborNumber
): CborValue | undefined => {

  if (!Array.isArray(value))  { return undefined }

  for (const item of value) {

    if (!isCborArray(item) || item.length !== 2) { continue }
    if (!isCborNumber(item[0]))                  { continue }
    if (!item[0].eq(key))                        { continue }

    return item[1]
  }

  return undefined
}

function* validateEncodedSubTransactionShape(
  encodedSubTransaction:      CborValue,
  position:                   string
): ValidatorReturnType {

  if (!isCborArray(encodedSubTransaction)) { return }

  yield* validate(
    isCborMap(encodedSubTransaction[0] as CborValue),
    err(ValidationErrorReason.SUB_TRANSACTION_BODY_MUST_BE_CBOR_MAP, `${position}.body`)
  )
  yield* validate(
    isCborMap(encodedSubTransaction[1] as CborValue),
    err(ValidationErrorReason.TRANSACTION_WITNESS_SET_MUST_BE_CBOR_MAP, `${position}.witness_set`)
  )
}

function* validateEncodedBodyShape(
  encodedBody:                CborValue,
  position:                   string,
  invalidReason:              ValidationErrorReason
): ValidatorReturnType {

  yield* validate(
    isCborMap(encodedBody),
    err(invalidReason, position)
  )

  const subTransactions       = getEncodedMapValue(
    encodedBody,
    TRANSACTION_BODY_MAP_KEY.SUB_TRANSACTIONS
  )

  if (!isCborArray(subTransactions)) { return }

  for (const [i, subTransaction] of subTransactions.entries()) {

    yield* validateEncodedSubTransactionShape(
      subTransaction as CborValue,
      `${position}.sub_transactions[${i}]`
    )
  }
}

const getEncodedTxShapeErrors = (
  encodedTx:                  CborValue
): ValidationError[] => {

  if (!isCborArray(encodedTx)) { return [] }

  return [
    ...validateEncodedBodyShape(
      encodedTx[0] as CborValue,
      'transaction_body',
      ValidationErrorReason.TRANSACTION_BODY_MUST_BE_CBOR_MAP
    ),
    ...validate(
      isCborMap(encodedTx[1] as CborValue),
      err(ValidationErrorReason.TRANSACTION_WITNESS_SET_MUST_BE_CBOR_MAP, 'transaction.witness_set')
    )
  ]
}

const getEncodedTxBodyShapeErrors = (
  encodedTxBody:              CborValue
): ValidationError[] => {

  return [
    ...validateEncodedBodyShape(
      encodedTxBody,
      'transaction_body',
      ValidationErrorReason.TRANSACTION_BODY_MUST_BE_CBOR_MAP
    )
  ]
}

function* validateTxInputs(
  txInputs:                   TransactionInput[],
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(txInputs, position, true)
  yield* validateUniqueSetElements(txInputs, position, buildTxInputKey)

  for (const [i, input] of txInputs.entries()) {

    yield* validateUint64(input.index, `${position}[${i}].index`)
  }
}

function* validateMultiasset(
  multiasset:                 MultiAsset,
  validateAmount:             (n: Coin, position: string) => ValidatorReturnType,
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(multiasset, position, false)

  for (const [policyId, tokens] of multiasset) {

    yield* validateCollectionConstraints(
      tokens,
      `${position}[${policyId}]`,
      false
    )

    for (const [assetName, amount] of tokens) {

      yield* validateAmount(amount, `${position}[${policyId}][${assetName}]`)
    }
  }
}

function* validateTxOutputAmount(
  output:                     TransactionOutput,
  position:                   string
): ValidatorReturnType {

  const amount                = output.amount

  yield* validateUint64(amount.coin, `${position}.amount`)

  if (amount.multiasset !== undefined) {

    yield* validate(
      amount.multiasset.length > 0,
      err(
        ValidationErrorReason.OUTPUT_AMOUNT_WITHOUT_TOKENS_MUST_NOT_BE_A_TUPLE,
        `${position}.amount`
      )
    )

    yield* validateMultiasset(amount.multiasset, validateUint64, position)
  }
}

function* validateTxOutput(
  output:                     TransactionOutput,
  position:                   string
): ValidatorReturnType {

  yield* validateTxOutputAmount(output, position)

  if (output.isMap === true) {

    yield* validate(
      output.datum === undefined ||
        !isInlineDatum(output.datum) ||
        output.datum.data.length > 0,
      err(
        ValidationErrorReason.INLINE_DATUM_MUST_NOT_BE_EMPTY_IF_DEFINED,
        `${position}.datum.data`
      )
    )

    yield* validate(
      output.scriptRef == null || output.scriptRef.cbor.length > 0,
      err(
        ValidationErrorReason.REFERENCE_SCRIPT_MUST_NOT_BE_EMPTY_IF_DEFINED,
        `${position}.reference_script`
      )
    )
  }
}

function* validateTxOutputs(
  outputs:                    TransactionOutput[],
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(outputs, position, true)

  for (const [i, output] of outputs.entries()) {

    yield* validateTxOutput(output, `${position}[${i}]`)
  }
}

const isCip21Mode             = (
  context:                    ValidateContext
): boolean => isCip21RestrictionsEnabled(context.features)

const isSetTagConsistencyMode = (
  context:                    ValidateContext
): boolean => context.mode === VALIDATION_MODE.SET_TAG_CONSISTENCY

function* validateCertificates(
  certificates:               CborArray<Certificate>,
  context:                    ValidateContext,
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(certificates, position, false)
  yield* validateUniqueSetElements(certificates, position, buildCertificateKey)

  for (const [i, certificate] of certificates.entries()) {

    const certificatePosition = `${position}[${i}]`

    if (
      context.transactionEra === ERA.DIJKSTRA &&
      certificate.type.eq(CERTIFICATE_TYPE.STAKE_REGISTRATION)
    ) {

      yield* validate(
        false,
        err(
          ValidationErrorReason.UNSUPPORTED_CERTIFICATE_STAKE_REGISTRATION_IN_DIJKSTRA,
          certificatePosition
        )
      )
      continue
    }

    if (
      context.transactionEra === ERA.DIJKSTRA &&
      certificate.type.eq(CERTIFICATE_TYPE.STAKE_DEREGISTRATION)
    ) {

      yield* validate(
        false,
        err(
          ValidationErrorReason.UNSUPPORTED_CERTIFICATE_STAKE_DEREGISTRATION_IN_DIJKSTRA,
          certificatePosition
        )
      )
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.POOL_REGISTRATION)) {

      const poolParams        = (certificate as PoolRegistrationCertificate).poolParams

      yield* validateUniqueSetElements(
        poolParams.poolOwners,
        `${certificatePosition}.pool_params.pool_owners`,
        buildHashKey
      )

      yield* validateUint64(
        poolParams.pledge,
        `${certificatePosition}.pool_params.pledge`
      )
      yield* validateUint64(
        poolParams.cost,
        `${certificatePosition}.pool_params.cost`
      )
      yield* validateUint64(
        poolParams.margin[0],
        `${certificatePosition}.pool_params.margin[0]`
      )
      yield* validateUint64(
        poolParams.margin[1],
        `${certificatePosition}.pool_params.margin[1]`
      )
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.POOL_RETIREMENT)) {

      const retirementCert    = certificate as PoolRetirementCertificate

      yield* validateUint64(
        retirementCert.epoch,
        `${certificatePosition}.epoch`
      )
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION)) {

      if (isCip21Mode(context)) {
        yield* validate(
          false,
          err(
            ValidationErrorReason.UNSUPPORTED_CERTIFICATE_GENESIS_KEY_DELEGATION,
            certificatePosition
          )
        )
      }
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.MIR_CERT)) {

      if (isCip21Mode(context)) {
        yield* validate(
          false,
          err(
            ValidationErrorReason.UNSUPPORTED_CERTIFICATE_MOVE_INSTANTANEOUS_REWARDS_CERT,
            certificatePosition
          )
        )
      }
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT)) {

      if (isCip21Mode(context)) {
        yield* validate(
          false,
          err(
            ValidationErrorReason.UNSUPPORTED_CERTIFICATE_DELEGATION_TO_STAKE_POOL_AND_DREP,
            certificatePosition
          )
        )
      }
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT)) {

      if (isCip21Mode(context)) {
        yield* validate(
          false,
          err(
            ValidationErrorReason.UNSUPPORTED_CERTIFICATE_ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL,
            certificatePosition
          )
        )
      } else {
        const accountRegistrationDelegationToStakePoolCert = certificate as AccountRegistrationDelegationToStakePoolCertificate

        yield* validateUint64(
          accountRegistrationDelegationToStakePoolCert.deposit,
          `${certificatePosition}.deposit`
        )
      }
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT)) {

      if (isCip21Mode(context)) {
        yield* validate(
          false,
          err(
            ValidationErrorReason.UNSUPPORTED_CERTIFICATE_ACCOUNT_REGISTRATION_DELEGATION_TO_DREP,
            certificatePosition
          )
        )
      } else {
        const accountRegistrationDelegationToDRepCert = certificate as AccountRegistrationDelegationToDRepCertificate

        yield* validateUint64(
          accountRegistrationDelegationToDRepCert.deposit,
          `${certificatePosition}.deposit`
        )
      }
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT)) {

      if (isCip21Mode(context)) {
        yield* validate(
          false,
          err(
            ValidationErrorReason.UNSUPPORTED_CERTIFICATE_ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP,
            certificatePosition
          )
        )
      } else {
        const accountRegistrationDelegationToStakePoolAndDRepCert = certificate as AccountRegistrationDelegationToStakePoolAndDRepCertificate

        yield* validateUint64(
          accountRegistrationDelegationToStakePoolAndDRepCert.deposit,
          `${certificatePosition}.deposit`
        )
      }
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT)) {

      const accountRegistrationDepositCert = certificate as AccountRegistrationDepositCertificate

      yield* validateUint64(
        accountRegistrationDepositCert.deposit,
        `${certificatePosition}.deposit`
      )
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT)) {

      const accountUnregistrationDepositCert = certificate as AccountUnregistrationDepositCertificate

      yield* validateUint64(
        accountUnregistrationDepositCert.refund,
        `${certificatePosition}.refund`
      )
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.DREP_REGISTRATION_CERT)) {

      const dRepRegistrationCert = certificate as DRepRegistrationCertificate

      yield* validateUint64(
        dRepRegistrationCert.deposit,
        `${certificatePosition}.deposit`
      )
      continue
    }

    if (certificate.type.eq(CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT)) {

      const dRepUnregistrationCert = certificate as DRepUnregistrationCertificate

      yield* validateUint64(
        dRepUnregistrationCert.refund,
        `${certificatePosition}.refund`
      )
      continue
    }
  }
}

function* validateWithdrawals(
  withdrawals:                Withdrawals,
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(withdrawals, position, false)

  for (const withdrawal of withdrawals) {

    yield* validateUint64(
      withdrawal.coin,
      `${position}[${withdrawal.rewardAccount}]`
    )
  }
}

function* validateDirectDeposits(
  directDeposits:             Withdrawals,
  position:                   string
): ValidatorReturnType {

  yield* validateWithdrawals(directDeposits, position)
}

function* validateRequiredTopLevelGuards(
  requiredTopLevelGuards:     CollectionWithLength,
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(requiredTopLevelGuards, position, false)
}

function* validateAccountBalanceIntervals(
  accountBalanceIntervals:    AccountBalanceIntervals,
  position:                   string,
): ValidatorReturnType {

  yield* validateCollectionConstraints(accountBalanceIntervals, position, false)

  for (const [index, [_, interval]] of accountBalanceIntervals.entries()) {

    if (isCborNumber(interval)) {

      yield* validateUint64(interval, `${position}[${index}][1]`)
      continue
    }

    if (interval[0] !== null) {

      yield* validateUint64(interval[0], `${position}[${index}][1][0]`)
    }

    if (interval[1] !== null) {

      yield* validateUint64(interval[1], `${position}[${index}][1][1]`)
    }
  }
}

const bindValidateMint        = (
  position:                   string
) => (
  mint:                       MultiAsset
) => validateMultiasset(mint, validateInt64, `${position}.mint`)

function* validateCollateralInputs(
  collateralInputs:           TransactionInput[],
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(collateralInputs, position, false)
  yield* validateUniqueSetElements(collateralInputs, position, buildTxInputKey)

  for (const [i, collateralInput] of collateralInputs.entries()) {

    yield* validateUint64(collateralInput.index, `${position}[${i}].index`)
  }
}

function* validateGuards(
  guards:                     Credential[],
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(guards, position, false)
  yield* validateUniqueSetElements(guards, position, buildCredentialKey)
}

function* validateReferenceInputs(
  referenceInputs:            TransactionInput[],
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(referenceInputs, position, false)
  yield* validateUniqueSetElements(referenceInputs, position, buildTxInputKey)

  for (const [i, input] of referenceInputs.entries()) {

    yield* validateUint64(input.index, `${position}[${i}].index`)
  }
}

function* validateTxCollateralReturnOutput(
  output:                     TransactionOutput,
  position:                   string
): ValidatorReturnType {

  yield* validateTxOutputAmount(output, position)

  if (output.isMap === true) {

    yield* validate(
      output.datum == null,
      err(
        ValidationErrorReason.COLLATERAL_RETURN_MUST_NOT_CONTAIN_DATUM,
        `${position}.datum`
      )
    )

    yield* validate(
      output.scriptRef == null,
      err(
        ValidationErrorReason.COLLATERAL_RETURN_MUST_NOT_CONTAIN_REFERENCE_SCRIPT,
        `${position}.reference_script`
      )
    )
  }
}

const toGovActionIndex        = (
  govActionId:                unknown
): CborNumber | undefined => {

  if (Buffer.isBuffer(govActionId)) {

    if (govActionId.length <= 32) { return undefined }

    const indexHex           = govActionId.subarray(32).toString('hex')

    if (indexHex.length === 0) { return undefined }

    return cn(BigInt(`0x${indexHex}`))
  }

  if (govActionId === null || govActionId === undefined) { return undefined }

  const govActionIdValue      = govActionId.toString()

  if (govActionIdValue.length <= 64) { return undefined }

  const indexHex             = govActionIdValue.slice(64)

  if (!/^[0-9a-fA-F]+$/.test(indexHex)) { return undefined }

  return cn(BigInt(`0x${indexHex}`))
}

function* validateVotingProcedures(
  votingProcedures:           VotingProcedures,
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(votingProcedures, position, true)

  for (const [i, [_voter, votes]] of votingProcedures.entries()) {

    yield* validateCollectionConstraints(votes, `${position}[${i}].votes`, false)

    for (const [j, [govActionId]] of votes.entries()) {

      const govActionIndex    = toGovActionIndex(govActionId)

      if (govActionIndex !== undefined) {

        yield* validateUint64(
          govActionIndex,
          `${position}[${i}].votes[${j}].govActionId.index`
        )
      }
    }
  }
}

function* validateProposalProcedures(
  proposalProcedures:         CborArray<ProposalProcedure>,
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(proposalProcedures, position, false)
  yield* validateUniqueSetElements(
    proposalProcedures,
    position,
    buildProposalProcedureKey
  )

  for (const [i, proposalProcedure] of proposalProcedures.entries()) {

    const govAction           = proposalProcedure.govAction

    if (!isUpdateCommitteeAction(govAction)) { continue }

    const membersToRemove     = govAction.membersToRemove

    yield* validateUniqueSetElements(
      membersToRemove,
      `${position}[${i}].gov_action.members_to_remove`,
      buildCredentialKey
    )
  }
}

const isUpdateCommitteeAction = (
  govAction:                  ProposalProcedure['govAction']
): govAction is UpdateCommitteeAction => {

  return govAction.type.eq(GOV_ACTION_TYPE.UPDATE_COMMITTEE)
}

const hasPoolRegistrationCertificate = (
  txBody:                     TransactionBody | SubTransactionBody
): boolean => {

  return txBody.certificates?.find(
    (certificate) => certificate.type.eq(CERTIFICATE_TYPE.POOL_REGISTRATION)
  ) !== undefined
}

function* validatePoolRegistrationTransaction(
  txBody:                     TransactionBody,
  position:                   string
): ValidatorReturnType {

  if (!hasPoolRegistrationCertificate(txBody)) { return }

  yield* validate(
    txBody.certificates!.length === 1,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_OTHER_CERTIFICATES,
      `${position}.certificates`
    )
  )

  yield* validate(
    txBody.withdrawals === undefined || txBody.withdrawals.length === 0,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_WITHDRAWALS,
      `${position}.withdrawals`
    )
  )

  yield* validate(
    txBody.mint === undefined ||
      txBody.mint.length === 0 ||
      txBody.mint.every(([_policyId, tokens]) => tokens.length === 0),
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_MINT_ENTRY,
      `${position}.mint`
    )
  )

  yield* validate(
    txBody.outputs.every((output) => output.datum === undefined && output.scriptRef === undefined),
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_PLUTUS_OUTPUTS,
      `${position}.outputs`
    )
  )

  yield* validate(
    txBody.scriptDataHash === undefined,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_SCRIPT_DATA_HASH,
      `${position}.script_data_hash`
    )
  )

  yield* validate(
    txBody.collateralInputs === undefined,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_COLLATERAL_INPUTS,
      `${position}.collateral_inputs`
    )
  )

  yield* validate(
    txBody.guards === undefined,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_REQUIRED_SIGNERS,
      `${position}.required_signers`
    )
  )

  yield* validate(
    txBody.collateralReturn === undefined,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_COLLATERAL_RETURN_OUTPUT,
      `${position}.collateral_return_output`
    )
  )

  yield* validate(
    txBody.totalCollateral === undefined,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_TOTAL_COLLATERAL,
      `${position}.total_collateral`
    )
  )

  yield* validate(
    txBody.referenceInputs === undefined,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_REFERENCE_INPUTS,
      `${position}.reference_inputs`
    )
  )

  yield* validate(
    txBody.votingProcedures === undefined,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_VOTING_PROCEDURES,
      `${position}.voting_procedures`
    )
  )

  yield* validate(
    txBody.currentTreasuryValue === undefined,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_TREASURY,
      `${position}.treasury`
    )
  )

  yield* validate(
    txBody.treasuryDonation === undefined,
    err(
      ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_DONATION,
      `${position}.donation`
    )
  )
}

function* validateWitnessSetUniqueness(
  witnessSet:                 TransactionWitnessSet | TransactionWitnessSetBuffer,
  position:                   string
): ValidatorReturnType {

  yield* validateOptional(
    witnessSet.vKeyWitness,
    (witnesses) => validateUniqueSetElements(
      witnesses,
      `${position}.vkey_witness`,
      buildVKeyWitnessKey
    )
  )

  yield* validateOptional(
    witnessSet.nativeScript,
    (scripts) => validateUniqueSetElements(
      scripts,
      `${position}.native_script`,
      buildNativeScriptKey
    )
  )

  yield* validateOptional(
    witnessSet.bootstrapWitness,
    (witnesses) => validateUniqueSetElements(
      witnesses,
      `${position}.bootstrap_witness`,
      buildBootstrapWitnessKey
    )
  )

  yield* validateOptional(
    witnessSet.plutusV1Script,
    (scripts) => validateUniqueSetElements(
      scripts,
      `${position}.plutus_v1_script`,
      buildPlutusV1ScriptKey
    )
  )

  yield* validateOptional(
    witnessSet.plutusData,
    (dataItems) => validateUniqueSetElements(
      dataItems,
      `${position}.plutus_data`,
      buildPlutusDataKey
    )
  )

  yield* validateOptional(
    witnessSet.plutusV2Script,
    (scripts) => validateUniqueSetElements(
      scripts,
      `${position}.plutus_v2_script`,
      buildPlutusV2ScriptKey
    )
  )

  yield* validateOptional(
    witnessSet.plutusV3Script,
    (scripts) => validateUniqueSetElements(
      scripts,
      `${position}.plutus_v3_script`,
      buildPlutusV3ScriptKey
    )
  )

  yield* validateOptional(
    witnessSet.plutusV4Script,
    (scripts) => validateUniqueSetElements(
      scripts,
      `${position}.plutus_v4_script`,
      buildPlutusV4ScriptKey
    )
  )
}

function* validateTxWitnessSetUniqueness(
  tx:                         Transaction | TransactionBuffer
): ValidatorReturnType {

  yield* validateWitnessSetUniqueness(tx.witnessSet, 'transaction.witness_set')

  if (tx.body.subTransactions === undefined) { return }

  for (const [i, subTransaction] of tx.body.subTransactions.entries()) {

    yield* validateWitnessSetUniqueness(
      subTransaction.witnessSet,
      `transaction_body.sub_transactions[${i}].witness_set`
    )
  }
}

function* validateSetTagConsistency(
  txBody:                     TransactionBody | SubTransactionBody,
  position:                   string
): ValidatorReturnType {

  const setTagStates         = getSetTagStates(txBody)

  yield* validateTagStateConsistency(setTagStates, position)
}

function* validateTagStateConsistency(
  setTagStates:               boolean[],
  position:                   string
): ValidatorReturnType {

  const tagIsPresent         = setTagStates.some((hasTag) => hasTag)
  const tagIsAbsent          = setTagStates.some((hasTag) => !hasTag)

  yield* validate(
    !(tagIsPresent && tagIsAbsent),
    err(ValidationErrorReason.TX_INCONSISTENT_SET_TAGS, position)
  )
}

function* validateTxSetTagConsistencyOnly(
  tx:                         Transaction | TransactionBuffer
): ValidatorReturnType {

  yield* validateTagStateConsistency(
    getTransactionTagStates(tx.body, tx.witnessSet),
    'transaction'
  )

  if (tx.body.subTransactions === undefined) { return }

  for (const [i, subTransaction] of tx.body.subTransactions.entries()) {

    yield* validateTagStateConsistency(
      getTransactionTagStates(subTransaction.body, subTransaction.witnessSet),
      `transaction_body.sub_transactions[${i}]`
    )
  }
}

function* validateSubTransactions(
  subTransactions:            SubTransaction[],
  context:                    ValidateContext,
  position:                   string
): ValidatorReturnType {

  yield* validateCollectionConstraints(subTransactions, position, false)
  yield* validateUniqueSetElements(
    subTransactions,
    position,
    buildSubTransactionKey
  )

  for (const [i, subTransaction] of subTransactions.entries()) {

    yield* validateBodyCommon(
      subTransaction.body,
      context,
      `${position}[${i}].body`,
      true
    )
  }
}

function* validateBodyCommon(
  txBody:                     TransactionBody | SubTransactionBody,
  context:                    ValidateContext,
  position:                   string,
  isSubTransactionBody:       boolean = false
): ValidatorReturnType {

  yield* validateTxInputs(txBody.inputs, `${position}.inputs`)
  yield* validateTxOutputs(txBody.outputs, `${position}.outputs`)

  if (!isSubTransactionBody) {

    yield* validateUint64((txBody as TransactionBody).fee, `${position}.fee`)
  }

  yield* validateOptional(txBody.ttl, (ttl) => validateUint64(ttl, `${position}.ttl`))

  yield* validateOptional(
    txBody.certificates,
    (certificates) => validateCertificates(certificates, context, `${position}.certificates`)
  )

  yield* validateOptional(
    txBody.withdrawals,
    (withdrawals) => validateWithdrawals(withdrawals, `${position}.withdrawals`)
  )

  yield* validateOptional(
    txBody.directDeposits,
    (directDeposits) => validateDirectDeposits(directDeposits, `${position}.direct_deposits`)
  )

  if (isCip21Mode(context)) {

    yield* validate(
      isSubTransactionBody || (txBody as TransactionBody).update === undefined,
      err(ValidationErrorReason.UNSUPPORTED_TX_UPDATE, `${position}.update`)
    )
  }

  yield* validateOptional(
    txBody.validityIntervalStart,
    (start) => validateUint64(start, `${position}.validity_interval_start`)
  )

  yield* validateOptional(txBody.mint, bindValidateMint(position))

  if (!isSubTransactionBody) {
    yield* validateOptional(
      (txBody as TransactionBody).collateralInputs,
      (inputs) => validateCollateralInputs(inputs, `${position}.collateral_inputs`)
    )
  }

  yield* validateOptional(
    txBody.guards,
    (guards) => validateGuards(guards, `${position}.required_signers`)
  )

  yield* validateOptional(
    txBody.networkId,
    (networkId) => validateUint64(networkId, `${position}.network_id`)
  )

  if (!isSubTransactionBody) {
    yield* validateOptional(
      (txBody as TransactionBody).collateralReturn,
      (output) => validateTxCollateralReturnOutput(output, `${position}.collateral_return_output`)
    )
    yield* validateOptional(
      (txBody as TransactionBody).totalCollateral,
      (totalCollateral) => validateUint64(totalCollateral, `${position}.total_collateral`)
    )
  }

  yield* validateOptional(
    txBody.referenceInputs,
    (referenceInputs) => validateReferenceInputs(referenceInputs, `${position}.reference_inputs`)
  )

  yield* validateOptional(
    txBody.votingProcedures,
    (votingProcedures) => validateVotingProcedures(votingProcedures, `${position}.voting_procedures`)
  )

  if (isCip21Mode(context)) {

    yield* validate(
      txBody.proposalProcedures === undefined,
      err(
        ValidationErrorReason.UNSUPPORTED_TX_PROPOSAL_PROCEDURES,
        `${position}.proposal_procedures`
      )
    )
  } else {

    yield* validateOptional(
      txBody.proposalProcedures,
      (proposalProcedures) => validateProposalProcedures(
        proposalProcedures,
        `${position}.proposal_procedures`
      )
    )
  }

  yield* validateOptional(
    txBody.currentTreasuryValue,
    (treasury) => validateUint64(treasury, `${position}.treasury`)
  )

  yield* validateOptional(
    txBody.treasuryDonation,
    (donation) => validateUint64(donation, `${position}.donation`)
  )

  yield* validateOptional(
    txBody.requiredTopLevelGuards,
    (guards) => validateRequiredTopLevelGuards(guards, `${position}.required_top_level_guards`)
  )

  if (!isSubTransactionBody) {

    yield* validateOptional(
      (txBody as TransactionBody).startingAccountBalanceIntervals,
      (balances) => validateAccountBalanceIntervals(balances, `${position}.starting_account_balance_intervals`)
    )
  }

  yield* validateOptional(
    txBody.accountBalanceIntervals,
    (accountBalanceIntervals) => validateAccountBalanceIntervals(
      accountBalanceIntervals,
      `${position}.account_balance_intervals`
    )
  )

  if (!isSubTransactionBody && isCip21Mode(context)) {

    yield* validate(
      (txBody as TransactionBody).subTransactions === undefined,
      err(
        ValidationErrorReason.UNSUPPORTED_TX_SUB_TRANSACTIONS,
        `${position}.sub_transactions`
      )
    )
  }

  if (!isSubTransactionBody && !isCip21Mode(context)) {

    yield* validateOptional(
      (txBody as TransactionBody).subTransactions,
      (subTransactions) => validateSubTransactions(subTransactions, context, `${position}.sub_transactions`)
    )
  }

  if (!isSubTransactionBody) {

    yield* validatePoolRegistrationTransaction(txBody as TransactionBody, position)
  }

  yield* validateSetTagConsistency(txBody, position)
}

const resolveContext           = (
  options?:                    ValidateOptions
): ValidateContext => {

  const mode                  = options?.mode ?? DEFAULT_VALIDATE_CONTEXT.mode

  return {
    mode,
    features:                 options?.features ?? validationModeFeaturesMap[mode],
    transactionEra:           options?.targetEra ?? ERA.SHELLEY,
  }
}

const compareCanonicalBytes    = (
  a:                           Buffer,
  b:                           Buffer
): number => {

  if (a.length < b.length)     { return -1 }
  if (a.length > b.length)     { return 1 }

  return Buffer.compare(a, b)
}

const canonicalizeCborValue    = (
  value:                       CborValue
): CborValue => {

  if (value === null || value === undefined || value === false || value === true) {

    return value
  }

  if (isCborNumber(value)) {

    return cn(value)
  }

  if (typeof value === 'number' || typeof value === 'bigint') {

    return cn(value)
  }

  if (isCborBuffer(value)) {

    return Buffer.from(value)
  }

  if (isCborByteString(value)) {

    return Buffer.concat(value.chunks.map((chunk) => Buffer.from(chunk)))
  }

  if (isCborTextString(value)) {

    return value.chunks.join('')
  }

  if (isCborString(value)) {

    return value.toString()
  }

  if (isCborTag(value)) {

    const canonicalTag        = cn(value.tag)
    const canonicalValue      = canonicalizeCborValue(value.value as CborValue)

    return createCborTag(canonicalValue, canonicalTag)
  }

  if (isCborArray(value)) {

    const canonicalArray      = createCborArray<CborValue>()

    for (const item of value) {

      canonicalArray.push(canonicalizeCborValue(item as CborValue))
    }

    return canonicalArray
  }

  if (isCborMap(value)) {

    const canonicalMap        = createCborMap<CborValue, CborValue>()
    const entries             = value.map(([key, item], index) => {

      const canonicalKey      = canonicalizeCborValue(key as CborValue)
      const canonicalItem     = canonicalizeCborValue(item as CborValue)
      const keyBytes          = encodeCborBuffer(canonicalKey)

      return { canonicalKey, canonicalItem, keyBytes, index }
    })

    entries.sort((a, b) => {

      const byKey             = compareCanonicalBytes(a.keyBytes, b.keyBytes)

      if (byKey !== 0)        { return byKey }

      return a.index - b.index
    })

    for (const entry of entries) {

      canonicalMap.push([entry.canonicalKey, entry.canonicalItem])
    }

    return canonicalMap
  }

  return value
}

const toCanonicalEncodedSetElementKey = (
  encodedValue:                CborValue
): string => {

  return encodeCborBuffer(canonicalizeCborValue(encodedValue)).toString('hex')
}

function buildHashKey(
  hash:                        Parameters<typeof encodeHashNoNull>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodeHashNoNull(hash) as CborValue
  )
}

function buildTxInputKey(
  txInput:                     Parameters<typeof encodeTransactionInput>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodeTransactionInput(txInput) as CborValue
  )
}

function buildCertificateKey(
  certificate:                 Parameters<typeof encodeCertificate>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodeCertificate(certificate) as CborValue
  )
}

function buildCredentialKey(
  credential:                  Parameters<typeof encodeCredential>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodeCredential(credential) as CborValue
  )
}

function buildProposalProcedureKey(
  proposalProcedure:           Parameters<typeof encodeProposalProcedure>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodeProposalProcedure(proposalProcedure) as CborValue
  )
}

function buildSubTransactionKey(
  subTransaction:              Parameters<typeof encodeSubTransaction>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodeSubTransaction(subTransaction) as CborValue
  )
}

function buildVKeyWitnessKey(
  witness:                     Parameters<typeof encodeVKeyWitness>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodeVKeyWitness(witness) as CborValue
  )
}

function buildNativeScriptKey(
  script:                      Parameters<typeof encodeNativeScript>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodeNativeScript(script) as CborValue
  )
}

function buildBootstrapWitnessKey(
  witness:                     Parameters<typeof encodeBootstrapWitness>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodeBootstrapWitness(witness) as CborValue
  )
}

function buildPlutusV1ScriptKey(
  script:                      Parameters<typeof encodePlutusV1Script>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodePlutusV1Script(script) as CborValue
  )
}

function buildPlutusDataKey(
  plutusData:                  Parameters<typeof encodePlutusData>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodePlutusData(plutusData) as CborValue
  )
}

function buildPlutusV2ScriptKey(
  script:                      Parameters<typeof encodePlutusV2Script>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodePlutusV2Script(script) as CborValue
  )
}

function buildPlutusV3ScriptKey(
  script:                      Parameters<typeof encodePlutusV3Script>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodePlutusV3Script(script) as CborValue
  )
}

function buildPlutusV4ScriptKey(
  script:                      Parameters<typeof encodePlutusV4Script>[0]
): string {

  return toCanonicalEncodedSetElementKey(
    encodePlutusV4Script(script) as CborValue
  )
}

const canonicalizeCborBuffer  = (
  rawCbor:                    Buffer | CborHex
): Buffer => {

  const decoded               = decodeCbor(rawCbor) as CborValue
  const canonicalized         = canonicalizeCborValue(decoded)

  return encodeCborBuffer(canonicalized)
}

const isCanonicalCbor         = (
  rawCbor:                    Buffer | CborHex
): boolean => {

  const canonical             = canonicalizeCborBuffer(rawCbor)

  if (typeof rawCbor === 'string') {

    rawCbor                   = Buffer.from(rawCbor, 'hex')
  }

  return rawCbor.equals(canonical)
}

const validateTxCommon        = (
  inputCbor:                  Buffer | CborHex,
  txBody:                     TransactionBody | TransactionBodyBuffer,
  context:                    ValidateContext,
  tx?:                        Transaction | TransactionBuffer
): ValidationError[] => {

  const transactionEra       = tx
    ? getMinimumTransactionEra(tx)
    : getMinimumTransactionEra({
        body:                 txBody as TransactionBody,
        witnessSet:           {} as TransactionWitnessSet
      } as Transaction)
  const effectiveContext     = {
    ...context,
    transactionEra:           pickHigherEra(context.transactionEra, transactionEra),
  }

  if (isSetTagConsistencyMode(effectiveContext)) {

    if (tx !== undefined)     { return [ ...validateTxSetTagConsistencyOnly(tx) ] }

    return [ ...validateSetTagConsistency(txBody as TransactionBody, 'transaction_body') ]
  }

  const canonicalErrors       = isCanonicalCborEnabled(effectiveContext.features)
    ? [
        ...validate(
          isCanonicalCbor(inputCbor),
          err(ValidationErrorReason.CBOR_IS_NOT_CANONICAL, 'transaction')
        )
      ]
    : []

  const witnessSetErrors      = tx === undefined
    ? []
    : [ ...validateTxWitnessSetUniqueness(tx) ]

  return [
    ...canonicalErrors,
    ...validateBodyCommon(txBody as TransactionBody, effectiveContext, 'transaction_body', false),
    ...witnessSetErrors
  ]
}

export const validateTxBody   = (
  txBody:                     TransactionBody | TransactionBodyBuffer | Buffer | CborHex,
  options?:                   ValidateOptions
): ValidationError[] => {

  const context               = resolveContext(options)
  const unsupportedFieldErrors: ValidationError[] = []

  let _txBodyCbor:            Buffer | CborHex
  let _txBody:                TransactionBody | TransactionBodyBuffer | undefined

  if (Buffer.isBuffer(txBody) || typeof txBody === 'string') {

    const encodedTxBodyRaw    = decodeCbor(txBody) as CborValue
    const encodedTxBody       = encodedTxBodyRaw as EncodedTransactionBody

    unsupportedFieldErrors.push(...getEncodedTxBodyShapeErrors(encodedTxBodyRaw))

    if (hasEncodedTxBodyField(encodedTxBody, SUB_TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS)) {

      unsupportedFieldErrors.push(
        err(
          ValidationErrorReason.UNSUPPORTED_TX_REQUIRED_TOP_LEVEL_GUARDS,
          'transaction_body.required_top_level_guards'
        )
      )
    }

    _txBody                   = decodeTransactionBody(encodedTxBody) as TransactionBody | undefined
    _txBodyCbor               = txBody

  } else {

    _txBody                   = txBody
    _txBodyCbor               = getTrackedBytes(_txBody)
      ?? encodeCborBuffer(encodeTransactionBody(_txBody as TransactionBody))
  }

  if (_txBody === undefined)  { throw new Error('Invalid transaction CBOR') }

  return [
    ...unsupportedFieldErrors,
    ...validateTxCommon(_txBodyCbor, _txBody, context)
  ]
}

export const validateTx       = (
  tx:                         Transaction | TransactionBuffer | Buffer | CborHex,
  options?:                   ValidateOptions
): ValidationError[] => {

  const context               = resolveContext(options)
  const unsupportedFieldErrors: ValidationError[] = []

  let _txCbor:                Buffer | CborHex
  let _tx:                    Transaction | TransactionBuffer | undefined

  if (Buffer.isBuffer(tx) || typeof tx === 'string') {

    const encodedTxRaw        = decodeCbor(tx) as CborValue
    const encodedTx           = encodedTxRaw as EncodedTransaction

    unsupportedFieldErrors.push(...getEncodedTxShapeErrors(encodedTxRaw))

    if (hasEncodedTxBodyField(encodedTx[0] as EncodedTransactionBody, SUB_TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS)) {

      unsupportedFieldErrors.push(
        err(
          ValidationErrorReason.UNSUPPORTED_TX_REQUIRED_TOP_LEVEL_GUARDS,
          'transaction_body.required_top_level_guards'
        )
      )
    }

    _tx                       = decodeTransaction(encodedTx) as Transaction | undefined
    _txCbor                   = tx

  } else {

    _tx                       = tx
    _txCbor                   = getTrackedBytes(_tx)
      ?? encodeCborBuffer(encodeTransaction(_tx as Transaction))
  }

  if (_tx === undefined)        { throw new Error('Invalid transaction CBOR') }

  return [
    ...unsupportedFieldErrors,
    ...validateTxCommon(_txCbor, _tx.body, context, _tx)
  ]
}

export const validateTxSetTagConsistency = (
  tx:                         Transaction | TransactionBuffer | Buffer | CborHex
): boolean | undefined => {

  const context               = resolveContext({
    mode:                     VALIDATION_MODE.SET_TAG_CONSISTENCY
  })

  let _txCbor:                Buffer | CborHex
  let _tx:                    Transaction | TransactionBuffer | undefined

  if (Buffer.isBuffer(tx) || typeof tx === 'string') {

    const encodedTx           = decodeCbor(tx) as EncodedTransaction
    _tx                       = decodeTransaction(encodedTx) as Transaction | undefined
    _txCbor                   = tx

  } else {

    _tx                       = tx
    _txCbor                   = getTrackedBytes(_tx)
      ?? encodeCborBuffer(encodeTransaction(_tx))
  }

  if (_tx === undefined)      { throw new Error('Invalid transaction CBOR') }

  const consistencyErrors     = validateTxCommon(_txCbor, _tx.body, context, _tx)

  if (consistencyErrors.length > 0) { return false }

  return hasAnyTag258InTx(_tx) ? true : undefined
}

export const getHardwareWalletValidateOptions = (): ValidateOptions => DEFAULT_HARDWARE_WALLET_CONTEXT

export * from './era'
export * from './scriptIntegrity'
export * from './plutus'
