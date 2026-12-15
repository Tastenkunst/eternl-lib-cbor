import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  type AccountBalanceInterval,
  type CommitteeTermCredentials,
  type GovActionIdHash,
  type RewardAccount,
  type TransactionBody,
  type TransactionMetadataMap,
  type Voter,
  type VotingProcedure,
  createAccountRegistrationDepositCertificate,
  createAnchor,
  createCredential,
  createEnterpriseAddress,
  createGenesisKeyDelegationCertificate,
  createInfoAction,
  createInlineDatum,
  createMetadatumText,
  createPlutusInteger,
  createPoolParams,
  createPoolRegistrationCertificate,
  createProposalProcedure,
  createRedeemer,
  createScriptPubkey,
  createScriptRef,
  createShelleyAuxiliaryData,
  createStakeDeregistrationCertificate,
  createStakeRegistrationCertificate,
  createSubTransaction,
  createSubTransactionBody,
  createTransaction,
  createTransactionBody,
  createTransactionInput,
  createTransactionOutput,
  createTransactionWitnessSet,
  createUpdateCommitteeAction,
  createValue,
  createVKeyWitness,
  createVoter,
  createVotingProcedure,
  createWithdrawal,
  decodeTransactionCbor,
}                             from '../decode'
import {
  decodeTransactionCbor       as decodeTransactionCborBuffer,
}                             from '../decode-buffer'
import {
  ADDRESS_TYPE,
  CBOR_TAG,
  CREDENTIAL_TYPE,
  encodeAuxiliaryData,
  encodeTransaction,
  encodeTransactionBody,
  ERA,
  REDEEMER_TAG,
  TRANSACTION_BODY_MAP_KEY,
  VOTE_TYPE,
  VOTER_TYPE,
}                             from '../encode'
import {
  type CborArray,
  type CborMap,
  type CborValue,
  CborHexString,
  CborString,
  cn,
  createCborArray,
  createCborMap,
  encodeAuxDataHash,
  encodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import {
  getHardwareWalletValidateOptions,
  validateAuxiliaryDataHash,
  validateScriptIntegrityHash,
  validateTransactionCertificateTypes,
  validateTx,
  validateTxBody,
  validateTxProtocolLimits,
  validateTxSetTagConsistency,
}                             from './index'
import {
  type ValidationError,
  IValidationFeature,
  VALIDATION_MODE,
  ValidationErrorReason,
}                             from './types'

const HASH28_A               = '11'.repeat(28)
const HASH28_B               = '22'.repeat(28)
const HASH28_C               = '33'.repeat(28)
const HASH28_D               = '44'.repeat(28)
const HASH28_E               = '55'.repeat(28)
const HASH32_A               = 'aa'.repeat(32)
const HASH32_B               = 'bb'.repeat(32)
const HASH32_C               = 'cc'.repeat(32)
const TX_ID_A                = 'dd'.repeat(32)
const TX_ID_B                = 'ee'.repeat(32)
const REWARD_ACCOUNT_A       = '01'.repeat(29)
const REWARD_ACCOUNT_B       = '02'.repeat(29)
const createTestAddress      = () => createEnterpriseAddress(
  ADDRESS_TYPE.ENTERPRISE_KEY,
  1,
  createCredential(CREDENTIAL_TYPE.KEY, HASH28_A)
)

const createBaseBody         = (): TransactionBody => {

  const input                = createTransactionInput(TX_ID_A, cn(0))
  const output               = createTransactionOutput(
    createTestAddress(),
    createValue(cn(1500000))
  )

  return createTransactionBody([input], [output], cn(170000))
}

const toBodyCbor             = (
  body:                       TransactionBody
): Buffer => {

  return Buffer.from(encodeCbor(encodeTransactionBody(body)), 'hex')
}

const toTxCbor               = (
  body:                       TransactionBody,
  witnessSet                 = createTransactionWitnessSet()
): Buffer => {

  const tx                   = createTransaction(
    body,
    witnessSet,
    null
  )

  return Buffer.from(encodeCbor(encodeTransaction(tx)), 'hex')
}

const hasReason              = (
  errors:                     ValidationError[],
  reason:                     ValidationErrorReason
): boolean => {

  return errors.some((error) => error.reason === reason)
}

const hasReasonAtPosition    = (
  errors:                     ValidationError[],
  reason:                     ValidationErrorReason,
  positionPrefix:             string
): boolean => {

  return errors.some(
    (error) =>
      error.reason === reason
      && error.position.startsWith(positionPrefix)
  )
}

const toCborArray            = <T>(
  items:                      T[]
): CborArray<T> => {

  const arr                  = createCborArray<T>()

  for (const item of items)  { arr.push(item) }

  return arr
}

describe('validate', () => {

  it('validates auxiliary data hash consistency', () => {

    const body               = createBaseBody()
    const metadata: TransactionMetadataMap = createCborMap()

    metadata.push([ cn(1), createMetadatumText(new CborString('message', false)) ])

    const auxiliaryData      = createShelleyAuxiliaryData(metadata)
    const tx                 = createTransaction(body, createTransactionWitnessSet(), auxiliaryData)

    expect(validateAuxiliaryDataHash(tx)).toEqual({
      missingHash:           encodeAuxDataHash(encodeCborBuffer(encodeAuxiliaryData(auxiliaryData)!))
    })

    body.auxiliaryDataHash   = HASH32_A

    expect(validateAuxiliaryDataHash(tx)).toEqual({
      providedHash:          HASH32_A,
      computedHash:          encodeAuxDataHash(encodeCborBuffer(encodeAuxiliaryData(auxiliaryData)!))
    })

    body.auxiliaryDataHash   = encodeAuxDataHash(encodeCborBuffer(encodeAuxiliaryData(auxiliaryData)!))

    expect(validateAuxiliaryDataHash(tx)).toEqual({})

    tx.auxiliaryData         = null

    expect(validateAuxiliaryDataHash(tx)).toEqual({
      orphanHash:            body.auxiliaryDataHash
    })
  })

  it('validates raw certificate types before decoding typed certificates', () => {

    const body               = createCborMap<CborValue, CborValue>()
    const certificates       = createCborArray<CborValue>()

    body.push([ TRANSACTION_BODY_MAP_KEY.INPUTS, createCborArray<CborValue>() ])
    body.push([ TRANSACTION_BODY_MAP_KEY.OUTPUTS, createCborArray<CborValue>() ])
    body.push([ TRANSACTION_BODY_MAP_KEY.FEE, cn(0) ])
    body.push([ TRANSACTION_BODY_MAP_KEY.CERTIFICATES, certificates ])
    certificates.push([ cn(99) ])

    const txCbor             = encodeCbor([ body, createCborMap<CborValue, CborValue>(), true, null ])

    expect(validateTransactionCertificateTypes(txCbor)).toEqual({
      unknownCertificateTypes: [{
        index:                0,
        type:                 '99'
      }]
    })
  })

  it('validates script integrity hash consistency', () => {

    const body               = createBaseBody()
    const witnessSet         = createTransactionWitnessSet()
    const tx                 = createTransaction(body, witnessSet, null)

    body.scriptDataHash      = HASH32_A

    expect(validateScriptIntegrityHash(tx, { languages: [] })).toEqual({
      providedHash:          HASH32_A,
      computedHash:          null,
      missingCostModels:     [],
      unsupportedCostModels: []
    })

    witnessSet.plutusData    = toCborArray([ createPlutusInteger(cn(42)) ])

    const result             = validateScriptIntegrityHash(tx, { languages: [] })

    expect(result.providedHash).toBe(HASH32_A)
    expect(result.computedHash).toMatch(/^[0-9a-f]{64}$/)
    expect(result.computedHash).not.toBe(HASH32_A)
    expect(result.missingCostModels).toEqual([])
  })

  it('uses Plutus data set bytes for decoded script integrity hashes', () => {

    const body               = createBaseBody()
    const witnessSet         = createTransactionWitnessSet()
    const tx                 = createTransaction(body, witnessSet, null)

    body.scriptDataHash      = HASH32_A
    witnessSet.plutusData    = toCborArray([
      createPlutusInteger(cn(42)),
      createPlutusInteger(cn(43))
    ])

    const txCbor             = encodeCbor(encodeTransaction(tx))
    const decodedTx          = decodeTransactionCbor(txCbor)!
    const options            = {
      languages:             [ 'PlutusV2' as const ],
      costModels:            { PlutusV2: [ 1, 2, 3 ] }
    }

    expect(validateScriptIntegrityHash(decodedTx, options).computedHash)
      .toBe(validateScriptIntegrityHash(tx, options).computedHash)
  })

  it('can compute script integrity hashes with forced redeemer encoding', () => {

    const body               = createBaseBody()
    const witnessSet         = createTransactionWitnessSet()
    const tx                 = createTransaction(body, witnessSet, null)

    body.scriptDataHash      = HASH32_A
    witnessSet.redeemers     = toCborArray([
      createRedeemer(
        REDEEMER_TAG.SPEND,
        cn(0),
        createPlutusInteger(cn(42)),
        [ cn(1), cn(2) ]
      )
    ])

    const arrayHash          = validateScriptIntegrityHash(tx, {
      languages:             [],
      redeemerEncoding:      'array'
    }).computedHash
    const mapHash            = validateScriptIntegrityHash(tx, {
      languages:             [],
      redeemerEncoding:      'map'
    }).computedHash
    const decodedTx          = decodeTransactionCbor(encodeCbor(encodeTransaction(
      tx,
      { targetEra:           ERA.CONWAY }
    )))!

    expect(arrayHash).toMatch(/^[0-9a-f]{64}$/)
    expect(mapHash).toMatch(/^[0-9a-f]{64}$/)
    expect(arrayHash).not.toBe(mapHash)
    expect(validateScriptIntegrityHash(decodedTx, {
      languages:             [],
      redeemerEncoding:      'array'
    }).computedHash).toBe(arrayHash)
    expect(validateScriptIntegrityHash(decodedTx, {
      languages:             [],
      redeemerEncoding:      'map'
    }).computedHash).toBe(mapHash)
  })

  it('can compute script integrity hashes with forced datum set encoding', () => {

    const createDatumTx      = (
      useTag258:              boolean
    ) => {

      const body             = createBaseBody()
      const witnessSet       = createTransactionWitnessSet()
      const plutusData       = toCborArray([
        createPlutusInteger(cn(42))
      ])

      body.scriptDataHash    = HASH32_A

      if (useTag258) {

        plutusData.tag       = CBOR_TAG.TAG_258
      }

      witnessSet.plutusData  = plutusData

      return createTransaction(body, witnessSet, null)
    }

    const tx                 = createDatumTx(false)
    const taggedTx           = createDatumTx(true)

    const arrayHash          = validateScriptIntegrityHash(tx, {
      languages:             [],
      redeemerEncoding:      'array',
      datumSetEncoding:      'array'
    }).computedHash
    const tag258Hash         = validateScriptIntegrityHash(tx, {
      languages:             [],
      redeemerEncoding:      'array',
      datumSetEncoding:      'tag258'
    }).computedHash

    expect(arrayHash).toMatch(/^[0-9a-f]{64}$/)
    expect(tag258Hash).toMatch(/^[0-9a-f]{64}$/)
    expect(arrayHash).not.toBe(tag258Hash)
    expect(validateScriptIntegrityHash(taggedTx, {
      languages:             [],
      redeemerEncoding:      'array',
      datumSetEncoding:      'tag258'
    }).computedHash).toBe(tag258Hash)
  })

  it('validates protocol size limits', () => {

    const body               = createBaseBody()

    body.fee                 = cn(0)
    body.referenceInputs     = [
      createTransactionInput(TX_ID_A, cn(0))
    ]
    body.collateralInputs    = [
      createTransactionInput(TX_ID_A, cn(1)),
      createTransactionInput(TX_ID_A, cn(2))
    ]

    const tx                 = createTransaction(body, createTransactionWitnessSet(), null)
    const txCbor             = encodeCbor(encodeTransaction(tx))
    const result             = validateTxProtocolLimits(tx, txCbor, {
      maxTxSize:             1,
      maxValueSize:          1,
      maxCollateralInputs:   1,
      txFeeFixed:            100,
      txFeePerByte:          1,
      utxoCostPerSize:       10000,
      requiresCollateral:    true
    })

    expect(result.txSize).toEqual({
      actual:                Buffer.byteLength(txCbor, 'hex'),
      max:                   1
    })
    expect(result.outputValueSizes).toEqual([{
      index:                 0,
      actual:                5,
      max:                   1
    }])
    expect(result.collateralInputCount).toEqual({
      actual:                2,
      max:                   1
    })
    expect(result.minimumFee).toEqual({
      provided:              '0',
      minimum:               `${100 + Buffer.byteLength(txCbor, 'hex')}`
    })
    expect(result.insufficientlyFundedOutputs).toEqual([{
      index:                 0,
      lovelace:              '1500000',
      minimumRequiredValue:  '1970000'
    }])
    expect(result.missingCollateral).toBeUndefined()
    expect(result.duplicateInputReference).toEqual({
      transactionId:         TX_ID_A,
      index:                 0
    })
  })

  it('returns [] for valid tx body', () => {

    const body               = createBaseBody()
    const errors             = validateTxBody(toBodyCbor(body))

    expect(errors).toEqual([])
  })

  it('accepts multiple governance votes in voting_procedures', () => {

    const body               = createBaseBody()
    const drepVotes          = createCborMap<GovActionIdHash, VotingProcedure>()
    const poolVotes          = createCborMap<GovActionIdHash, VotingProcedure>()

    drepVotes.push([`${TX_ID_A}00`, createVotingProcedure(VOTE_TYPE.YES)])
    drepVotes.push([`${TX_ID_B}01`, createVotingProcedure(VOTE_TYPE.NO)])
    poolVotes.push([`${TX_ID_A}02`, createVotingProcedure(VOTE_TYPE.ABSTAIN)])

    const votingProcedures   = createCborMap<Voter, CborMap<GovActionIdHash, VotingProcedure>>()

    votingProcedures.push([
      createVoter(VOTER_TYPE.DREP_KEY_HASH, HASH28_A),
      drepVotes
    ])
    votingProcedures.push([
      createVoter(VOTER_TYPE.STAKING_POOL_KEY_HASH, HASH28_B),
      poolVotes
    ])
    body.votingProcedures    = votingProcedures

    const errors             = validateTxBody(toBodyCbor(body), {
      mode:                  VALIDATION_MODE.LEDGER
    })

    expect(errors).toEqual([])
  })

  it('rejects transaction bodies encoded as arrays of key-value pairs', () => {

    const body               = createBaseBody()
    const encodedBody        = encodeTransactionBody(body) as CborArray

    delete encodedBody.isMap

    const errors             = validateTxBody(Buffer.from(encodeCbor(encodedBody), 'hex'))

    expect(
      hasReason(errors, ValidationErrorReason.TRANSACTION_BODY_MUST_BE_CBOR_MAP)
    ).toBe(true)
  })

  it('rejects transaction witness sets encoded as arrays of key-value pairs', () => {

    const body               = createBaseBody()
    const witnessSet         = createTransactionWitnessSet()

    witnessSet.vKeyWitness   = toCborArray([
      createVKeyWitness(HASH32_A, HASH32_B)
    ])

    const tx                 = createTransaction(body, witnessSet, null)
    const encodedTx          = encodeTransaction(tx)

    delete (encodedTx[1] as CborArray).isMap

    const errors             = validateTx(Buffer.from(encodeCbor(encodedTx), 'hex'))

    expect(
      hasReason(errors, ValidationErrorReason.TRANSACTION_WITNESS_SET_MUST_BE_CBOR_MAP)
    ).toBe(true)
  })

  it('validateTxSetTagConsistency returns undefined when no set has tag 258', () => {

    const body               = createBaseBody()

    expect(validateTxSetTagConsistency(toTxCbor(body))).toBe(undefined)
  })

  it('validateTxSetTagConsistency returns true when set tag 258 is present and consistent', () => {

    const body               = createBaseBody()
    const taggedInputs       = toCborArray([
      createTransactionInput(TX_ID_A, cn(0))
    ])

    taggedInputs.tag         = CBOR_TAG.TAG_258
    body.inputs              = taggedInputs

    expect(validateTxSetTagConsistency(toTxCbor(body))).toBe(true)
  })

  it('validateTxSetTagConsistency returns false when set tag 258 usage is inconsistent', () => {

    const body               = createBaseBody()
    const taggedInputs       = toCborArray([
      createTransactionInput(TX_ID_A, cn(0))
    ])

    taggedInputs.tag         = CBOR_TAG.TAG_258
    body.inputs              = taggedInputs
    body.referenceInputs     = [createTransactionInput(TX_ID_B, cn(0))]

    expect(validateTxSetTagConsistency(toTxCbor(body))).toBe(false)
  })

  it('validateTxSetTagConsistency returns true when tx body and witness set tags are consistent', () => {

    const body               = createBaseBody()
    const taggedInputs       = toCborArray([
      createTransactionInput(TX_ID_A, cn(0))
    ])
    const witnessSet         = createTransactionWitnessSet()
    const taggedPlutusV1Set  = toCborArray([HASH32_A])

    taggedInputs.tag         = CBOR_TAG.TAG_258
    taggedPlutusV1Set.tag    = CBOR_TAG.TAG_258
    body.inputs              = taggedInputs
    witnessSet.plutusV1Script = taggedPlutusV1Set

    expect(validateTxSetTagConsistency(toTxCbor(body, witnessSet))).toBe(true)
  })

  it('validateTxSetTagConsistency returns false when witness set tag 258 usage is inconsistent', () => {

    const body               = createBaseBody()
    const witnessSet         = createTransactionWitnessSet()
    const taggedPlutusV1Set  = toCborArray([HASH32_A])
    const untaggedPlutusV2Set = toCborArray([HASH32_B])

    taggedPlutusV1Set.tag    = CBOR_TAG.TAG_258
    witnessSet.plutusV1Script = taggedPlutusV1Set
    witnessSet.plutusV2Script = untaggedPlutusV2Set

    expect(validateTxSetTagConsistency(toTxCbor(body, witnessSet))).toBe(false)
  })

  it('validateTxSetTagConsistency returns false when tx body and witness set tags are mixed', () => {

    const body               = createBaseBody()
    const taggedInputs       = toCborArray([
      createTransactionInput(TX_ID_A, cn(0))
    ])
    const witnessSet         = createTransactionWitnessSet()
    const untaggedPlutusV1Set = toCborArray([HASH32_A])

    taggedInputs.tag         = CBOR_TAG.TAG_258
    body.inputs              = taggedInputs
    witnessSet.plutusV1Script = untaggedPlutusV1Set

    expect(validateTxSetTagConsistency(toTxCbor(body, witnessSet))).toBe(false)
  })

  it('reports CBOR_IS_NOT_CANONICAL for non-canonical tx body in hardware wallet context', () => {

    const body               = createBaseBody()

    body.fee                 = cn(1, 24)

    const errors             = validateTxBody(
      toBodyCbor(body),
      getHardwareWalletValidateOptions()
    )

    expect(hasReason(errors, ValidationErrorReason.CBOR_IS_NOT_CANONICAL)).toBe(true)
  })

  it('skips canonical checks in ledger mode but keeps body checks', () => {

    const body               = createBaseBody()

    body.fee                 = cn(1, 24)
    body.certificates        = createCborArray()

    const errors             = validateTxBody(toBodyCbor(body), {
      mode:                  VALIDATION_MODE.LEDGER
    })

    expect(
      hasReason(errors, ValidationErrorReason.CBOR_IS_NOT_CANONICAL)
    ).toBe(false)
    expect(
      hasReason(
        errors,
        ValidationErrorReason.OPTIONAL_EMPTY_LISTS_AND_MAPS_MUST_NOT_BE_INCLUDED
      )
    ).toBe(true)
  })

  it('reports OPTIONAL_EMPTY_LISTS_AND_MAPS... for optional empty collections', () => {

    const body               = createBaseBody()

    body.certificates        = createCborArray()

    const errors             = validateTxBody(toBodyCbor(body))

    expect(
      hasReason(
        errors,
        ValidationErrorReason.OPTIONAL_EMPTY_LISTS_AND_MAPS_MUST_NOT_BE_INCLUDED
      )
    ).toBe(true)
  })

  it('reports OUTPUT_AMOUNT_WITHOUT_TOKENS... for tuple value without tokens', () => {

    const body               = createBaseBody()

    body.outputs[0]!.amount  = createValue(cn(1), createCborMap())

    const errors             = validateTxBody(toBodyCbor(body))

    expect(
      hasReason(
        errors,
        ValidationErrorReason.OUTPUT_AMOUNT_WITHOUT_TOKENS_MUST_NOT_BE_A_TUPLE
      )
    ).toBe(true)
  })

  it('reports empty inline datum and empty reference script errors', () => {

    const body               = createBaseBody()

    body.outputs[0]          = createTransactionOutput(
      createTestAddress(),
      createValue(cn(1)),
      createInlineDatum(''),
      createScriptRef(''),
      { isMap: true }
    )

    const errors             = validateTxBody(toBodyCbor(body))

    expect(
      hasReason(
        errors,
        ValidationErrorReason.INLINE_DATUM_MUST_NOT_BE_EMPTY_IF_DEFINED
      )
    ).toBe(true)
    expect(
      hasReason(
        errors,
        ValidationErrorReason.REFERENCE_SCRIPT_MUST_NOT_BE_EMPTY_IF_DEFINED
      )
    ).toBe(true)
  })

  it('reports unsupported certificate in cip21 mode', () => {

    const body               = createBaseBody()

    body.certificates        = toCborArray([
      createGenesisKeyDelegationCertificate(
        HASH28_A,
        HASH28_B,
        HASH32_A
      )
    ])

    const errors             = validateTxBody(toBodyCbor(body), {
      mode:                  VALIDATION_MODE.CIP21
    })

    expect(
      hasReason(
        errors,
        ValidationErrorReason.UNSUPPORTED_CERTIFICATE_GENESIS_KEY_DELEGATION
      )
    ).toBe(true)
  })

  it('supports overriding mode presets with explicit validation features', () => {

    const body               = createBaseBody()

    body.fee                 = cn(1, 24)
    body.certificates        = toCborArray([
      createGenesisKeyDelegationCertificate(
        HASH28_A,
        HASH28_B,
        HASH32_A
      )
    ])

    const errors             = validateTxBody(toBodyCbor(body), {
      mode:                  VALIDATION_MODE.CIP21,
      features:              IValidationFeature.CIP21_RESTRICTIONS
    })

    expect(
      hasReason(errors, ValidationErrorReason.CBOR_IS_NOT_CANONICAL)
    ).toBe(false)
    expect(
      hasReason(
        errors,
        ValidationErrorReason.UNSUPPORTED_CERTIFICATE_GENESIS_KEY_DELEGATION
      )
    ).toBe(true)
  })

  it.each(['accountBalanceIntervals', 'startingAccountBalanceIntervals'] as const)(
    'validates exact and ranged coins in %s',
    (field) => {

      const body              = createBaseBody()
      const balances          = createCborMap<RewardAccount, AccountBalanceInterval>()

      balances.push([new CborHexString('e0' + HASH28_A), cn('18446744073709551615')])
      body[field]             = balances

      expect(validateTxBody(toBodyCbor(body), { mode: VALIDATION_MODE.LEDGER })).toEqual([])

      balances[0]![1]         = [null, cn(0)]

      expect(validateTxBody(toBodyCbor(body), { mode: VALIDATION_MODE.LEDGER })).toEqual([])

      balances[0]![1]         = cn(-1)

      expect(
        validateTxBody(toBodyCbor(body), { mode: VALIDATION_MODE.LEDGER }).some(
          (error) => error.reason === ValidationErrorReason.UNSIGNED_INTEGER_NOT_UINT64,
        ),
      ).toBe(true)
    },
  )

  it('reports required_top_level_guards on the top-level transaction body', () => {

    const body               = createBaseBody()
    const encodedBody        = encodeTransactionBody(body)

    encodedBody.push([ cn(24), createCborMap() as never ] as never)

    const errors             = validateTxBody(Buffer.from(encodeCbor(encodedBody), 'hex'))

    expect(
      hasReason(
        errors,
        ValidationErrorReason.UNSUPPORTED_TX_REQUIRED_TOP_LEVEL_GUARDS
      )
    ).toBe(true)
  })

  it('rejects removed stake registration certificates in dijkstra transactions', () => {

    const body               = createBaseBody()
    const credential         = createCredential(CREDENTIAL_TYPE.KEY, HASH28_A)

    body.certificates        = toCborArray([
      createStakeRegistrationCertificate(credential),
      createStakeDeregistrationCertificate(credential)
    ])
    body.directDeposits      = toCborArray([
      createWithdrawal(REWARD_ACCOUNT_A, cn(1))
    ])

    const errors             = validateTxBody(toBodyCbor(body))

    expect(
      hasReason(
        errors,
        ValidationErrorReason.UNSUPPORTED_CERTIFICATE_STAKE_REGISTRATION_IN_DIJKSTRA
      )
    ).toBe(true)
    expect(
      hasReason(
        errors,
        ValidationErrorReason.UNSUPPORTED_CERTIFICATE_STAKE_DEREGISTRATION_IN_DIJKSTRA
      )
    ).toBe(true)
  })

  it('checks removed certificates against the target era even without Dijkstra-only fields', () => {

    const body                = createBaseBody()
    const credential          = createCredential(CREDENTIAL_TYPE.KEY, HASH28_A)

    body.certificates         = [
      createStakeRegistrationCertificate(credential),
      createStakeDeregistrationCertificate(credential),
    ]

    const cbor                = encodeCborBuffer(encodeTransaction(createTransaction(body, {}, null)))

    for (const tx of [cbor, decodeTransactionCbor(cbor)!, decodeTransactionCborBuffer(cbor)!]) {

      const errors            = validateTx(tx, { targetEra: ERA.DIJKSTRA })

      expect(
        hasReason(errors, ValidationErrorReason.UNSUPPORTED_CERTIFICATE_STAKE_REGISTRATION_IN_DIJKSTRA),
      ).toBe(true)
      expect(
        hasReason(errors, ValidationErrorReason.UNSUPPORTED_CERTIFICATE_STAKE_DEREGISTRATION_IN_DIJKSTRA),
      ).toBe(true)
      expect(validateTx(tx, { targetEra: ERA.CONWAY })).toEqual([])
    }

    expect(validateTxBody(body, { targetEra: ERA.DIJKSTRA })).toHaveLength(2)
    expect(validateTxBody(toBodyCbor(body), { targetEra: ERA.DIJKSTRA })).toHaveLength(2)
    expect(validateTxBody(body, { targetEra: ERA.CONWAY })).toEqual([])
  })

  it('splits proposal_procedures behavior by mode', () => {

    const body               = createBaseBody()

    body.proposalProcedures  = toCborArray([
      createProposalProcedure(
        cn(5),
        REWARD_ACCOUNT_A,
        createInfoAction(),
        createAnchor('https://example.com', HASH32_A)
      )
    ])

    const extendedErrors     = validateTxBody(toBodyCbor(body), {
      mode:                  VALIDATION_MODE.EXTENDED
    })
    const cip21Errors        = validateTxBody(toBodyCbor(body), {
      mode:                  VALIDATION_MODE.CIP21
    })

    expect(
      hasReason(
        extendedErrors,
        ValidationErrorReason.UNSUPPORTED_TX_PROPOSAL_PROCEDURES
      )
    ).toBe(false)
    expect(
      hasReason(
        cip21Errors,
        ValidationErrorReason.UNSUPPORTED_TX_PROPOSAL_PROCEDURES
      )
    ).toBe(true)
  })

  it('reports pool registration exclusivity errors', () => {

    const body               = createBaseBody()
    const poolOwners         = toCborArray([HASH28_D])

    body.certificates        = toCborArray([
      createPoolRegistrationCertificate(
        createPoolParams(
          HASH28_E,
          HASH32_C,
          cn(1000),
          cn(500),
          [cn(1), cn(2)],
          REWARD_ACCOUNT_B,
          poolOwners,
          []
        )
      )
    ])
    body.withdrawals         = toCborArray([
      createWithdrawal(REWARD_ACCOUNT_A, cn(1))
    ])

    const errors             = validateTxBody(toBodyCbor(body))

    expect(
      hasReason(
        errors,
        ValidationErrorReason.POOL_REGISTRATION_CERTIFICATE_WITH_WITHDRAWALS
      )
    ).toBe(true)
  })

  it('reports inconsistent set tag usage', () => {

    const body               = createBaseBody()
    const taggedInputs       = toCborArray([
      createTransactionInput(TX_ID_A, cn(0))
    ])

    taggedInputs.tag         = CBOR_TAG.TAG_258

    body.inputs              = taggedInputs
    body.referenceInputs     = [createTransactionInput(TX_ID_B, cn(0))]

    const errors             = validateTxBody(toBodyCbor(body))

    expect(
      hasReason(errors, ValidationErrorReason.TX_INCONSISTENT_SET_TAGS)
    ).toBe(true)
  })

  it('reports duplicate required_signers in validateTx', () => {

    const body               = createBaseBody()
    const signer             = createCredential(CREDENTIAL_TYPE.KEY, HASH28_B)

    body.guards              = toCborArray([signer, signer])

    const errors             = validateTx(toTxCbor(body))

    expect(
      hasReasonAtPosition(
        errors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction_body.required_signers'
      )
    ).toBe(true)
  })

  it('reports duplicate inputs and reference_inputs', () => {

    const body               = createBaseBody()
    const duplicateInput     = createTransactionInput(TX_ID_A, cn(0))
    const duplicateReference = createTransactionInput(TX_ID_B, cn(2))

    body.inputs              = toCborArray([duplicateInput, duplicateInput])
    body.referenceInputs     = toCborArray([duplicateReference, duplicateReference])

    const errors             = validateTxBody(toBodyCbor(body))

    expect(
      hasReasonAtPosition(
        errors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction_body.inputs'
      )
    ).toBe(true)
    expect(
      hasReasonAtPosition(
        errors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction_body.reference_inputs'
      )
    ).toBe(true)
  })

  it('reports duplicate certificates and proposal_procedures', () => {

    const body               = createBaseBody()
    const credential         = createCredential(CREDENTIAL_TYPE.KEY, HASH28_C)
    const certificate        = createAccountRegistrationDepositCertificate(credential, cn(42))
    const proposalProcedure  = createProposalProcedure(
      cn(5),
      REWARD_ACCOUNT_A,
      createInfoAction(),
      createAnchor('https://example.com/proposal', HASH32_A)
    )

    body.certificates        = toCborArray([certificate, certificate])
    body.proposalProcedures  = toCborArray([proposalProcedure, proposalProcedure])

    const errors             = validateTxBody(toBodyCbor(body), {
      mode:                  VALIDATION_MODE.LEDGER
    })

    expect(
      hasReasonAtPosition(
        errors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction_body.certificates'
      )
    ).toBe(true)
    expect(
      hasReasonAtPosition(
        errors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction_body.proposal_procedures'
      )
    ).toBe(true)
  })

  it('reports duplicate nested set entries for pool_owners and members_to_remove', () => {

    const poolOwnersBody     = createBaseBody()
    const poolOwners         = toCborArray([HASH28_D, HASH28_D])

    poolOwnersBody.certificates = toCborArray([
      createPoolRegistrationCertificate(
        createPoolParams(
          HASH28_E,
          HASH32_C,
          cn(1000),
          cn(500),
          [cn(1), cn(2)],
          REWARD_ACCOUNT_B,
          poolOwners,
          []
        )
      )
    ])

    const poolOwnerErrors    = validateTxBody(toBodyCbor(poolOwnersBody))

    expect(
      hasReasonAtPosition(
        poolOwnerErrors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction_body.certificates[0].pool_params.pool_owners'
      )
    ).toBe(true)

    const committeeBody      = createBaseBody()
    const memberCredential   = createCredential(CREDENTIAL_TYPE.KEY, HASH28_B)
    const membersToRemove    = toCborArray([memberCredential, memberCredential])
    const membersToAdd: CommitteeTermCredentials = createCborMap()

    membersToAdd.push([createCredential(CREDENTIAL_TYPE.KEY, HASH28_C), cn(10)])

    committeeBody.proposalProcedures = toCborArray([
      createProposalProcedure(
        cn(5),
        REWARD_ACCOUNT_A,
        createUpdateCommitteeAction(
          membersToRemove,
          membersToAdd,
          [cn(1), cn(2)],
          null
        ),
        createAnchor('https://example.com/committee', HASH32_B)
      )
    ])

    const committeeErrors    = validateTxBody(toBodyCbor(committeeBody), {
      mode:                  VALIDATION_MODE.LEDGER
    })

    expect(
      hasReasonAtPosition(
        committeeErrors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction_body.proposal_procedures[0].gov_action.members_to_remove'
      )
    ).toBe(true)
  })

  it('reports duplicate witness-set entries, including sub_transaction witness sets', () => {

    const body               = createBaseBody()
    const witnessSet         = createTransactionWitnessSet()
    const vKeyWitness        = createVKeyWitness(HASH32_A, HASH32_B)
    const plutusDatum        = createPlutusInteger(cn(42))
    const subTxBody          = createSubTransactionBody(
      [createTransactionInput(TX_ID_B, cn(0))],
      [createTransactionOutput(createTestAddress(), createValue(cn(1)))]
    )
    const subWitnessSet      = createTransactionWitnessSet()
    const nativeScript       = createScriptPubkey(HASH28_C)

    witnessSet.vKeyWitness   = toCborArray([vKeyWitness, vKeyWitness])
    witnessSet.plutusData    = toCborArray([plutusDatum, plutusDatum])
    subWitnessSet.nativeScript = toCborArray([nativeScript, nativeScript])

    body.subTransactions     = toCborArray([
      createSubTransaction(subTxBody, subWitnessSet, null)
    ])

    const errors             = validateTx(toTxCbor(body, witnessSet))

    expect(
      hasReasonAtPosition(
        errors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction.witness_set.vkey_witness'
      )
    ).toBe(true)
    expect(
      hasReasonAtPosition(
        errors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction.witness_set.plutus_data'
      )
    ).toBe(true)
    expect(
      hasReasonAtPosition(
        errors,
        ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE,
        'transaction_body.sub_transactions[0].witness_set.native_script'
      )
    ).toBe(true)
  })

  it('rejects transactions whose body is encoded as an array instead of a map', () => {

    const body               = createBaseBody()
    const tx                 = createTransaction(body, createTransactionWitnessSet(), null)
    const encodedTx          = encodeTransaction(tx)

    delete (encodedTx[0] as CborArray).isMap

    const errors             = validateTx(Buffer.from(encodeCbor(encodedTx), 'hex'))

    expect(
      hasReason(errors, ValidationErrorReason.TRANSACTION_BODY_MUST_BE_CBOR_MAP)
    ).toBe(true)
  })

  it('validates sub_transactions recursively in extended mode and rejects them in cip21 mode', () => {

    const body               = createBaseBody()
    const subTxBody          = createSubTransactionBody(
      [createTransactionInput(TX_ID_A, cn(0))],
      [createTransactionOutput(createTestAddress(), createValue(cn(1), createCborMap()))]
    )

    body.subTransactions     = toCborArray([
      createSubTransaction(subTxBody, createTransactionWitnessSet(), null)
    ])

    const extendedErrors     = validateTxBody(toBodyCbor(body), {
      mode:                  VALIDATION_MODE.EXTENDED
    })
    const cip21Errors        = validateTxBody(toBodyCbor(body), {
      mode:                  VALIDATION_MODE.CIP21
    })

    expect(
      hasReason(
        extendedErrors,
        ValidationErrorReason.OUTPUT_AMOUNT_WITHOUT_TOKENS_MUST_NOT_BE_A_TUPLE
      )
    ).toBe(true)
    expect(
      hasReason(
        cip21Errors,
        ValidationErrorReason.UNSUPPORTED_TX_SUB_TRANSACTIONS
      )
    ).toBe(true)
  })

  it('validateTx includes canonical tx checks and tx body checks in hardware wallet context', () => {

    const body               = createBaseBody()

    body.fee                 = cn(1, 24)
    body.certificates        = createCborArray()

    const errors             = validateTx(
      toTxCbor(body),
      getHardwareWalletValidateOptions()
    )

    expect(
      hasReason(errors, ValidationErrorReason.CBOR_IS_NOT_CANONICAL)
    ).toBe(true)
    expect(
      hasReason(
        errors,
        ValidationErrorReason.OPTIONAL_EMPTY_LISTS_AND_MAPS_MUST_NOT_BE_INCLUDED
      )
    ).toBe(true)
  })

  it('validateTx can skip canonical tx checks in ledger mode', () => {

    const body               = createBaseBody()

    body.fee                 = cn(1, 24)
    body.certificates        = createCborArray()

    const errors             = validateTx(toTxCbor(body), {
      mode:                  VALIDATION_MODE.LEDGER
    })

    expect(
      hasReason(errors, ValidationErrorReason.CBOR_IS_NOT_CANONICAL)
    ).toBe(false)
    expect(
      hasReason(
        errors,
        ValidationErrorReason.OPTIONAL_EMPTY_LISTS_AND_MAPS_MUST_NOT_BE_INCLUDED
      )
    ).toBe(true)
  })

  it('validateTx accepts TransactionBuffer from decode-buffer', () => {

    const body               = createBaseBody()
    const txBuffer           = decodeTransactionCborBuffer(toTxCbor(body))

    const errors             = validateTx(txBuffer!, {
      mode:                  VALIDATION_MODE.LEDGER
    })

    expect(errors).toEqual([])
  })

  it('validateTxSetTagConsistency accepts TransactionBuffer from decode-buffer', () => {

    const body               = createBaseBody()
    const taggedInputs       = toCborArray([
      createTransactionInput(TX_ID_A, cn(0))
    ])

    taggedInputs.tag         = CBOR_TAG.TAG_258
    body.inputs              = taggedInputs
    body.referenceInputs     = [createTransactionInput(TX_ID_B, cn(0))]

    const txBuffer           = decodeTransactionCborBuffer(toTxCbor(body))

    expect(validateTxSetTagConsistency(txBuffer!)).toBe(false)
  })

  it('set-tag-consistency mode only reports TX_INCONSISTENT_SET_TAGS', () => {

    const body               = createBaseBody()
    const taggedInputs       = toCborArray([
      createTransactionInput(TX_ID_A, cn(0))
    ])
    const duplicateSigner    = createCredential(CREDENTIAL_TYPE.KEY, HASH28_B)

    body.fee                 = cn(1, 24)
    body.certificates        = createCborArray()
    taggedInputs.tag         = CBOR_TAG.TAG_258
    body.inputs              = taggedInputs
    body.referenceInputs     = [createTransactionInput(TX_ID_B, cn(0))]
    body.guards              = toCborArray([duplicateSigner, duplicateSigner])

    const errors             = validateTx(toTxCbor(body), {
      mode:                  VALIDATION_MODE.SET_TAG_CONSISTENCY
    })

    expect(
      hasReason(errors, ValidationErrorReason.TX_INCONSISTENT_SET_TAGS)
    ).toBe(true)
    expect(
      hasReason(errors, ValidationErrorReason.CBOR_IS_NOT_CANONICAL)
    ).toBe(false)
    expect(
      hasReason(
        errors,
        ValidationErrorReason.OPTIONAL_EMPTY_LISTS_AND_MAPS_MUST_NOT_BE_INCLUDED
      )
    ).toBe(false)
    expect(
      hasReason(errors, ValidationErrorReason.SET_ELEMENTS_MUST_BE_UNIQUE)
    ).toBe(false)
  })

  it('set-tag-consistency mode validates witness set tags', () => {

    const body               = createBaseBody()
    const witnessSet         = createTransactionWitnessSet()
    const taggedPlutusV1Set  = toCborArray([HASH32_A])
    const untaggedPlutusV2Set = toCborArray([HASH32_B])

    body.fee                 = cn(1, 24)
    body.certificates        = createCborArray()
    taggedPlutusV1Set.tag    = CBOR_TAG.TAG_258
    witnessSet.plutusV1Script = taggedPlutusV1Set
    witnessSet.plutusV2Script = untaggedPlutusV2Set

    const errors             = validateTx(toTxCbor(body, witnessSet), {
      mode:                  VALIDATION_MODE.SET_TAG_CONSISTENCY
    })

    expect(
      hasReason(errors, ValidationErrorReason.TX_INCONSISTENT_SET_TAGS)
    ).toBe(true)
    expect(
      hasReason(errors, ValidationErrorReason.CBOR_IS_NOT_CANONICAL)
    ).toBe(false)
    expect(
      hasReason(
        errors,
        ValidationErrorReason.OPTIONAL_EMPTY_LISTS_AND_MAPS_MUST_NOT_BE_INCLUDED
      )
    ).toBe(false)
  })
})
