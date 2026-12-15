import { type CborHex }       from '@eternl/primitives'

import {
  type AddressType,
  type AuxiliaryDataMapKey,
  type CredentialType,
  type DRepType,
  type EncodedAccountBalanceInterval,
  type EncodedAccountBalanceIntervals,
  type EncodedAccountRegistrationDelegationToDRepCert,
  type EncodedAccountRegistrationDelegationToStakePoolAndDRepCert,
  type EncodedAccountRegistrationDelegationToStakePoolCert,
  type EncodedAccountRegistrationDepositCert,
  type EncodedAccountUnregistrationDepositCert,
  type EncodedAddress,
  type EncodedAddrKeyHash,
  type EncodedAnchor,
  type EncodedAssetName,
  type EncodedAssetNameMap,
  type EncodedAttributes,
  type EncodedAuxDataHash,
  type EncodedAuxiliaryArray,
  type EncodedAuxiliaryData,
  type EncodedAuxiliaryDataMap,
  type EncodedBootstrapWitness,
  type EncodedBootstrapWitnessSet,
  type EncodedCertificate,
  type EncodedCertificateSet,
  type EncodedChainCode,
  type EncodedCoin,
  type EncodedCommitteeAuthorizationCert,
  type EncodedCommitteeColdCredential,
  type EncodedCommitteeResignationCert,
  type EncodedConstitution,
  type EncodedCostModels,
  type EncodedCredential,
  type EncodedDatum,
  type EncodedDelegationToDRepCert,
  type EncodedDelegationToStakePoolAndDRepCert,
  type EncodedDelegationToStakePoolCert,
  type EncodedDeltaCoin,
  type EncodedDirectDeposits,
  type EncodedDrep,
  type EncodedDrepRegistrationCert,
  type EncodedDrepUnregistrationCert,
  type EncodedDrepUpdateCert,
  type EncodedDrepVotingThresholds,
  type EncodedExUnitPrices,
  type EncodedExUnits,
  type EncodedGenesisHash,
  type EncodedGenesisKeyDelegationCert,
  type EncodedGovAction,
  type EncodedGovActionId,
  type EncodedGuards,
  type EncodedInt64,
  type EncodedInvalidBefore,
  type EncodedInvalidHereafter,
  type EncodedLegacyPoolRegistrationCert,
  type EncodedMembersToAdd,
  type EncodedMembersToRemoveSet,
  type EncodedMetadata,
  type EncodedMetadatum,
  type EncodedMint,
  type EncodedMIR,
  type EncodedMIRCert,
  type EncodedMIRWithdrawalMap,
  type EncodedMultiasset,
  type EncodedNativeScript,
  type EncodedNativeScriptSet,
  type EncodedNetworkId,
  type EncodedNonce,
  type EncodedNonnegativeIntervalTag,
  type EncodedPlutusData,
  type EncodedPlutusDataSet,
  type EncodedPlutusV1Script,
  type EncodedPlutusV1ScriptSet,
  type EncodedPlutusV2Script,
  type EncodedPlutusV2ScriptSet,
  type EncodedPlutusV3Script,
  type EncodedPlutusV3ScriptSet,
  type EncodedPlutusV4Script,
  type EncodedPlutusV4ScriptSet,
  type EncodedPolicyHash,
  type EncodedPolicyId,
  type EncodedPoolKeyHash,
  type EncodedPoolMetadata,
  type EncodedPoolRetirementCert,
  type EncodedPoolVotingThresholds,
  type EncodedPort,
  type EncodedPositiveCoin,
  type EncodedPositiveIntervalTag,
  type EncodedPositiveWord32,
  type EncodedProposalProcedure,
  type EncodedProposalProcedures,
  type EncodedProposedProtocolParameterUpdates,
  type EncodedProtocolParamUpdate,
  type EncodedProtocolVersion,
  type EncodedQuantity,
  type EncodedRedeemerFlat,
  type EncodedRedeemerKey,
  type EncodedRedeemers,
  type EncodedRedeemerValue,
  type EncodedRelay,
  type EncodedRequiredTopLevelGuards,
  type EncodedRewardAccount,
  type EncodedScriptCborTag,
  type EncodedScriptDataHash,
  type EncodedScriptHash,
  type EncodedScriptNofK,
  type EncodedScriptPubkey,
  type EncodedScriptRequireGuard,
  type EncodedSignature,
  type EncodedStakeCredential,
  type EncodedStakeDeregistrationCert,
  type EncodedStakeRegistrationCert,
  type EncodedSubTransaction,
  type EncodedSubTransactionBody,
  type EncodedSubTransactions,
  type EncodedTransaction,
  type EncodedTransactionBody,
  type EncodedTransactionInput,
  type EncodedTransactionInputSet,
  type EncodedTransactionOutput,
  type EncodedTransactionOutputs,
  type EncodedTransactionWitnessSet,
  type EncodedUnitIntervalTag,
  type EncodedUpdate,
  type EncodedValue,
  type EncodedVKey,
  type EncodedVKeyWitness,
  type EncodedVKeyWitnessSet,
  type EncodedVoter,
  type EncodedVotingProcedure,
  type EncodedVotingProcedures,
  type EncodedWithdrawals,
  type EpochInterval,
  type EpochNo,
  type ExUnits,
  type GovActionType,
  type Int64,
  type MajorProtocolVersion,
  type MinorProtocolVersion,
  type MIRPotType,
  type NetworkId,
  type NonceType,
  type NonnegativeInterval,
  type PositiveInterval,
  type ProtocolParamUpdateMapKey,
  type ProtocolVersion,
  type RedeemerTag,
  type SlotNo,
  type SubTransactionBodyMapKey,
  type TransactionBodyMapKey,
  type UInt,
  type UInt2,
  type UInt4,
  type UnitInterval,
  type VoterType,
  type VoteType,
  type WitnessSetMapKey,
  ADDRESS_TYPE,
  AUXILIARY_DATA_MAP_KEY,
  CBOR_TAG,
  CERTIFICATE_TYPE,
  CREDENTIAL_TYPE,
  DATUM,
  DREP_TYPE,
  GOV_ACTION_TYPE,
  NATIVE_SCRIPT_TYPE,
  NONCE_TYPE,
  OUTPUT_MAP_KEY,
  PROTOCOL_PARAM_UPDATE_MAP_KEY,
  RELAY_TYPE,
  SUB_TRANSACTION_BODY_MAP_KEY,
  TRANSACTION_BODY_MAP_KEY,
  WITNESS_SET_MAP_KEY,
}                             from '../encode'
import { type EncodedScript } from '../encode/types'
import {
  type CborArray,
  type CborBuffer,
  type CborByteString,
  type CborMap,
  type CborNumber,
  type CborRaw,
  type CborTag,
  type CborTextString,
  type CborValue,
  type DecodeOptions,
  CborHexString,
  CborString,
  cn,
  createCborArray,
  decodeCbor,
  isCborArray,
  isCborBuffer,
  isCborByteString,
  isCborMap,
  isCborNumber,
  isCborString,
  isCborTag,
  isCborTextString,
  updateEncodingInfo,
}                             from '../lib'
import { decodeByteChunks }   from '../lib/byte-chunks'
import {
  type GovActionIdEncoding,
  decodeGovActionIdEncoding,
  decodeTuple,
  decodeTypedTuple,
}                             from '../lib/tuple-encoding'
import {
  decodeByronAddressNetwork,
}                             from './byron'
import {
  attachBytes,
  decodeArray,
  decodeMapArray,
  govActionIndexHex,
}                             from './common'
import {
  decodeNativeScriptTree,
}                             from './native-script'
import { decodeNestedData }   from './nested-data'
import {
  decodeSerializedScriptValue,
}                             from './serialized-script'
import {
  type AccountBalanceInterval,
  type AccountBalanceIntervals,
  type AdditionalBytes,
  type Address,
  type AddrKeyHash,
  type Anchor,
  type AssetMap,
  type AssetName,
  type AuxiliaryData,
  type AuxiliaryDataHash,
  type BaseAddress,
  type BootstrapWitness,
  type ByronAddress,
  type ByronBootstrapAddress,
  type ByronScript,
  type ByronTx,
  type ByronTxAux,
  type ByronTxIn,
  type ByronTxOut,
  type ByronTxWitness,
  type Certificate,
  type Certificates,
  type Coin,
  type CostModels,
  type Credential,
  type Datum,
  type DirectDeposits,
  type DRep,
  type EnterpriseAddress,
  type GenesisHash,
  type GovAction,
  type GovActionId,
  type GovActionIdHash,
  type InvalidBefore,
  type InvalidHereafter,
  type MoveInstantaneousReward,
  type MultiAsset,
  type NativeScript,
  type NativeScriptType,
  type PlutusData,
  type PointerAddress,
  type PolicyId,
  type PoolMetadata,
  type ProposalProcedures,
  type ProtocolParamUpdate,
  type Quantity,
  type Redeemer,
  type Relay,
  type RequiredTopLevelGuards,
  type RewardAccount,
  type RewardAddress,
  type ScriptDataHash,
  type ScriptHash,
  type ScriptPubkey,
  type ScriptRef,
  type ScriptRequireGuard,
  type SerializedScript,
  type SubTransaction,
  type SubTransactionBody,
  type TermLimit,
  type Transaction,
  type TransactionBody,
  type TransactionHash,
  type TransactionIndex,
  type TransactionInput,
  type TransactionInputs,
  type TransactionMetadataMap,
  type TransactionMetadataMapKey,
  type TransactionMetadatum,
  type TransactionOutput,
  type TransactionOutputs,
  type TransactionWitnessSet,
  type Update,
  type Value,
  type VKeyWitness,
  type Voter,
  type VotingProcedures,
  type Withdrawal,
  type Withdrawals,
  createAccountRegistrationDelegationToDRepCertificate,
  createAccountRegistrationDelegationToStakePoolAndDRepCertificate,
  createAccountRegistrationDelegationToStakePoolCertificate,
  createAccountRegistrationDepositCertificate,
  createAccountUnregistrationDepositCertificate,
  createAlonzoAuxiliaryData,
  createAnchor,
  createBaseAddress,
  createBootstrapWitness,
  createByronAddress,
  createByronBootstrapAddress,
  createByronBootstrapAddressPayload,
  createByronScript,
  createByronTx,
  createByronTxAux,
  createByronTxInUnknown,
  createByronTxInUtxo,
  createByronTxOut,
  createByronTxWitnessPk,
  createByronTxWitnessRedeem,
  createByronTxWitnessScript,
  createByronTxWitnessUnknown,
  createCommitteeAuthorizationCertificate,
  createCommitteeResignationCertificate,
  createConstitution,
  createCredential,
  createDatumHash,
  createDelegationToDRepCertificate,
  createDelegationToStakePoolAndDRepCertificate,
  createDelegationToStakePoolCertificate,
  createDRepAbstain,
  createDRepKeyHash,
  createDRepNoConfidence,
  createDRepRegistrationCertificate,
  createDRepScriptHash,
  createDRepUnregistrationCertificate,
  createDRepUpdateCertificate,
  createEnterpriseAddress,
  createGenesisKeyDelegationCertificate,
  createGovActionId,
  createHardForkInitiationAction,
  createInfoAction,
  createInlineDatum,
  createInvalidBefore,
  createInvalidHereafter,
  createMetadatumBytes,
  createMetadatumInteger,
  createMetadatumList,
  createMetadatumMap,
  createMetadatumText,
  createMoveInstantaneousRewardsCertificate,
  createMultiHostNameRelay,
  createNewConstitutionAction,
  createNoConfidenceAction,
  createNonce,
  createParameterChangeAction,
  createPlutusBytes,
  createPlutusConstr,
  createPlutusInteger,
  createPlutusList,
  createPlutusMap,
  createPointerAddress,
  createPoolParams,
  createPoolRegistrationCertificate,
  createPoolRetirementCertificate,
  createProposalProcedure,
  createProtocolVersion,
  createRedeemer,
  createRewardAddress,
  createScriptAll,
  createScriptAny,
  createScriptNOfK,
  createScriptPubkey,
  createScriptRef,
  createScriptRequireGuard,
  createShelleyAuxiliaryData,
  createShelleyMaAuxiliaryData,
  createSingleHostAddrRelay,
  createSingleHostNameRelay,
  createStakeDeregistrationCertificate,
  createStakeRegistrationCertificate,
  createSubTransaction,
  createSubTransactionBody,
  createTransaction,
  createTransactionBody,
  createTransactionInput,
  createTransactionOutput,
  createTransactionWitnessSet,
  createTreasuryWithdrawalsAction,
  createUpdate,
  createUpdateCommitteeAction,
  createValue,
  createVKeyWitness,
  createVoter,
  createVotingProcedure,
  createWithdrawal,
  setSubTransactionBodyRequiredTopLevelGuards,
  setTransactionBodyAccountBalanceIntervals,
  setTransactionBodyAuxiliaryDataHash,
  setTransactionBodyCertificates,
  setTransactionBodyCollateral,
  setTransactionBodyCollateralReturn,
  setTransactionBodyCurrentTreasuryValue,
  setTransactionBodyDirectDeposits,
  setTransactionBodyGuards,
  setTransactionBodyMint,
  setTransactionBodyNetworkId,
  setTransactionBodyProposalProcedures,
  setTransactionBodyReferenceInputs,
  setTransactionBodyRequiredTopLevelGuards,
  setTransactionBodyScriptDataHash,
  setTransactionBodyStartingAccountBalanceIntervals,
  setTransactionBodySubTransactions,
  setTransactionBodyTotalCollateral,
  setTransactionBodyTreasuryDonation,
  setTransactionBodyTTL,
  setTransactionBodyUpdate,
  setTransactionBodyValidityIntervalStart,
  setTransactionBodyVotingProcedures,
  setTransactionBodyWithdrawals,
}                             from './types'
import {
  decodePlutusChunks,
  decodeRedeemerEncoding,
}                             from './witness-encoding'

export const decodeHash       = (
  hashBuffer:                 CborBuffer | CborByteString | undefined | null
): CborHexString | null => {

  if (!hashBuffer)            { return null }

  return decodeBytesAsHexNoNull(hashBuffer)
}

export const decodeHashNoNull = (
  hashBuffer:                 CborBuffer | CborByteString | undefined | null
): CborHexString => {

  if (!hashBuffer)            { throw new Error('decodeHashNoNull: Hash buffer is null or undefined') }

  return decodeBytesAsHexNoNull(hashBuffer)
}

export const decodeHashAsEncodedString = (
  hashBuffer:                 CborBuffer | CborByteString | undefined | null
): CborHexString => {

  if (!hashBuffer)            { throw new Error('decodeHashAsEncodedString: Hash buffer is null or undefined') }

  return decodeBytesAsHexNoNull(hashBuffer)
}

export const decodeNonnegativeInterval = (
  interval:                   EncodedNonnegativeIntervalTag
): NonnegativeInterval => {

  const value                 = interval.value

  if (interval.tag.additionalInfo !== undefined && interval.tag.additionalInfo > 24) { value.tag = interval.tag }

  return value
}

export const decodeUnitInterval = (
  interval:                   EncodedUnitIntervalTag
): UnitInterval => {

  const value                 = interval.value

  if (interval.tag.additionalInfo !== undefined && interval.tag.additionalInfo > 24) { value.tag = interval.tag }

  return value
}

export const decodePositiveInterval = (
  interval:                   EncodedPositiveIntervalTag
): PositiveInterval => {

  const value                 = interval.value

  if (interval.tag.additionalInfo !== undefined && interval.tag.additionalInfo > 24) { value.tag = interval.tag }

  return value
}

export const decodeCostModels = (
  costModels:                 EncodedCostModels
): CostModels => {

  return decodeMapArray(
    costModels as CborMap<UInt, CborArray<EncodedInt64>>,

    (  key: UInt)             => key,
    (value: CborArray)     => decodeArray<Int64, EncodedInt64>(
      value,

      (item: EncodedInt64): Int64 => item
    )
  )
}

export const decodeCredential = (cred: EncodedCredential): Credential => {

  const credType              = cred[0] as CredentialType
  const _cred                 = decodeHashNoNull(cred[1])

  const decoded               = decodeTuple(attachBytes(createCredential(credType, _cred.toString()), cred), cred)

  if (_cred.additionalInfo !== undefined && _cred.additionalInfo > 24) { decoded.hashAdditionalInfo = _cred.additionalInfo }

  if (_cred.byteChunks !== undefined) { decoded.hashByteChunks = _cred.byteChunks }

  return decoded
}

export const decodeCoin       = (
  coin:                       EncodedCoin
): Coin => {

  return coin as Coin
}

export const decodeMultiAsset = (
  multiasset:                 EncodedMultiasset
): MultiAsset => {

  return <MultiAsset>decodeMapArray(multiasset,

    (policyId: EncodedPolicyId):     PolicyId  => decodeHashAsEncodedString(policyId),
    (assetMap: EncodedAssetNameMap): AssetMap  => decodeMapArray(assetMap,
      (assetName: EncodedAssetName): AssetName => decodeHashAsEncodedString(assetName),
      (quantity:  EncodedQuantity):  Quantity  => decodeCoin(quantity as Quantity)
    )
  )
}

export const decodeMint       = (
  decoded:                    EncodedMint | undefined
): MultiAsset | undefined => {

  if (!decoded)               { return undefined }

  return decodeMultiAsset(decoded)
}

// Shelley:
// coin                       = uint
//
// Alonzo:
// coin                       = uint
// value                      = coin/ [coin, multiasset<uint>]
export const decodeValue      = (
  value:                      EncodedValue
): Value => {

  // Case 1: Just coin (number/Big)
  if (isCborNumber(value))    { return attachBytes(createValue(decodeCoin(value as EncodedCoin)), value) }

  // Case 2: [coin, multiasset_map]
  const valueArray            = value as [ EncodedCoin, EncodedMultiasset ]

  const coin                  =       decodeCoin(valueArray[0])
  const multiasset            = decodeMultiAsset(valueArray[1])

  return decodeTuple(attachBytes(createValue(coin, multiasset), value), value)
}

const decodeText             = (text: string | CborString | CborTextString): CborString | string => {

  return isCborTextString(text) ? new CborString(text.chunks.join(''), false) : text
}

export const decodeAnchor     = (
  anchor?:                    EncodedAnchor | null,
  noNull:                     boolean = false
): Anchor | null => {

  if (!anchor) {

    if (noNull)               { throw new Error('Anchor is null or undefined') }

    return null
  }

  const anchorURL             =                  decodeText(anchor[0])
  const anchorHash            = decodeHashNoNull(anchor[1])

  if (!isCborString(anchorURL)) { throw new Error('Invalid anchor url') }
  if (!anchorHash)              { throw new Error('Invalid anchor hash') }

  const decoded               = decodeTuple(attachBytes(createAnchor(anchorURL.toString(), anchorHash), anchor), anchor)
  const additionalInfo        = anchorURL.additionalInfo ?? (anchorURL.explicitLength ? 24 : undefined)

  if (additionalInfo !== undefined) { decoded.urlAdditionalInfo = additionalInfo }

  return decoded
}

export const decodePoolMetadata = (
  metadata?:                  EncodedPoolMetadata | null
): PoolMetadata | undefined => (decodeAnchor(metadata, false) ?? undefined) as (PoolMetadata | undefined)

export const decodeDRep       = (drep: EncodedDrep): DRep =>
  decodeTypedTuple(decodeDRepFields(drep), drep)

const decodeDRepFields        = (
  drep:                       EncodedDrep
): DRep => {

  const drepTag               = drep[0] as DRepType
  const drepHash              = drep[1] as Buffer | undefined

  let _drep: DRep

       if (drepTag.eq(DREP_TYPE.KEY_HASH))      { _drep = createDRepKeyHash(    decodeHashNoNull(drepHash).toString() as AddrKeyHash ) }
  else if (drepTag.eq(DREP_TYPE.SCRIPT_HASH))   { _drep = createDRepScriptHash( decodeHashNoNull(drepHash).toString() as ScriptHash  ) }
  else if (drepTag.eq(DREP_TYPE.ABSTAIN))       { _drep = createDRepAbstain(); }
  else if (drepTag.eq(DREP_TYPE.NO_CONFIDENCE)) { _drep = createDRepNoConfidence(); }
  else {
    throw new Error('Unknown DRep tag in Stake Vote Delegation Certificate: ' + drepTag)
  }

  if (drepHash && (drepHash as CborBuffer).additionalInfo! > 24 && ('keyHash' in _drep || 'scriptHash' in _drep)) {

    _drep.hashAdditionalInfo   = (drepHash as CborBuffer).additionalInfo!
  }

  if (isCborByteString(drepHash) && ('keyHash' in _drep || 'scriptHash' in _drep)) { _drep.hashByteChunks = decodeByteChunks(drepHash.chunks) }

  return attachBytes(_drep, drep)
}

export const decodeRelay      = (relay: EncodedRelay): Relay =>
  decodeTypedTuple(decodeRelayFields(relay), relay)

const decodeRelayFields       = (
  relay:                      EncodedRelay
): Relay => {

  const t                     = relay[0]

  if (t.eq(RELAY_TYPE.SINGLE_HOST_ADDR)) {

    const port                = relay[1] as EncodedPort | undefined
    const ipv4                = relay[2] as Buffer | undefined
    const ipv6                = relay[3] as Buffer | undefined

    return attachBytes(createSingleHostAddrRelay(
      port,
      ipv4 ? decodeHashNoNull( ipv4 ) : undefined,
      ipv6 ? decodeHashNoNull( ipv6 ) : undefined
    ), relay)
  } else if (t.eq(RELAY_TYPE.SINGLE_HOST_NAME)) {

    const port                = relay[1] as EncodedPort | undefined
    const dnsName             = decodeText(relay[2] as CborString)

    return attachBytes(createSingleHostNameRelay(dnsName as CborString, port), relay)

  } else if (t.eq(RELAY_TYPE.MULTI_HOST_NAME)) {

    const dnsName             = decodeText(relay[1] as CborString)

    return attachBytes(createMultiHostNameRelay(dnsName as CborString), relay)
  }

  throw new Error('Unknown Relay type: ' + relay)
}

export const decodeCertificate = (cert: EncodedCertificate): Certificate =>
  decodeTypedTuple(decodeCertificateFields(cert), cert)

const decodeCertificateFields = (
  cert:                       EncodedCertificate
): Certificate => {

  // stake_registration                                 = (0, stake_credential)
  // stake_deregistration                               = (1, stake_credential)
  // delegation_to_stake_pool_cert                      = (2, stake_credential, pool_keyhash)
  // pool_registration                                  = (3, pool_params)
  // pool_retirement                                    = (4, pool_keyhash, epoch_no)
  // genesis_key_delegation                             = (5, genesis_hash, genesis_delegate_hash, vrf_keyhash)
  // move_instantaneous_rewards_cert                    = (6, move_instantaneous_reward)
  // account_registration_deposit_cert                  = (7, stake_credential, coin)
  // account_unregistration_deposit_cert                = (8, stake_credential, coin)
  // delegation_to_drep_cert                            = (9, stake_credential, drep)
  // delegation_to_stake_pool_and_drep_cert             = (10, stake_credential, pool_keyhash, drep)
  // account_registration_delegation_to_stake_pool_cert = (11, stake_credential, pool_keyhash, coin)
  // account_registration_delegation_to_drep_cert       = (12, stake_credential, drep, coin)
  // account_registration_delegation_to_stake_pool_and_drep_cert = (13, stake_credential, pool_keyhash, drep, coin)
  // committee_authorization_cert                       = (14, committee_cold_credential, committee_hot_credential)
  // committee_resignation_cert                         = (15, committee_cold_credential, anchor/ nil)
  // drep_registration_cert                             = (16, drep_credential, coin, anchor/ nil)
  // drep_unregistration_cert                           = (17, drep_credential, coin)
  // drep_update_cert                                   = (18, drep_credential, anchor/ nil)

  if (!cert)                  { throw new Error('Certificate decoded value is undefined') }

  const t                     = cert[0]

  if (t === undefined)        { throw new Error('Certificate tag is undefined') }

  if (t.eq(CERTIFICATE_TYPE.STAKE_REGISTRATION)) {

    // stake_registration     = (0, stake_credential)
    const stakeCredential     = decodeCredential( (cert as EncodedStakeRegistrationCert)[1] )

    return attachBytes(createStakeRegistrationCertificate( stakeCredential ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.STAKE_DEREGISTRATION)) {

    // stake_deregistration   = (1, stake_credential)
    const stakeCredential     = decodeCredential( (cert as EncodedStakeDeregistrationCert)[1] )

    return attachBytes(createStakeDeregistrationCertificate( stakeCredential ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_CERT)) {

    // delegation_to_stake_pool_cert = (2, stake_credential, pool_keyhash)
    const stakeCredential     = decodeCredential( (cert as EncodedDelegationToStakePoolCert)[1] )
    const poolKeyHash         = decodeHashNoNull( (cert as EncodedDelegationToStakePoolCert)[2] )

    return attachBytes(createDelegationToStakePoolCertificate( stakeCredential, poolKeyHash! ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.POOL_REGISTRATION)) {

    // pool_registration = (3, pool_params)
    //
    // pool_metadata = [url, pool_metadata_hash]
    // pool_params = (operator, vrf_keyhash, pledge, cost, margin, reward_account, pool_owners, relays, pool_metadata)

    if (cert.length !== 10 && cert.length !== 11) { throw new Error('Pool registration: expected 10 or 11 fields') }

    const bls                 =  cert.length === 11 ? cert[3] : undefined
    const _cert               = (cert.length === 11 ? [...cert.slice(0, 3), ...cert.slice(4)] : cert) as EncodedLegacyPoolRegistrationCert

    if (bls !== undefined && bls !== null && (!isCborArray(bls) || bls.length !== 2
      || (!isCborBuffer(bls[0]) && !isCborByteString(bls[0])) || ![192, 384].includes(decodeHashNoNull(bls[0] as CborBuffer).length)
      || (!isCborBuffer(bls[1]) && !isCborByteString(bls[1])) || decodeHashNoNull(bls[1] as CborBuffer).length * 2 !== decodeHashNoNull(bls[0] as CborBuffer).length)) {

      throw new Error('Pool registration: invalid BLS key/proof')
    }

    const operator            =                              decodeHashNoNull(_cert[1] as Buffer)
    const vrfKeyHash          =                              decodeHashNoNull(_cert[2] as Buffer)
    const pledge              =                                    decodeCoin(_cert[3] as EncodedCoin)
    const cost                =                                    decodeCoin(_cert[4] as EncodedCoin)
    const margin              =                           decodeUnitInterval((_cert[5] as EncodedUnitIntervalTag)) // tag 30
    const rewardAccount       =                              decodeHashNoNull(_cert[6] as Buffer)
    const poolOwners          = decodeArray<AddrKeyHash, EncodedAddrKeyHash >(_cert[7], (owner) => decodeHashNoNull(owner) )
    const relays              =              decodeArray<Relay, EncodedRelay>(_cert[8], decodeRelay)
    const poolMetadata        =                            decodePoolMetadata(_cert[9]) // optional

    const poolParams          = attachBytes(createPoolParams(
      operator,
      vrfKeyHash,
      pledge,
      cost,
      margin,
      rewardAccount,
      poolOwners,
      relays,
      poolMetadata
    ), cert)

    if (bls === null) { poolParams.blsKey = null }

    else if (bls !== undefined) {

      const pair              = bls as CborArray<Buffer>

      poolParams.blsKey       = { publicKey: decodeHashNoNull(pair[0]!), proof: decodeHashNoNull(pair[1]!) }
    }

    return attachBytes(createPoolRegistrationCertificate( poolParams ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.POOL_RETIREMENT)) {

    // pool_retirement = (4, pool_keyhash, epoch_no)
    const poolKeyHash         = decodeHashNoNull((cert as EncodedPoolRetirementCert)[1])
    const epoch               =                  (cert as EncodedPoolRetirementCert)[2]

    return attachBytes(createPoolRetirementCertificate( poolKeyHash, epoch ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION)) {

    // genesis_key_delegation = (5, genesis_hash, genesis_delegate_hash, vrf_keyhash)
    const genesisHash         = decodeHashNoNull((cert as EncodedGenesisKeyDelegationCert)[1])
    const genesisDelegateHash = decodeHashNoNull((cert as EncodedGenesisKeyDelegationCert)[2])
    const vrfKeyHash          = decodeHashNoNull((cert as EncodedGenesisKeyDelegationCert)[3])

    return attachBytes(createGenesisKeyDelegationCertificate( genesisHash, genesisDelegateHash, vrfKeyHash ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.MIR_CERT)) {

    // ; The first field determines where the funds are drawn from.
    // ;   0 denotes the reserves,
    // ;   1 denotes the treasury.
    // ; If the second field is a map, funds are moved to stake credentials.
    // ; Otherwise, the funds are given to the other accounting pot.
    // ; NOTE:
    // ;   This has been safely backported to Shelley from Alonzo.
    // move_instantaneous_reward = [0/ 1, {* stake_credential => delta_coin}/ coin]
    // move_instantaneous_rewards_cert = (6, move_instantaneous_reward)
    const encodedMIR          = (cert as EncodedMIRCert)[1] as EncodedMIR
    const potType             = encodedMIR[0]               as MIRPotType

    let mirReward: MoveInstantaneousReward

    if (isCborMap(encodedMIR[1])) {

      const map               = encodedMIR[1] as EncodedMIRWithdrawalMap

      // MIR to stake credential, key vs script hash info lost here
      mirReward = attachBytes({
        pot:                  potType,
        rewardsMap:           decodeMapArray(map,

          (k: EncodedStakeCredential) => decodeCredential(k),
          (v: EncodedDeltaCoin)       =>       decodeCoin(v)
        )
      }, encodedMIR)

    } else {

      const coin              = decodeCoin(encodedMIR[1])

      mirReward               = attachBytes({
        pot:                  potType,
        coin
      }, encodedMIR)
    }

    return attachBytes(createMoveInstantaneousRewardsCertificate( mirReward ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT)) {

    // account_registration_deposit_cert = (7, stake_credential, coin)
    const stakeCredential     = decodeCredential((cert as EncodedAccountRegistrationDepositCert)[1])
    const deposit             =       decodeCoin((cert as EncodedAccountRegistrationDepositCert)[2])

    return attachBytes(createAccountRegistrationDepositCertificate( stakeCredential, deposit ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT)) {

    // account_unregistration_deposit_cert = (8, stake_credential, coin)
    const stakeCredential     = decodeCredential((cert as EncodedAccountUnregistrationDepositCert)[1])
    const refund              =       decodeCoin((cert as EncodedAccountUnregistrationDepositCert)[2])

    return attachBytes(createAccountUnregistrationDepositCertificate( stakeCredential, refund ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT)) {

    // delegation_to_drep_cert = (9, stake_credential, drep)
    const stakeCredential     = decodeCredential((cert as EncodedDelegationToDRepCert)[1])
    const drep                =       decodeDRep((cert as EncodedDelegationToDRepCert)[2])

    return attachBytes(createDelegationToDRepCertificate( stakeCredential, drep ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT)) {

    // delegation_to_stake_pool_and_drep_cert = (10, stake_credential, pool_keyhash, drep)
    const stakeCredential     = decodeCredential((cert as EncodedDelegationToStakePoolAndDRepCert)[1])
    const poolKeyHash         = decodeHashNoNull((cert as EncodedDelegationToStakePoolAndDRepCert)[2])
    const drep                =       decodeDRep((cert as EncodedDelegationToStakePoolAndDRepCert)[3])

    return attachBytes(createDelegationToStakePoolAndDRepCertificate( stakeCredential, poolKeyHash, drep ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT)) {

    // account_registration_delegation_to_stake_pool_cert = (11, stake_credential, pool_keyhash, coin)
    const stakeCredential     = decodeCredential((cert as EncodedAccountRegistrationDelegationToStakePoolCert)[1])
    const poolKeyHash         = decodeHashNoNull((cert as EncodedAccountRegistrationDelegationToStakePoolCert)[2])
    const deposit             =       decodeCoin((cert as EncodedAccountRegistrationDelegationToStakePoolCert)[3])

    return attachBytes(createAccountRegistrationDelegationToStakePoolCertificate( stakeCredential, poolKeyHash, deposit ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT)) {

    // account_registration_delegation_to_drep_cert = (12, stake_credential, drep, coin)
    const stakeCredential     = decodeCredential((cert as EncodedAccountRegistrationDelegationToDRepCert)[1])
    const drep                =       decodeDRep((cert as EncodedAccountRegistrationDelegationToDRepCert)[2])
    const deposit             =       decodeCoin((cert as EncodedAccountRegistrationDelegationToDRepCert)[3])

    return attachBytes(createAccountRegistrationDelegationToDRepCertificate( stakeCredential, drep, deposit ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT)) {

    // account_registration_delegation_to_stake_pool_and_drep_cert = (13, stake_credential, pool_keyhash, drep, coin)
    const stakeCredential     = decodeCredential((cert as EncodedAccountRegistrationDelegationToStakePoolAndDRepCert)[1])
    const poolKeyHash         = decodeHashNoNull((cert as EncodedAccountRegistrationDelegationToStakePoolAndDRepCert)[2])
    const drep                =       decodeDRep((cert as EncodedAccountRegistrationDelegationToStakePoolAndDRepCert)[3])
    const deposit             =       decodeCoin((cert as EncodedAccountRegistrationDelegationToStakePoolAndDRepCert)[4])

    return attachBytes(createAccountRegistrationDelegationToStakePoolAndDRepCertificate( stakeCredential, poolKeyHash, drep, deposit ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT)) {

    // committee_authorization_cert = (14, committee_cold_credential, committee_hot_credential)
    const committeeColdCredential = decodeCredential((cert as EncodedCommitteeAuthorizationCert)[1])
    const committeeHotCredential  = decodeCredential((cert as EncodedCommitteeAuthorizationCert)[2])

    return attachBytes(createCommitteeAuthorizationCertificate( committeeColdCredential, committeeHotCredential ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT)) {

    // committee_resignation_cert = (15, committee_cold_credential, anchor/ nil)
    const committeeColdCredential = decodeCredential((cert as EncodedCommitteeResignationCert)[1])
    const anchor                  =     decodeAnchor((cert as EncodedCommitteeResignationCert)[2])

    return attachBytes(createCommitteeResignationCertificate( committeeColdCredential, anchor ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.DREP_REGISTRATION_CERT)) {

    // drep_registration_cert = (16, drep_credential, coin, anchor/ nil)
    const drepCredential      = decodeCredential((cert as EncodedDrepRegistrationCert)[1])
    const deposit             =       decodeCoin((cert as EncodedDrepRegistrationCert)[2])
    const anchor              =     decodeAnchor((cert as EncodedDrepRegistrationCert)[3])

    return attachBytes(createDRepRegistrationCertificate( drepCredential, deposit, anchor ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT)) {

    // drep_unregistration_cert = (17, drep_credential, coin)
    const drepCredential      = decodeCredential((cert as EncodedDrepUnregistrationCert)[1])
    const refund              =       decodeCoin((cert as EncodedDrepUnregistrationCert)[2])

    return attachBytes(createDRepUnregistrationCertificate( drepCredential, refund ), cert)

  } else if (t.eq(CERTIFICATE_TYPE.DREP_UPDATE_CERT)) {

    // drep_update_cert = (18, drep_credential, anchor/ nil)
    const drepCredential      = decodeCredential((cert as EncodedDrepUpdateCert)[1])
    const anchor              =     decodeAnchor((cert as EncodedDrepUpdateCert)[2])

    return attachBytes(createDRepUpdateCertificate( drepCredential, anchor ), cert)
  }

  console.error('decodeCertificate')
  console.dir(cert, { depth: null })

  throw new Error('Unknown certificate tag: ' + t)
}

// Shelley:
// certificates               = ? [* certificate ]
//
// Conway+:
// nonempty_oset<a0>          = #6.258([+ a0])/ [+ a0]
// certificates               = ? nonempty_oset<certificate>
export const decodeCertificates = (
  certificates:               EncodedCertificateSet | undefined
): Certificates | undefined => {

  if (!certificates)          { return undefined }

  return decodeArray(certificates, decodeCertificate)
}

export const decodeProtocolVersion = (
  protocolVersion:            EncodedProtocolVersion,
  offset:                     number = 0
): ProtocolVersion => {

  const version               = attachBytes(createProtocolVersion(
    protocolVersion[    offset] as MajorProtocolVersion,
    protocolVersion[1 + offset] as MinorProtocolVersion
  ), protocolVersion)

  if (offset === 0) { updateEncodingInfo(version, protocolVersion as CborArray) }

  return version
}

export const decodeExUnits    = (
  exUnits:                    EncodedExUnits,
): ExUnits => {

  return exUnits
}

export const decodeProtocolParamUpdate = (
  protocolParamUpdate:        EncodedProtocolParamUpdate
): ProtocolParamUpdate => {

  const update                = attachBytes(<ProtocolParamUpdate>{}, protocolParamUpdate)

  for (let item of protocolParamUpdate) {

    if (!Array.isArray(item) || item.length !== 2) {

      throw new Error('Invalid protocol parameter update item, expected key-value pair array')
    }

    const key                 = item[0] as ProtocolParamUpdateMapKey
    const value               = item[1]

    if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_FEE_A))                         { update.minfeeA                      =                decodeCoin(value as EncodedCoin)            }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_FEE_B))                         { update.minfeeB                      =                decodeCoin(value as EncodedCoin)            }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_BLOCK_BODY_SIZE))               { update.maxBlockBodySize             =                           value as UInt4                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_TRANSACTION_SIZE))              { update.maxTransactionSize           =                           value as UInt4                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_BLOCK_HEADER_SIZE))             { update.maxBlockHeaderSize           =                           value as UInt2                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.KEY_DEPOSIT))                       { update.keyDeposit                   =                decodeCoin(value as EncodedCoin)            }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.POOL_DEPOSIT))                      { update.poolDeposit                  =                decodeCoin(value as EncodedCoin)            }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.EPOCH_INTERVAL))                    { update.maximumEpoch                 =                           value as EpochInterval           }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.N_OPT))                             { update.nOpt                         =                           value as UInt2                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.POOL_PLEDGE_INFLUENCE))             { update.poolPledgeInfluence          = decodeNonnegativeInterval(value as EncodedNonnegativeIntervalTag) }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.EXPANSION_RATE))                    { update.expansionRate                =        decodeUnitInterval(value as EncodedUnitIntervalTag) }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.TREASURY_GROWTH_RATE))              { update.treasuryGrowthRate           =        decodeUnitInterval(value as EncodedUnitIntervalTag) }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.DECENTRALIZATION_CONSTANT))         { update.decentralizationConstant     =        decodeUnitInterval(value as EncodedUnitIntervalTag) }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.EXTRA_ENTROPY))                     {

      const nonce             = value as EncodedNonce
      const nonceType         = nonce[0] as NonceType

           if (nonceType.eq(NONCE_TYPE.NONCE)) { update.extraEntropy = attachBytes(createNonce(nonceType, decodeHashNoNull(nonce[1]) ), nonce) }
      else if (nonceType.eq(NONCE_TYPE.NONE))  { update.extraEntropy = attachBytes(createNonce(nonceType), nonce) }
    }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.PROTOCOL_VERSION))                  { update.protocolVersion              =     decodeProtocolVersion(value as EncodedProtocolVersion) } // NO tag 30! Old Shelley
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_UTXO_VALUE))                    { update.minUtxoValue                 =                decodeCoin(value as EncodedCoin)            }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_POOL_COST))                     { update.minPoolCost                  =                decodeCoin(value as EncodedCoin)            }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.COIN_PER_UTXO_BYTE))                { update.coinPerUtxoByte              =                decodeCoin(value as EncodedCoin)            }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.COST_MODELS))                       { update.costModels                   =          decodeCostModels(value as EncodedCostModels)      }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.EX_UNIT_PRICES))                    {

      const costArray         = value as EncodedExUnitPrices

      update.executionCosts   = [
        decodeNonnegativeInterval(costArray[0] as EncodedNonnegativeIntervalTag), // No decoding, preserves tags
        decodeNonnegativeInterval(costArray[1] as EncodedNonnegativeIntervalTag)  // No decoding, preserves tags
      ]
    }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_TX_EX_UNITS))                   { update.maxTxExUnits                 =             decodeExUnits(value as EncodedExUnits)         }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_BLOCK_EX_UNITS))                { update.maxBlockExUnits              =             decodeExUnits(value as EncodedExUnits)         }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_VALUE_SIZE))                    { update.maxValueSize                 =                           value as UInt4                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.COLLATERAL_PERCENTAGE))             { update.collateralPercentage         =                           value as UInt2                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_COLLATERAL_INPUTS))             { update.maxCollateralInputs          =                           value as UInt2                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.POOL_VOTING_THRESHOLDS))            {

      const thresholdArray    = value as EncodedPoolVotingThresholds

      // No decoding, preserves tags
      update.poolVotingThresholds = [
        decodeUnitInterval(thresholdArray[0] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[1] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[2] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[3] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[4] as EncodedUnitIntervalTag)
      ]
    }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.DREP_VOTING_THRESHOLDS))            {

      const thresholdArray    = value as EncodedDrepVotingThresholds

      // No decoding, preserves tags
      update.drepVotingThresholds = [
        decodeUnitInterval(thresholdArray[0] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[1] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[2] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[3] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[4] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[5] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[6] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[7] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[8] as EncodedUnitIntervalTag),
        decodeUnitInterval(thresholdArray[9] as EncodedUnitIntervalTag)
      ]
    }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_COMMITTEE_SIZE))                     { update.minCommitteeSize                 =                           value as UInt2                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.COMMITTEE_TERM_LIMIT))                   { update.committeeTermLimit               =                           value as EpochInterval                  }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.GOVERNANCE_ACTION_VALIDITY_PERIOD))      { update.govActionValidityPeriod          =                           value as EpochInterval                  }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.GOVERNANCE_ACTION_DEPOSIT))              { update.govActionDeposit                 =                decodeCoin(value as EncodedCoin)                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.DREP_DEPOSIT))                           { update.drepDeposit                      =                decodeCoin(value as EncodedCoin)                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.DREP_INACTIVITY_PERIOD))                 { update.drepInactivityPeriod             =                           value as EpochInterval                  }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_FEE_REF_SCRIPT_COST_PER_BYTE))       { update.minFeeRefScriptCostPerByte       = decodeNonnegativeInterval(value as EncodedNonnegativeIntervalTag) }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_REF_SCRIPT_SIZE_PER_BLOCK))          { update.maxRefScriptSizePerBlock         =                           value as UInt4                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_REF_SCRIPT_SIZE_PER_TX))             { update.maxRefScriptSizePerTx            =                           value as UInt4                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_SCRIPT_COST_STRIDE))                 { update.refScriptCostStride              =                           value as EncodedPositiveWord32          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_SCRIPT_COST_MULTIPLIER))             { update.refScriptCostMultiplier          =    decodePositiveInterval(value as EncodedPositiveIntervalTag)    }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_PLEDGE_LEVERAGE))                    { update.maxPledgeLeverage                = value === null ? null : decodeNonnegativeInterval(value as EncodedNonnegativeIntervalTag) }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_POOL_MARGIN))                        { update.minPoolMargin                    =        decodeUnitInterval(value as EncodedUnitIntervalTag)        }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_ANNOUNCEMENT_PERIOD_LENGTH))       { update.leiosAnnouncementPeriodLength    =                           value as UInt4                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_VOTE_PERIOD_LENGTH))               { update.leiosVotePeriodLength            =                           value as UInt4                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_DIFFUSION_PERIOD_LENGTH))          { update.leiosDiffusionPeriodLength       =                           value as UInt4                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_COMMITTEE_SIZE))                   { update.leiosCommitteeSize               =                           value as UInt2                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_QUORUM_STAKE_THRESHOLD))           { update.leiosQuorumStakeThreshold        =        decodeUnitInterval(value as EncodedUnitIntervalTag)        }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_ENDORSER_BLOCK_REFERENCES_SIZE))     { update.maxEndorserBlockReferencesSize   =                           value as UInt4                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_ENDORSER_BLOCK_TXS_SIZE))            { update.maxEndorserBlockTxsSize          =                           value as UInt4                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_ENDORSER_BLOCK_EX_UNITS))            { update.maxEndorserBlockExUnits          =             decodeExUnits(value as EncodedExUnits)                }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_REF_SCRIPT_SIZE_PER_ENDORSER_BLOCK)) { update.maxRefScriptSizePerEndorserBlock =                           value as UInt4                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_MIN_CANDIDATE_BLOCK_AGE))          { update.perasMinCandidateBlockAge        =                           value as UInt4                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_HEALING_FACTOR))                   { update.perasHealingFactor               =    decodePositiveInterval(value as EncodedPositiveIntervalTag)    }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_CERT_BOOST))                       { update.perasCertBoost                   =                           value as UInt2                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_TARGET_COMMITTEE_SIZE))            { update.perasTargetCommitteeSize         =                           value as UInt2                          }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_BOOTSTRAP_ROUND))                  { update.perasBootstrapRound              =                           value as UInt4 | null                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_QUORUM_THRESHOLD_SAFETY_MARGIN))   { update.perasQuorumThresholdSafetyMargin =        decodeUnitInterval(value as EncodedUnitIntervalTag)        }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_INPUTS_COST_PER_MULTI_ASSET_BYTE)) { update.refInputsCostPerMultiAssetByte =                decodeCoin(value as EncodedCoin)                   }
    else if (key.eq(PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_INPUTS_COST_PER_DATUM_BYTE))         { update.refInputsCostPerDatumByte        =                decodeCoin(value as EncodedCoin)                   }
  }

  updateEncodingInfo(update, protocolParamUpdate as CborMap)

  return update
}

export const decodeUpdate     = (
  update:                     EncodedUpdate | undefined
): Update | undefined => {

  if (!update)                { return undefined }

  const updateMap             = update[0] as EncodedProposedProtocolParameterUpdates
  const epoch                 = update[1] as EpochNo

  const updates               = decodeMapArray(
    updateMap,
    (k: EncodedGenesisHash):         GenesisHash         =>          decodeHashNoNull(k),
    (v: EncodedProtocolParamUpdate): ProtocolParamUpdate => decodeProtocolParamUpdate(v)
  )

  return attachBytes(createUpdate(updates, epoch), update)
}

// Shelley: (can be empty)
// withdrawals = {* reward_account => coin}
//
// Conway+: (non-empty only)
// withdrawals = {+ reward_account => coin}
export const decodeWithdrawals = (
  withdrawals:                EncodedWithdrawals | undefined
): Withdrawals | undefined => {

  if (!withdrawals)           { return undefined }

  // Converting mapArray to array of withdrawals
  // Preserves order and isMap flag.
  return <Withdrawals>decodeArray(withdrawals,

    (item: [ EncodedRewardAccount, EncodedCoin ]): Withdrawal => {

      const rewardAccount       = decodeHashNoNull(item[0])
      const amount              =       decodeCoin(item[1])

      return attachBytes(createWithdrawal(rewardAccount, amount), item)
    }
  )
}

export const decodeDirectDeposits = (
  directDeposits:             EncodedWithdrawals | undefined
): DirectDeposits | undefined => {

  return decodeWithdrawals(directDeposits)
}

const decodeMaybePlutusData   = (
  plutusData:                 EncodedPlutusData | null
): PlutusData | null => {

  if (plutusData === null)    { return null }

  return decodePlutusData(plutusData)
}

export const decodeRequiredTopLevelGuards = (
  requiredTopLevelGuards:     CborMap<EncodedCredential, EncodedPlutusData | null> | undefined
): RequiredTopLevelGuards | undefined => {

  if (!requiredTopLevelGuards) { return undefined }

  return decodeMapArray(
    requiredTopLevelGuards,
    (credential: EncodedCredential       ): Credential        => decodeCredential(credential),
    (plutusData: EncodedPlutusData | null): PlutusData | null => decodeMaybePlutusData(plutusData)
  ) as RequiredTopLevelGuards
}

const decodeMaybeCoin         = (
  coin:                       EncodedCoin | null
): Coin | null => {

  if (coin === null)          { return null }

  return decodeCoin(coin)
}

// account_balance_interval = [coin, coin / nil] / [coin / nil, coin] / coin
export const decodeAccountBalanceInterval = (
  accountBalanceInterval:     EncodedAccountBalanceInterval,
): AccountBalanceInterval => {

  if (isCborNumber(accountBalanceInterval)) {

    return decodeCoin(accountBalanceInterval)
  }

  return attachBytes(
    decodeArray(accountBalanceInterval, decodeMaybeCoin),
    accountBalanceInterval,
  ) as AccountBalanceInterval
}

// account_balance_intervals = {+ reward_account => account_balance_interval}
export const decodeAccountBalanceIntervals = (
  accountBalanceIntervals:    EncodedAccountBalanceIntervals | undefined,
): AccountBalanceIntervals | undefined => {

  if (accountBalanceIntervals === undefined) {

    return undefined
  }

  return decodeMapArray(
    accountBalanceIntervals,
    (account: EncodedRewardAccount): RewardAccount => decodeHashNoNull(account),
    decodeAccountBalanceInterval,
  ) as AccountBalanceIntervals
}

export const decodeGovActionId = (
  govActionId:                EncodedGovActionId | null,
  noNull:                     boolean = false
): GovActionId | null => {

  if (govActionId === null) {

    if (noNull)               { throw new Error('GovActionId is null') }

    return null
  }

  const transactionId         = decodeHashNoNull(govActionId[0]) as TransactionHash
  const govActionIndex        =                  govActionId[1]  as TransactionIndex

  return decodeTuple(attachBytes(createGovActionId(transactionId, govActionIndex), govActionId), govActionId)
}

export const toGovActionId    = (
  govActionId:                GovActionId
): GovActionIdHash =>{

  return govActionId.transactionId + govActionIndexHex(govActionId.govActionIndex.toNumber())
}

// parameter_change_action = (0, gov_action_id/ nil, protocol_param_update, guardrails_script_hash/ nil)
// hard_fork_initiation_action = (1, gov_action_id/ nil, protocol_version)
// treasury_withdrawals_action = (2, {* reward_account => coin}, guardrails_script_hash/ nil)
// no_confidence = (3, gov_action_id/ nil)
// update_committee =
//   ( 4
//   , gov_action_id/ nil
//   , set<committee_cold_credential>
//   , {* committee_cold_credential => epoch_no}
//   , unit_interval
//   )
// constitution = [anchor, script_hash/ nil]
// new_constitution = (5, gov_action_id/ nil, constitution)
// info_action = 6
export const decodeGovAction  = (govAction?: EncodedGovAction): GovAction =>
  decodeTypedTuple(decodeGovActionFields(govAction), govAction)

const decodeGovActionFields   = (
  govAction?:                 EncodedGovAction
): GovAction => {

  if (!govAction)             { throw new Error('No gov action provided') }

  const t                     = govAction[0] as GovActionType

  if (t.eq(GOV_ACTION_TYPE.PARAMETER_CHANGE)) {

    const govActionId         =         decodeGovActionId(govAction[1] as EncodedGovActionId | null)
    const update              = decodeProtocolParamUpdate(govAction[2] as EncodedProtocolParamUpdate)
    const guardrailsScriptHash = decodeHash(govAction[3] as EncodedPolicyHash  | null)

    return attachBytes(createParameterChangeAction(update, govActionId, guardrailsScriptHash), govAction)

  } else if (t.eq(GOV_ACTION_TYPE.HARD_FORK_INITIATION)) {

    const govActionId         =     decodeGovActionId(govAction[1] as EncodedGovActionId | null)
    const protocolVersion     = decodeProtocolVersion(govAction[2] as EncodedProtocolVersion)

    return attachBytes(createHardForkInitiationAction(protocolVersion, govActionId), govAction)

  } else if (t.eq(GOV_ACTION_TYPE.TREASURY_WITHDRAWALS)) {

    const withdrawals         = decodeWithdrawals(govAction[1] as EncodedWithdrawals)!
    const guardrailsScriptHash = decodeHash(govAction[2] as EncodedPolicyHash | null)

    return attachBytes(createTreasuryWithdrawalsAction(withdrawals, guardrailsScriptHash), govAction)

  } else if (t.eq(GOV_ACTION_TYPE.NO_CONFIDENCE)) {

    const govActionId         = decodeGovActionId(govAction[1] as EncodedGovActionId | null)

    return attachBytes(createNoConfidenceAction(govActionId), govAction)

  } else if (t.eq(GOV_ACTION_TYPE.UPDATE_COMMITTEE)) {

    const govActionId         =  decodeGovActionId(govAction[1] as EncodedGovActionId | null)
    const membersToRemove     =        decodeArray(govAction[2] as EncodedMembersToRemoveSet,
      (credCbor: EncodedCommitteeColdCredential) => decodeCredential(credCbor)
    )
    const membersToAdd        =     decodeMapArray(govAction[3] as EncodedMembersToAdd,
      ( credCbor: EncodedCommitteeColdCredential): Credential => decodeCredential(credCbor),
      (epochCbor: EpochNo):                        TermLimit  => epochCbor as TermLimit
    )
    const quorumThreshold     = decodeUnitInterval(govAction[4] as EncodedUnitIntervalTag)

    return attachBytes(createUpdateCommitteeAction(membersToRemove, membersToAdd, quorumThreshold, govActionId), govAction)

  } else if (t.eq(GOV_ACTION_TYPE.NEW_CONSTITUTION)) {

    const govActionId         = decodeGovActionId(govAction[1] as EncodedGovActionId | null)
    const constitutionValue   =                  (govAction[2] as EncodedConstitution)

    const anchor              =      decodeAnchor(constitutionValue[0] as EncodedAnchor, true)
    const scriptHash          =        decodeHash(constitutionValue[1] as EncodedScriptHash | null)

    if (!anchor)              { throw new Error('Constitution anchor cannot be null') }

    const constitution        = decodeTuple(attachBytes(createConstitution(anchor, scriptHash), constitutionValue), constitutionValue)

    return attachBytes(createNewConstitutionAction(constitution, govActionId), govAction)

  } else if (t.eq(GOV_ACTION_TYPE.INFO_ACTION)) {

    return attachBytes(createInfoAction(), govAction)
  }

  console.error('decodeGovAction')
  console.dir(govAction, { depth: null })

  throw new Error('Unknown governance action: ' + t)
}

// gov_action =
//   [  parameter_change_action
//   // hard_fork_initiation_action
//   // treasury_withdrawals_action
//   // no_confidence
//   // update_committee
//   // new_constitution
//   // info_action
//   ]
// proposal_procedure = [deposit : coin, reward_account, gov_action, anchor]
// proposal_procedures = nonempty_oset<proposal_procedure>
export const decodeProposalProcedures = (
  proposalProcedures:         EncodedProposalProcedures | undefined
): ProposalProcedures | undefined => {

  if (!proposalProcedures)    { return undefined }

  return decodeArray(

    proposalProcedures,

    (procedure: EncodedProposalProcedure) => {

      const deposit           =       decodeCoin(procedure[0])
      const rewardAccount     = decodeHashNoNull(procedure[1] as EncodedRewardAccount)
      const govAction         =  decodeGovAction(procedure[2] as EncodedGovAction)
      const anchor            =     decodeAnchor(procedure[3] as EncodedAnchor, true)

      if (!anchor)            { throw new Error('Proposal procedure anchor cannot be null') }

      return decodeTuple(attachBytes(createProposalProcedure(
        deposit,
        rewardAccount,
        govAction,
        anchor
      ), procedure), procedure)
    }
  )
}

export const decodeVoter      = (voter: EncodedVoter): Voter =>
  decodeTuple(decodeVoterFields(voter), voter)

const decodeVoterFields       = (
  voter:                      EncodedVoter
): Voter => {

  const voterType            =            voter[0] as VoterType
  const voterCredential      = decodeHash(voter[1] as EncodedAddrKeyHash | EncodedScriptHash | EncodedPoolKeyHash)

  if (voterType === undefined || voterCredential === null) { throw new Error('Invalid voter in voting procedures') }

  return attachBytes(createVoter(voterType, voterCredential), voter)
}

// voter =
//   [  0, addr_keyhash
//   // 1, script_hash
//   // 2, addr_keyhash
//   // 3, script_hash
//   // 4, addr_keyhash
//   ]
// voting_procedures = {+ voter => {+ gov_action_id => [vote, anchor/ nil]}}
export const decodeVotingProcedures = (
  votingProcedures:           EncodedVotingProcedures | undefined
): VotingProcedures | undefined => {

  if (!votingProcedures)      { return undefined }

  return <VotingProcedures>decodeMapArray(
    votingProcedures,

    (voter:           EncodedVoter)                                        => decodeVoter(voter),
    (votingProcedure: CborMap<EncodedGovActionId, EncodedVotingProcedure>) => {

      let keyEncoding: GovActionIdEncoding | undefined

      return decodeMapArray(votingProcedure,

        (govActionId: EncodedGovActionId) => {

          keyEncoding         = decodeGovActionIdEncoding(govActionId)

          return toGovActionId(decodeGovActionId(govActionId, true)!)
        },
        (votingProcedure: EncodedVotingProcedure) => {

          const vote            =              votingProcedure[0] as VoteType
          const anchor          = decodeAnchor(votingProcedure[1] as EncodedAnchor | null)

          const decoded       = decodeTuple(attachBytes(createVotingProcedure(vote, anchor), votingProcedure), votingProcedure)

          if (keyEncoding) { decoded.govActionIdEncoding = keyEncoding }

          return decoded
        }
      )
    }
  )
}

const decodeAddressEncoding   = (address: Address, bytes: Buffer | CborByteString): Address => {

  const additionalInfo        = (bytes as CborBuffer).additionalInfo

  if (additionalInfo !== undefined && additionalInfo > 24) { address.byteAdditionalInfo = additionalInfo }

  return address
}

export const decodeAddress    = (addressBytes: Buffer | CborByteString): Address =>
  decodeAddressEncoding(decodeAddressFields(addressBytes), addressBytes)

const decodeAddressFields     = (
  addressBytes:               Buffer | CborByteString
): Address => {

  if (isCborByteString(addressBytes)) { addressBytes = Buffer.concat(addressBytes.chunks) }

  if (addressBytes.length === 0) { throw new Error('Empty address bytes') }
  if (addressBytes.length < 29)  { throw new Error(`Invalid base address length: expected at least 29 bytes, got ${addressBytes.length}`) }

  const header                = addressBytes[0] as number
  const networkId             = (header & 0x0f) as NetworkId
  const addressType           = (header & 0xf0) >> 4 as AddressType

  // Base address (types 0-3)
  if (addressType >= ADDRESS_TYPE.BASE_PAYMENT_KEY_STAKE_KEY &&
      addressType <= ADDRESS_TYPE.BASE_PAYMENT_SCRIPT_STAKE_SCRIPT) {

    return decodeBaseAddress(addressBytes, networkId, addressType)
  }

  // Enterprise address (types 6-7)
  if (addressType === ADDRESS_TYPE.ENTERPRISE_KEY ||
      addressType === ADDRESS_TYPE.ENTERPRISE_SCRIPT) {

    return decodeEnterpriseAddress(addressBytes, networkId, addressType)
  }

  // Reward address (types 14-15)
  if (addressType === ADDRESS_TYPE.REWARD_KEY ||
      addressType === ADDRESS_TYPE.REWARD_SCRIPT) {

    return decodeRewardAddress(addressBytes, networkId, addressType)
  }

  // Byron address (type 8)
  if (addressType === ADDRESS_TYPE.BYRON) {

    return decodeByronAddress(addressBytes)
  }

  // Pointer address (types 4-5)
  if (addressType === ADDRESS_TYPE.POINTER_KEY ||
      addressType === ADDRESS_TYPE.POINTER_SCRIPT) {

    return decodePointerAddress(addressBytes, networkId, addressType)
  }

  throw new Error(`Unknown address type: ${addressType}`)
}

// TODO: Explore adding a cache for credentials and for addresses.
export const decodeBaseAddress = (
  bytes:                      Buffer,
  networkId:                  NetworkId,
  addressType:                AddressType
): BaseAddress => {

  if (bytes.length < 57) {

    console.error('Base address bytes:', bytes.toString('hex'))

    throw new Error(`Invalid base address length: expected 57 bytes, got ${bytes.length}`)
  }

  const paymentHash           = decodeHashNoNull(bytes.subarray( 1, 29))
  const stakeHash             = decodeHashNoNull(bytes.subarray(29, 57))

  // Edge case: Save additional bytes if present, edge case where a base address has extra bytes
  let additionalBytes: AdditionalBytes | undefined = undefined

  if (bytes.length > 57) {

    console.error('Base address bytes:', bytes.length, bytes.toString('hex'))

    additionalBytes           = decodeHashNoNull(bytes.subarray(57))
  }

  // Determine credential types from address type
  const paymentType           = (addressType === ADDRESS_TYPE.BASE_PAYMENT_KEY_STAKE_KEY    ||
                                 addressType === ADDRESS_TYPE.BASE_PAYMENT_KEY_STAKE_SCRIPT)
                                   ? CREDENTIAL_TYPE.KEY
                                   : CREDENTIAL_TYPE.SCRIPT
  const stakeType             = (addressType === ADDRESS_TYPE.BASE_PAYMENT_KEY_STAKE_KEY    ||
                                 addressType === ADDRESS_TYPE.BASE_PAYMENT_SCRIPT_STAKE_KEY)
                                   ? CREDENTIAL_TYPE.KEY
                                   : CREDENTIAL_TYPE.SCRIPT

  const address               = createBaseAddress(
    addressType,
    networkId,
    attachBytes(createCredential(paymentType, paymentHash), { bytes: bytes.subarray( 1, 29) }),
    attachBytes(createCredential(stakeType,   stakeHash),   { bytes: bytes.subarray(29, 57) }),
    additionalBytes
  )

  return attachBytes(address, bytes)
}

export const decodeEnterpriseAddress = (
  bytes:                      Buffer,
  networkId:                  NetworkId,
  addressType:                AddressType
): EnterpriseAddress => {

  if (bytes.length < 29) {

    console.error('Enterprise address bytes:', bytes.toString('hex'))

    throw new Error(`Invalid enterprise address length: expected 29 bytes, got ${bytes.length}`)
  }

  const paymentHash           = decodeHashNoNull(bytes.subarray(1, 29))

  // Edge case: Save additional bytes if present, edge case where an enterprise address has extra bytes
  let additionalBytes: AdditionalBytes | undefined = undefined

  if (bytes.length > 29) {

    console.error('Enterprise address bytes:', bytes.length, bytes.toString('hex'))

    additionalBytes           = decodeHashNoNull(bytes.subarray(29))
  }

  const paymentType           = addressType === ADDRESS_TYPE.ENTERPRISE_KEY
    ? CREDENTIAL_TYPE.KEY
    : CREDENTIAL_TYPE.SCRIPT

  const address               = createEnterpriseAddress(
    addressType,
    networkId,
    attachBytes(createCredential(paymentType, paymentHash), { bytes: bytes.subarray(1, 29) }),
    additionalBytes
  )

  return attachBytes(address, bytes)
}

export const decodeRewardAddress = (
  bytes:                      Buffer,
  networkId:                  NetworkId,
  addressType:                AddressType
): RewardAddress => {

  if (bytes.length < 29) {

    console.error('Reward address bytes:', bytes.toString('hex'))

    throw new Error(`Invalid reward address length: expected 29 bytes, got ${bytes.length}`)
  }

  const stakeHash             = decodeHashNoNull(bytes.subarray(1, 29))

  // Edge case: Save additional bytes if present, edge case where a reward address has extra bytes
  let additionalBytes: AdditionalBytes | undefined = undefined

  if (bytes.length > 29) {

    console.error('Reward address bytes:', bytes.length, bytes.toString('hex'))

    additionalBytes           = decodeHashNoNull(bytes.subarray(29))
  }

  const stakeType             = addressType === ADDRESS_TYPE.REWARD_KEY
    ? CREDENTIAL_TYPE.KEY
    : CREDENTIAL_TYPE.SCRIPT

  const address               = createRewardAddress(
    addressType,
    networkId,
    attachBytes(createCredential(stakeType, stakeHash), { bytes: bytes.subarray(1, 29) }),
    additionalBytes
  )

  return attachBytes(address, bytes)
}

export const decodePointerAddress = (
  bytes:                      Buffer,
  networkId:                  NetworkId,
  addressType:                AddressType
): PointerAddress => {

  if (bytes.length < 32) { // 29 + at least 1 byte for each pointer field

    console.error('Pointer address bytes:', bytes.toString('hex'))

    throw new Error(`Invalid pointer address length: expected at least 33 bytes, got ${bytes.length}`)
  }

  const paymentHash           = decodeHashNoNull(bytes.subarray(1, 29))
  const paymentType           = addressType === ADDRESS_TYPE.POINTER_KEY
    ? CREDENTIAL_TYPE.KEY
    : CREDENTIAL_TYPE.SCRIPT

  // Decode variable-length pointer fields
  let offset                  = 29
  const slotVarIntLength      = getVariableIntLength(bytes, offset)
  const slot                  = decodeVariableInt(bytes, offset)
  const slotRaw               = bytes.subarray(offset, offset + slotVarIntLength).toString('hex')
  offset                      += slotVarIntLength

  const txIndexVarIntLength   = getVariableIntLength(bytes, offset)
  const txIndex               = decodeVariableInt(bytes, offset)
  const txIndexRaw            = bytes.subarray(offset, offset + txIndexVarIntLength).toString('hex')
  offset                      += txIndexVarIntLength

  const certIndexVarIntLength = getVariableIntLength(bytes, offset)
  const certIndex             = decodeVariableInt(bytes, offset)
  const certIndexRaw          = bytes.subarray(offset, offset + certIndexVarIntLength).toString('hex')

  const address               = createPointerAddress(
    addressType,
    networkId,
    attachBytes(createCredential(paymentType, paymentHash), { bytes: bytes.subarray(1, 29) }),
    slot,
    txIndex,
    certIndex,
    slotRaw,
    txIndexRaw,
    certIndexRaw
  )

  return attachBytes(address, bytes)
}

export const decodeByronAddress = (
  bytes:                      Buffer,
  _networkId?:                NetworkId
): ByronAddress => {

  // Retain the legacy argument for callers; the embedded attributes determine the network.
  const { networkId }         = decodeByronAddressNetwork(bytes)
  const addressBytes          = decodeHashNoNull(bytes)

  return attachBytes(createByronAddress(
    ADDRESS_TYPE.BYRON,
    networkId,
    addressBytes
  ), bytes)
}

export const decodeVariableInt = (
  bytes:                      Buffer,
  offset:                     number
): CborNumber => {

  let result                  = 0
  let shift                   = 0

  for (let i = offset; i < bytes.length; i++) {
    const byte                = bytes[i] as number
    result                    |= (byte & 0x7f) << shift

    if ((byte & 0x80) === 0) {

      return cn(result)
    }

    shift                     += 7
  }

  throw new Error('Invalid variable-length integer')
}

export const getVariableIntLength = (
  bytes:                      Buffer,
  offset:                     number
): number => {

  for (let i = offset; i < bytes.length; i++) {

    const byte                = bytes[i] as number

    if ((byte & 0x80) === 0) {

      return i - offset + 1
    }
  }

  throw new Error('Invalid variable-length integer')
}

// [transaction_id, index]
export const decodeTransactionInput = (
  inputArray:                 EncodedTransactionInput
): TransactionInput => {

  const transactionId         = decodeHashNoNull(inputArray[0])
  const index                 =  inputArray[1] as UInt2

  const input                 = createTransactionInput(transactionId.toString(), index)

  if (transactionId.additionalInfo !== undefined && transactionId.additionalInfo > 24) {

    input.transactionIdAdditionalInfo = transactionId.additionalInfo
  }

  updateEncodingInfo(input, inputArray)

  return input
}

// set<a0> = #6.258([* a0])/ [* a0]
export const decodeTransactionInputs = (
  inputs:                     EncodedTransactionInputSet | undefined
): TransactionInputs | undefined => {

  if (!inputs)                { return undefined }

  return decodeArray(inputs, (input: EncodedTransactionInput) => decodeTransactionInput(input))
}

// data                       = #6.24(bytes .cbor plutus_data)
// datum_option               = [0, hash32 // 1, data]
export const decodeDatum      = (datum: EncodedDatum | undefined): Datum | undefined =>
  decodeTypedTuple(decodeDatumFields(datum), datum)

const decodeDatumFields       = (
  datum:                      EncodedDatum | undefined
): Datum | undefined => {

  if (!datum)                 { return undefined }

  const t                     = datum[0]

  if (t.eq(DATUM.HASH))   { return attachBytes(createDatumHash(decodeHashNoNull(datum[1] as Buffer)), datum) }
  if (t.eq(DATUM.INLINE)) {

    const _tag                = datum[1] as CborTag

    const decoded             = attachBytes(createInlineDatum(decodeHashNoNull(_tag.value as Buffer), _tag.additionalInfo), datum)

    if (_tag.tag.additionalInfo !== undefined && _tag.tag.additionalInfo > 24) { decoded.tagAdditionalInfo = _tag.tag.additionalInfo }

    return decoded
  } // tag 24

  return undefined
}

// script = [0, native_script // 1, plutus_v1_script // 2, plutus_v2_script // 3, plutus_v3_script // 4, plutus_v4_script]
// script_ref = #6.24(bytes .cbor script)
export const decodeScriptRef  = (
  scriptRefTag:               EncodedScriptCborTag | undefined
): ScriptRef | undefined => {

  if (!scriptRefTag)          { return undefined }

  const decoded               = attachBytes(createScriptRef(decodeHashNoNull(scriptRefTag.value), scriptRefTag.additionalInfo), scriptRefTag)

  if (scriptRefTag.tag.additionalInfo !== undefined && scriptRefTag.tag.additionalInfo > 24) { decoded.tagAdditionalInfo = scriptRefTag.tag.additionalInfo }

  return decoded
}

export const decodeMaybeTransactionOutput = (
  output:                     EncodedTransactionOutput
): TransactionOutput | undefined => {

  if (!output)                { return undefined }

  return decodeTransactionOutput(output)
}

// Shelley:
// coin                       = uint
// transaction_output         = [address, amount : coin]
//
// Alonzo:
// coin                       = uint
// value                      = coin/ [coin, multiasset<uint>]
// transaction_output         = [address, amount : value, ? datum_hash : hash32]
//
// Babbage+:
// datum_option               = [0, hash32// 1, data]
// babbage_transaction_output = {0 : address, 1 : value, ? 2 : datum_option, ? 3 : script_ref}
// transaction_output         = alonzo_transaction_output / babbage_transaction_output
export const decodeTransactionOutput = (
  output:                     EncodedTransactionOutput
): TransactionOutput => {

  if (!output)                { throw new Error('Decoded transaction output is undefined') }

  let address:                Address     | undefined = undefined
  let value:                  Value       | undefined = undefined
  let datum:                  Datum       | undefined = undefined
  let scriptRef:              ScriptRef   | undefined = undefined

  let _output: TransactionOutput | undefined = undefined

  if (isCborMap(output)) { // babbage_transaction_output

    for (const [ k, v ] of output) {

      if (!isCborNumber(k))   { throw new Error('Invalid transaction output key') }

           if (k.eq(OUTPUT_MAP_KEY.ADDRESS))    { address    =   decodeAddress(v as EncodedAddress) }
      else if (k.eq(OUTPUT_MAP_KEY.VALUE))      { value      =     decodeValue(v as EncodedValue) }
      else if (k.eq(OUTPUT_MAP_KEY.DATUM))      { datum      =     decodeDatum(v as EncodedDatum) }
      else if (k.eq(OUTPUT_MAP_KEY.SCRIPT_REF)) { scriptRef  = decodeScriptRef(v as EncodedScriptCborTag)  }
    }

    if (!address)             { throw new Error('Invalid transaction output: missing address') }
    if (!value)               { throw new Error('Invalid transaction output: missing value') }

    _output                   = createTransactionOutput(address, value, datum, scriptRef)

    updateEncodingInfo(_output, output as CborMap)

  } else if (isCborArray(output)) { // alonzo or shelley

    address                   =     decodeAddress(output[0] as EncodedAddress)
    value                     =       decodeValue(output[1] as EncodedValue)

    // Alonzo: datum_hash at index 2 (raw bytes)
    if (output.length > 2 && output[2]) {

      const hash              = decodeHashNoNull(output[2] as Buffer)

      datum                   = attachBytes(createDatumHash(hash.toString()), output[2])

      if (hash.additionalInfo !== undefined && hash.additionalInfo > 24) { datum.hashAdditionalInfo = hash.additionalInfo }
    }

    if (!address)             { throw new Error('Invalid transaction output: missing address') }
    if (!value)               { throw new Error('Invalid transaction output: missing amount') }

    _output                   = createTransactionOutput(address, value, datum)

    updateEncodingInfo(_output, output as CborArray)
  }

  if (!_output)               { throw new Error('Failed to decode transaction output') }

  return _output
}

export const decodeTransactionOutputs = (
  outputs:                    EncodedTransactionOutputs | undefined
): TransactionOutputs | undefined => {

  if (!outputs)               { return undefined }

  return decodeArray(outputs, (output: EncodedTransactionOutput) => decodeTransactionOutput(output))
}

// script = [0, native_script // 1, plutus_v1_script // 2, plutus_v2_script // 3, plutus_v3_script // 4, plutus_v4_script]
// script_ref = #6.24(bytes .cbor script)
// export const decodeScriptRef = (
//   scriptData:                    EncodedScriptRef | undefined
// ): ScriptRef | undefined => {
//
//   if (!scriptData)            { return undefined }
//
//   let tag: CborTagType | undefined
//
//   if (isCborTag(scriptData)) { // tag 24
//
//     tag                       = scriptData.tag              as CborTagType
//     const embeddedCbor        = getCborTagValue(scriptData) as Buffer
//     scriptData                = decodeCbor(embeddedCbor)    as CborArray
//   }
//
//   const languageTag           =               scriptData[0] as ScriptLanguage
//   const scriptRef             =    decodeHash(scriptData[1] as CborBytes)
//
//   if (languageTag < 0 || languageTag > 4) {
//
//     throw new Error(`Unknown script language tag: ${languageTag}`)
//   }
//
//   if (!scriptRef)             { throw new Error('Invalid script reference hash') }
//
//   return createScriptRef(languageTag, scriptRef, tag)
// }

export const decodeSerializedScript = (script: EncodedScript): SerializedScript =>
  decodeSerializedScriptValue(script, decodeNativeScript, decodeHashNoNull)

// transaction_witness_set    = { ..., ? 1 : nonempty_set<native_script>, ...}
// alonzo_auxiliary_data      = #6.259( { ..., ? 1 : [* native_script], ... } )
//
// native_script =
//   [  script_pubkey
//     // script_all
//     // script_any
//     // script_n_of_k
//     // invalid_before
//     // invalid_hereafter
//   ]
export const decodeNativeScript = (nativeScript: EncodedNativeScript): NativeScript => decodeNativeScriptTree<NativeScript>(
  nativeScript,
  script => {

    const t                   = script[0] as NativeScriptType

         if (t.eq(NATIVE_SCRIPT_TYPE.SCRIPT_PUBKEY))        { return decodeScriptPubkey(script as EncodedScriptPubkey) }
    else if (t.eq(NATIVE_SCRIPT_TYPE.INVALID_BEFORE))       { return decodeInvalidBefore(script as EncodedInvalidBefore) }
    else if (t.eq(NATIVE_SCRIPT_TYPE.INVALID_HEREAFTER))    { return decodeInvalidHereafter(script as EncodedInvalidHereafter) }
    else if (t.eq(NATIVE_SCRIPT_TYPE.SCRIPT_REQUIRE_GUARD)) { return decodeScriptRequireGuard(script as EncodedScriptRequireGuard) }

    throw new Error(`Unknown native script type: ${t}`)
  },
  (script, children) => {

    const t                   = script[0] as NativeScriptType

    if (t.eq(NATIVE_SCRIPT_TYPE.SCRIPT_ALL)) { return createScriptAll(children) }
    if (t.eq(NATIVE_SCRIPT_TYPE.SCRIPT_ANY)) { return createScriptAny(children) }

    return createScriptNOfK((script as EncodedScriptNofK)[1], children)
  }
)

// script_pubkey              = (0, addr_keyhash)
// script_all                 = (1, [* native_script])
// script_any                 = (2, [* native_script])
// script_n_of_k              = (3, n : int64, [* native_script])
// invalid_before             = (4, slot_no)
// invalid_hereafter          = (5, slot_no)
// script_require_guard       = (6, credential) (Dijkstra+)
const decodeScriptPubkey      = (script: EncodedScriptPubkey):       ScriptPubkey =>{

  const keyHash               = decodeHash(script[1])

  if (!keyHash)               { throw new Error('Invalid ScriptPubkey: missing keyHash') }

  return createScriptPubkey(keyHash)
}
const decodeInvalidBefore     = (script: EncodedInvalidBefore):      InvalidBefore => {

  return createInvalidBefore(script[1] as SlotNo)
}
const decodeInvalidHereafter  = (script: EncodedInvalidHereafter):   InvalidHereafter => {

  return createInvalidHereafter(script[1] as SlotNo)
}
const decodeScriptRequireGuard= (script: EncodedScriptRequireGuard): ScriptRequireGuard => {

  return createScriptRequireGuard(decodeCredential(script[1]))
}

// plutus_data =
// +   #6.121([* plutus_data])
// + / #6.122([* plutus_data])
// + / #6.123([* plutus_data])
// + / #6.124([* plutus_data])
// + / #6.125([* plutus_data])
// + / #6.126([* plutus_data])
// + / #6.127([* plutus_data])
//   / #6.102([uint, [* plutus_data]])
// + / #6.2(bounded_bytes)
// + / #6.3(bounded_bytes)
//   / int
//   / bounded_bytes
//   / {* plutus_data => plutus_data}
//   / [* plutus_data]
export const decodePlutusData = (data: EncodedPlutusData): PlutusData => decodeNestedData<PlutusData>(data, {
  list:                       createPlutusList,
  map:                        createPlutusMap,
  constr:                     createPlutusConstr,
  leaf: value => {

    if (isCborTag(value)) {

      const tag               = value.tag
      const bytes             = value.value

      if (isCborByteString(bytes)) {

        return decodePlutusChunks(createPlutusBytes(decodeHashNoNull(Buffer.concat(bytes.chunks)), undefined, tag), bytes.chunks)
      }

      return createPlutusBytes(decodeHashNoNull(bytes as Buffer), undefined, tag)
    }

    if (isCborNumber(value))  { return attachBytes(createPlutusInteger(value as Int64), value) }
    if (isCborBuffer(value))  { return createPlutusBytes(decodeHashNoNull(value)) }
    if (isCborByteString(value)) {

      return decodePlutusChunks(createPlutusBytes(decodeHashNoNull(Buffer.concat(value.chunks))), value.chunks)
    }

    throw new Error(`Decode Unknown PlutusData type: ${typeof value}`)
  }
})

export const decodeAuxiliaryDataHash = (
  decoded:                    EncodedAuxDataHash | undefined
): AuxiliaryDataHash | undefined => {

  if (!decoded)               { return undefined }

  return decodeHashNoNull(decoded)
}

export const decodeScriptDataHash = (
  decoded:                    EncodedScriptDataHash | undefined
): ScriptDataHash | undefined => {

  if (!decoded)               { return undefined }

  return decodeHashNoNull(decoded)
}

// nonempty_set<a0>           = #6.258([+ a0])/ [+ a0]
// nonempty_oset<a0>          = #6.258([+ a0])/ [+ a0]
// required_signers           = [* addr_keyhash]
// required_signers           = nonempty_set<addr_keyhash>
// guards                     = nonempty_set<addr_keyhash>/ nonempty_oset<credential>
export const decodeGuards     = (
  guards:                     EncodedGuards | undefined
): CborArray<Credential> | undefined => {

  if (!guards)                { return undefined }

  return decodeArray(guards,

    (item: EncodedAddrKeyHash | EncodedCredential): Credential => {

      // Conway:   required_signers is a set of hashes
      // Dijkstra:           guards is a set of full credentials
      if (isCborArray(item)) {

        return decodeCredential(item)
      }

      return attachBytes(createCredential(CREDENTIAL_TYPE.KEY, decodeHashNoNull(item), true), item)
    }
  )
}

export const decodeNetworkId = (
  networkId:                 EncodedNetworkId | undefined
): NetworkId | undefined => {

  if (networkId === undefined) { return undefined }

  return networkId.toNumber() as NetworkId
}

const getTxBodyField          = <T>(
  txBody:                     EncodedTransactionBody | EncodedSubTransactionBody,
  key:                        TransactionBodyMapKey  | SubTransactionBodyMapKey
): T | undefined => {

  for (const item of txBody) {

    if (!item || item.length !== 2) { continue }

    if (item[0].eq(key)) {

      return item[1] as T
    }
  }

  return undefined
}

export const decodeTransactionBody = (
  txBody:                     EncodedTransactionBody
): TransactionBody => {

  const inputs                =                                    decodeTransactionInputs(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.INPUTS)                             as EncodedTransactionInputSet)      // Field 0: inputs
  const outputs               =                                   decodeTransactionOutputs(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.OUTPUTS)                            as EncodedTransactionOutputs)       // Field 1: outputs
  const fee                   =                                                           (getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.FEE)                                as EncodedCoin)                     // Field 2: fee

  if (!inputs || !outputs || fee === undefined) { throw new Error('Transaction body must contain inputs, outputs, and fee') }

  const _txBody               = createTransactionBody(inputs, outputs, fee)

  setTransactionBodyTTL(                    _txBody,                                       getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.TTL)                                as SlotNo)                          // Field 3: ttl
  setTransactionBodyCertificates(           _txBody,                    decodeCertificates(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.CERTIFICATES)                       as EncodedCertificateSet))          // Field 4: certificates - Can be an empty array
  setTransactionBodyWithdrawals(            _txBody,                     decodeWithdrawals(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.WITHDRAWALS)                        as EncodedWithdrawals))             // Field 5: withdrawals
  setTransactionBodyUpdate(                 _txBody,                          decodeUpdate(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.UPDATE)                             as EncodedUpdate))                  // Field 6: update - removed in Conway
  setTransactionBodyAuxiliaryDataHash(      _txBody,               decodeAuxiliaryDataHash(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.AUXILIARY_DATA_HASH)                as EncodedAuxDataHash))             // Field 7: auxiliary_data_hash
  setTransactionBodyValidityIntervalStart(  _txBody,                                       getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.VALIDITY_INTERVAL_START)            as SlotNo)                          // Field 8: validity_interval_start
  setTransactionBodyMint(                   _txBody,                            decodeMint(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.MINT)                               as EncodedMint))                    // Field 9: mint (multi-asset only, no coin)
  // 10 skipped key in alonzo.cddl
  setTransactionBodyScriptDataHash(         _txBody,                  decodeScriptDataHash(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.SCRIPT_DATA_HASH)                   as EncodedScriptDataHash))          // Field 11: script_data_hash
  // 12 skipped key in alonzo.cddl
  setTransactionBodyCollateral(             _txBody,               decodeTransactionInputs(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.COLLATERAL_INPUTS)                  as EncodedTransactionInputSet))     // Field 13: collateral
  setTransactionBodyGuards(                 _txBody,                          decodeGuards(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.GUARDS)                             as EncodedGuards))                  // Field 14: required_signers/guards

  const networkId             = getTxBodyField<EncodedNetworkId>(txBody, TRANSACTION_BODY_MAP_KEY.NETWORK_ID)

  setTransactionBodyNetworkId(_txBody, decodeNetworkId(networkId))

  if (networkId?.additionalInfo !== undefined && networkId.additionalInfo >= 24) { _txBody.networkIdAdditionalInfo = networkId.additionalInfo }

  setTransactionBodyCollateralReturn(       _txBody,          decodeMaybeTransactionOutput(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.COLLATERAL_OUTPUT)                  as EncodedTransactionOutput))       // Field 16: collateral_return (Babbage+)
  setTransactionBodyTotalCollateral(        _txBody,                                      (getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.TOTAL_COLLATERAL)                   as EncodedCoin))                    // Field 17: total_collateral (Babbage+)
  setTransactionBodyReferenceInputs(        _txBody,               decodeTransactionInputs(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.REFERENCE_INPUTS)                   as EncodedTransactionInputSet))     // Field 18: reference_inputs (Babbage+)
  setTransactionBodyVotingProcedures(       _txBody,                decodeVotingProcedures(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.VOTING_PROCEDURES)                  as EncodedVotingProcedures))        // Field 19: voting_procedures (Conway)
  setTransactionBodyProposalProcedures(     _txBody,              decodeProposalProcedures(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.PROPOSAL_PROCEDURES)                as EncodedProposalProcedures))      // Field 20: proposal_procedures (Conway)
  setTransactionBodyCurrentTreasuryValue(   _txBody,                                      (getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.CURRENT_TREASURY_VALUE)             as EncodedCoin))                    // Field 21: current treasury value (Conway)
  setTransactionBodyTreasuryDonation(       _txBody,                                      (getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.TREASURY_DONATION)                  as EncodedPositiveCoin))            // Field 22: treasury_donation (Conway)
  setTransactionBodySubTransactions(        _txBody,                 decodeSubTransactions(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.SUB_TRANSACTIONS)                   as EncodedSubTransactions))         // Field 23: sub_transactions (Dijkstra)
  setTransactionBodyRequiredTopLevelGuards( _txBody,          decodeRequiredTopLevelGuards(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS)          as EncodedRequiredTopLevelGuards))  // Field 24: required_top_level_guards (Dijkstra)
  setTransactionBodyDirectDeposits(         _txBody,                  decodeDirectDeposits(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.DIRECT_DEPOSITS)                    as EncodedWithdrawals))             // Field 25: direct_deposits (Dijkstra)
  setTransactionBodyAccountBalanceIntervals(_txBody,         decodeAccountBalanceIntervals(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.ACCOUNT_BALANCE_INTERVALS)          as EncodedAccountBalanceIntervals)) // Field 26: account_balance_intervals (Dijkstra)
  setTransactionBodyStartingAccountBalanceIntervals(_txBody, decodeAccountBalanceIntervals(getTxBodyField(txBody, TRANSACTION_BODY_MAP_KEY.STARTING_ACCOUNT_BALANCE_INTERVALS) as EncodedAccountBalanceIntervals)) // Field 27: starting_account_balance_intervals (Dijkstra)

  updateEncodingInfo(_txBody, txBody as CborMap)

  return _txBody
}

export const decodeSubTransactionBody = (
  txBody:                     EncodedSubTransactionBody
): SubTransactionBody => {

  const inputs                =                              decodeTransactionInputs(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.INPUTS)                     as EncodedTransactionInputSet)     // Field 0: inputs
  const outputs               =                             decodeTransactionOutputs(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.OUTPUTS)                    as EncodedTransactionOutputs)      // Field 1: outputs
  // const fee                =                                                     (getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.FEE)                        as EncodedCoin)                    // Field 2: fee

  if (!inputs || !outputs)    { throw new Error('Transaction body must contain inputs, outputs, and fee') }

  const _txBody               = createSubTransactionBody(inputs, outputs)

  setTransactionBodyTTL(                      _txBody,                               getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.TTL)                        as SlotNo)                         // Field 3: ttl
  setTransactionBodyCertificates(             _txBody,            decodeCertificates(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.CERTIFICATES)               as EncodedCertificateSet))         // Field 4: certificates - Can be an empty array
  setTransactionBodyWithdrawals(              _txBody,             decodeWithdrawals(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.WITHDRAWALS)                as EncodedWithdrawals))            // Field 5: withdrawals
  // setTransactionBodyUpdate(                _txBody,                  decodeUpdate(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.UPDATE)                     as EncodedUpdate))                 // Field 6: update - removed in Conway
  setTransactionBodyAuxiliaryDataHash(        _txBody,       decodeAuxiliaryDataHash(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.AUXILIARY_DATA_HASH)        as EncodedAuxDataHash))            // Field 7: auxiliary_data_hash
  setTransactionBodyValidityIntervalStart(    _txBody,                               getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.VALIDITY_INTERVAL_START)    as SlotNo)                         // Field 8: validity_interval_start
  setTransactionBodyMint(                     _txBody,                    decodeMint(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.MINT)                       as EncodedMint))                   // Field 9: mint (multi-asset only, no coin)
  // 10 skipped key in alonzo.cddl
  setTransactionBodyScriptDataHash(           _txBody,          decodeScriptDataHash(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.SCRIPT_DATA_HASH)           as EncodedScriptDataHash))         // Field 11: script_data_hash
  // 12 skipped key in alonzo.cddl
  // setTransactionBodyCollateral(            _txBody,       decodeTransactionInputs(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.COLLATERAL_INPUTS)          as EncodedTransactionInputSet))    // Field 13: collateral
  setTransactionBodyGuards(                   _txBody,                  decodeGuards(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.GUARDS)                     as EncodedGuards))                 // Field 14: required_signers/guards
  const networkId             = getTxBodyField<EncodedNetworkId>(txBody, SUB_TRANSACTION_BODY_MAP_KEY.NETWORK_ID)

  setTransactionBodyNetworkId(_txBody, decodeNetworkId(networkId))

  if (networkId?.additionalInfo !== undefined && networkId.additionalInfo >= 24) { _txBody.networkIdAdditionalInfo = networkId.additionalInfo }

  // setTransactionBodyCollateralReturn(      _txBody,  decodeMaybeTransactionOutput(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.COLLATERAL_OUTPUT)          as EncodedTransactionOutput))      // Field 16: collateral_return (Babbage+)
  // setTransactionBodyTotalCollateral(       _txBody,        toBigStringOrUndefined(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.TOTAL_COLLATERAL)           as EncodedCoin))                   // Field 17: total_collateral (Babbage+)
  setTransactionBodyReferenceInputs(          _txBody,       decodeTransactionInputs(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.REFERENCE_INPUTS)           as EncodedTransactionInputSet))    // Field 18: reference_inputs (Babbage+)
  setTransactionBodyVotingProcedures(         _txBody,        decodeVotingProcedures(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.VOTING_PROCEDURES)          as EncodedVotingProcedures))       // Field 19: voting_procedures (Conway)
  setTransactionBodyProposalProcedures(       _txBody,      decodeProposalProcedures(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.PROPOSAL_PROCEDURES)        as EncodedProposalProcedures))     // Field 20: proposal_procedures (Conway)
  setTransactionBodyCurrentTreasuryValue(     _txBody,                              (getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.CURRENT_TREASURY_VALUE)     as EncodedCoin))                   // Field 21: current treasury value (Conway)
  setTransactionBodyTreasuryDonation(         _txBody,                              (getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.TREASURY_DONATION)          as EncodedPositiveCoin))           // Field 22: treasury_donation (Conway)
  // setTransactionBodySubTransactions(       _txBody,         decodeSubTransactions(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.SUB_TRANSACTIONS)           as EncodedSubTransactions))        // Field 23: sub_transactions (Dijkstra)
  setSubTransactionBodyRequiredTopLevelGuards(_txBody,  decodeRequiredTopLevelGuards(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS)  as EncodedRequiredTopLevelGuards)) // Field 24: required_top_level_guards (Dijkstra)
  setTransactionBodyDirectDeposits(           _txBody,          decodeDirectDeposits(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.DIRECT_DEPOSITS)            as EncodedDirectDeposits))         // Field 25: direct_deposits (Dijkstra)
  setTransactionBodyAccountBalanceIntervals(  _txBody, decodeAccountBalanceIntervals(getTxBodyField(txBody, SUB_TRANSACTION_BODY_MAP_KEY.ACCOUNT_BALANCE_INTERVALS) as EncodedAccountBalanceIntervals)) // Field 26: account_balance_intervals (Dijkstra)

  updateEncodingInfo(_txBody, txBody as CborMap)

  return _txBody
}

export const decodeVKeyWitness = (
  witness:                    EncodedVKeyWitness
): VKeyWitness => {

  if (!witness)               { throw new Error('Invalid VKeyWitness: null or undefined') }

  const vkey                  = decodeHashNoNull(witness[0] as EncodedVKey)
  const signature             = decodeHashNoNull(witness[1] as EncodedSignature)

  if (!vkey)                  { throw new Error('Invalid VKeyWitness: unable to decode vkey') }
  if (!signature)             { throw new Error('Invalid VKeyWitness: unable to decode signature') }

  return decodeTuple(attachBytes(createVKeyWitness(vkey, signature), witness), witness)
}

export const decodeBootstrapWitness = (
  witness:                    EncodedBootstrapWitness
): BootstrapWitness => {

  if (!witness)               { throw new Error('Invalid BootstrapWitness: null or undefined') }

  const publicKey             = decodeHashNoNull(witness[0] as EncodedVKey)
  const signature             = decodeHashNoNull(witness[1] as EncodedSignature)
  const chainCode             = decodeHashNoNull(witness[2] as EncodedChainCode)
  const attributes            = decodeHashNoNull(witness[3] as EncodedAttributes)

  if (!publicKey)             { throw new Error('Invalid BootstrapWitness: unable to decode publicKey') }
  if (!signature)             { throw new Error('Invalid BootstrapWitness: unable to decode signature') }
  if (!chainCode)             { throw new Error('Invalid BootstrapWitness: unable to decode chainCode') }
  if (!attributes)            { throw new Error('Invalid BootstrapWitness: unable to decode attributes') }

  return decodeTuple(attachBytes(createBootstrapWitness(publicKey, signature, chainCode, attributes), witness), witness)
}

export const decodeRedeemerFlatArray = (
  redeemerArray:              EncodedRedeemerFlat,
): Redeemer => {

  return decodeTuple(attachBytes(createRedeemer(
                     redeemerArray[0] as RedeemerTag,
                     redeemerArray[1] as UInt4,
    decodePlutusData(redeemerArray[2] as EncodedPlutusData),
       decodeExUnits(redeemerArray[3] as EncodedExUnits)
  ), redeemerArray), redeemerArray)
}

export const decodeRedeemerMapArray = (
  redeemer:                   [ EncodedRedeemerKey, EncodedRedeemerValue ],
): Redeemer => {

  // [ [ tag, index ], [ data, exUnits ] ]
  return decodeRedeemerEncoding(attachBytes(createRedeemer(
                     redeemer[0][0] as RedeemerTag,
                     redeemer[0][1] as UInt4,
    decodePlutusData(redeemer[1][0] as EncodedPlutusData),
       decodeExUnits(redeemer[1][1] as EncodedExUnits)
  ), redeemer), redeemer)
}

// Alonzo/Babbage
//
// redeemer  = [tag : redeemer_tag, index : uint, data : plutus_data, ex_units : ex_units]
// redeemers = [* redeemer]
//
// ; 0: spend
// ; 1: mint
// ; 2: cert
// ; 3: reward
// redeemer_tag = 0/ 1/ 2/ 3
//
// Conway
//
// ; Flat Array support is included for backwards compatibility and
// ; will be removed in the next era. It is recommended for tools to
// ; adopt using a Map instead of Array going forward.
// redeemers =
//   [ + [tag : redeemer_tag, index : uint, data : plutus_data, ex_units : ex_units] ]
// / { + [tag : redeemer_tag, index : uint .size 4] => [data : plutus_data, ex_units : ex_units] }
//
// ; 0: spend
// ; 1: mint
// ; 2: cert
// ; 3: reward
// ; 4: voting
// ; 5: proposing
// redeemer_tag = 0/ 1/ 2/ 3/ 4/ 5
//
// Dijkstra
//
// redeemers =
//   { + [tag : redeemer_tag, index : uint .size 4] => [data : plutus_data, ex_units : ex_units] }
//
// ; 0: spend
// ; 1: mint
// ; 2: cert
// ; 3: reward
// ; 4: voting
// ; 5: proposing
// ; 6: guarding
// redeemer_tag = 0/ 1/ 2/ 3/ 4/ 5/ 6
export const decodeRedeemers = (
  decoded:                    EncodedRedeemers
): CborArray<Redeemer> => {

  // Conway/Dijkstra format: Map { [tag, index] => [data, ex_units] }
  if (isCborMap(decoded)) {

    return decodeArray(decoded, decodeRedeemerMapArray)
  }

  // Explicit false distinguishes decoded legacy arrays from newly authored
  // redeemers, whose default Conway representation remains a map.
  const redeemers             = decodeArray(decoded, decodeRedeemerFlatArray)

  redeemers.isMap              = false

  return redeemers
}

export const decodeTransactionWitnessSet = (
  witnessSet:                 EncodedTransactionWitnessSet
): TransactionWitnessSet => {

  const _witnessSet           = createTransactionWitnessSet()

  updateEncodingInfo(_witnessSet, witnessSet as CborMap)

  for (const witness of witnessSet) {

    if (!Array.isArray(witness) || witness.length !== 2) {

      throw new Error('Invalid TransactionWitnessSet: expected key-value pair arrays')
    }

    const k                   = witness[0] as WitnessSetMapKey
    const v                   = witness[1] as CborValue

         if (k.eq(WITNESS_SET_MAP_KEY.VKEY_WITNESS))      { _witnessSet.vKeyWitness      =     decodeArray(v as EncodedVKeyWitnessSet,      (item: EncodedVKeyWitness)      =>      decodeVKeyWitness(item) ) }
    else if (k.eq(WITNESS_SET_MAP_KEY.NATIVE_SCRIPTS))    { _witnessSet.nativeScript     =     decodeArray(v as EncodedNativeScriptSet,     (item: EncodedNativeScript)     =>     decodeNativeScript(item) ) }
    else if (k.eq(WITNESS_SET_MAP_KEY.BOOTSTRAP_WITNESS)) { _witnessSet.bootstrapWitness =     decodeArray(v as EncodedBootstrapWitnessSet, (item: EncodedBootstrapWitness) => decodeBootstrapWitness(item) ) }
    else if (k.eq(WITNESS_SET_MAP_KEY.PLUTUS_V1_SCRIPT))  { _witnessSet.plutusV1Script   =     decodeArray(v as EncodedPlutusV1ScriptSet,   (item: EncodedPlutusV1Script)   =>       decodeHashNoNull(item) ) }
    else if (k.eq(WITNESS_SET_MAP_KEY.PLUTUS_DATA))       { _witnessSet.plutusData       =     decodeArray(v as EncodedPlutusDataSet,       (item: EncodedPlutusData)       =>       decodePlutusData(item) ) }
    else if (k.eq(WITNESS_SET_MAP_KEY.REDEEMERS))         { _witnessSet.redeemers        = decodeRedeemers(v as EncodedRedeemers) }
    else if (k.eq(WITNESS_SET_MAP_KEY.PLUTUS_V2_SCRIPT))  { _witnessSet.plutusV2Script   =     decodeArray(v as EncodedPlutusV2ScriptSet,   (item: EncodedPlutusV2Script)   =>       decodeHashNoNull(item) ) }
    else if (k.eq(WITNESS_SET_MAP_KEY.PLUTUS_V3_SCRIPT))  { _witnessSet.plutusV3Script   =     decodeArray(v as EncodedPlutusV3ScriptSet,   (item: EncodedPlutusV3Script)   =>       decodeHashNoNull(item) ) }
    else if (k.eq(WITNESS_SET_MAP_KEY.PLUTUS_V4_SCRIPT))  { _witnessSet.plutusV4Script   =     decodeArray(v as EncodedPlutusV4ScriptSet,   (item: EncodedPlutusV4Script)   =>       decodeHashNoNull(item) ) }
    else {
      throw new Error(`Unknown TransactionWitnessSet field key: ${k}`)
    }
  }

  return _witnessSet
}

const decodeTransactionMetadatum = (datum: EncodedMetadatum): TransactionMetadatum => decodeNestedData<TransactionMetadatum>(datum, {
  list:                       createMetadatumList,
  map:                        createMetadatumMap,
  leaf: value => {

    if (isCborNumber(value))  { return attachBytes(createMetadatumInteger(value), value) }
    if (isCborString(value)) { return attachBytes(createMetadatumText(value), value) }
    if (isCborBuffer(value)) { return createMetadatumBytes(decodeHashAsEncodedString(value)) }

    if (isCborTextString(value)) {

      const text              = attachBytes(createMetadatumText(new CborString(value.chunks.join(''), false)), value)

      text.chunkEncoding      = value

      return text
    }

    if (isCborByteString(value)) {

      const bytes             = createMetadatumBytes(decodeHashAsEncodedString(value))

      bytes.chunkEncoding     = value

      return bytes
    }

    throw new Error(`Unknown Metadatum type: ${typeof value}`)
  }
})

const decodeTransactionMetadataMap = (
  decoded:                    EncodedMetadata
): TransactionMetadataMap => {

  return decodeMapArray(
    decoded,
    (k: TransactionMetadataMapKey) => k,
    (v: EncodedMetadatum)          => decodeTransactionMetadatum(v)
  )
}

// transaction_metadatum_label = uint .size 8
// metadata = {* transaction_metadatum_label => transaction_metadatum}
// shelley_auxiliary_data = metadata
// shelley_ma_auxiliary_data = [transaction_metadata : metadata, auxiliary_scripts : [* native_script]]
// alonzo_auxiliary_data =
//   #6.259(
//     { ? 0 : metadata
//     , ? 1 : [* native_script]
//     , ? 2 : [* plutus_v1_script]
//     , ? 3 : [* plutus_v2_script]
//     , ? 4 : [* plutus_v3_script]
//     }
//   )
// auxiliary_data = shelley_auxiliary_data/ shelley_ma_auxiliary_data/ alonzo_auxiliary_data
export const decodeAuxiliaryData = (
  data:                       EncodedAuxiliaryData | null
): AuxiliaryData | null  => {

  if (data === undefined)     { throw new Error('AuxiliaryData can\'t be undefined.') }  // Will not be encoded
  if (data === null)          { return null }       // Explicitly encoded as null

  if (isCborTag(data) && data.tag.eq(CBOR_TAG.TAG_259)) { // alonzo_auxiliary_data

    const auxMap              = data.value as EncodedAuxiliaryDataMap
    const aux                 = createAlonzoAuxiliaryData()

    updateEncodingInfo(aux, auxMap as CborMap)

    if (data.tag.additionalInfo !== undefined && data.tag.additionalInfo > 25) {

      aux.tagAdditionalInfo    = data.tag.additionalInfo
    }

    attachBytes(aux, data)

    for (const item of auxMap) {

      if (!Array.isArray(item) || item.length !== 2) {

        throw new Error('Invalid AuxiliaryData: expected key-value pair arrays')
      }

      const k                 = item[0] as AuxiliaryDataMapKey

      if (k.eq(AUXILIARY_DATA_MAP_KEY.METADATA)) {                  // Field 0: metadata

        aux.metadata          = decodeTransactionMetadataMap(item[1] as EncodedMetadata)

      } else if (k.eq(AUXILIARY_DATA_MAP_KEY.NATIVE_SCRIPTS)) {     // Field 1: native scripts

        aux.nativeScripts     = decodeArray(item[1] as CborArray<EncodedNativeScript>, decodeNativeScript)

      } else if (k.eq(AUXILIARY_DATA_MAP_KEY.PLUTUS_V1_SCRIPTS)) {  // Field 2: plutus v1 scripts

        aux.plutusV1Scripts   = decodeArray(item[1] as CborArray<EncodedPlutusV1Script>, (s: EncodedPlutusV1Script) => decodeHashNoNull(s))

      } else if (k.eq(AUXILIARY_DATA_MAP_KEY.PLUTUS_V2_SCRIPTS)) {  // Field 3: plutus v2 scripts

        aux.plutusV2Scripts   = decodeArray(item[1] as CborArray<EncodedPlutusV2Script>, (s: EncodedPlutusV2Script) => decodeHashNoNull(s))

      } else if (k.eq(AUXILIARY_DATA_MAP_KEY.PLUTUS_V3_SCRIPTS)) {  // Field 4: plutus v3 scripts

        aux.plutusV3Scripts   = decodeArray(item[1] as CborArray<EncodedPlutusV3Script>, (s: EncodedPlutusV3Script) => decodeHashNoNull(s))

      } else if (k.eq(AUXILIARY_DATA_MAP_KEY.PLUTUS_V4_SCRIPTS)) {  // Field 5: plutus v4 scripts

        aux.plutusV4Scripts   = decodeArray(item[1] as CborArray<EncodedPlutusV4Script>, (s: EncodedPlutusV4Script) => decodeHashNoNull(s))
      }
    }

    return aux

  } else  if (isCborMap(data)) {                    // shelley_auxiliary_data

    return attachBytes(createShelleyAuxiliaryData(decodeTransactionMetadataMap(data)), data)

  } else if (isCborArray(data)) {                        // shelley_ma_auxiliary_data

    const [ entries, scripts ] = data as EncodedAuxiliaryArray
    const metadata            = decodeTransactionMetadataMap(entries)
    const nativeScripts       = decodeArray(scripts, decodeNativeScript)

    const aux                 = createShelleyMaAuxiliaryData(metadata, nativeScripts)

    updateEncodingInfo(aux, data)

    return aux

  }

  // Unknown format - log for debugging
  console.error('Unknown auxiliary data format. Type:', typeof data, 'Value:', data)

  throw new Error('Unknown auxiliary data format')
}

// transaction                = [transaction_body, transaction_witness_set, transaction_metadata/ nil]
// transaction                = [transaction_body, transaction_witness_set, auxiliary_data/ nil]
// transaction                = [transaction_body, transaction_witness_set, bool, auxiliary_data/ nil]
export const decodeTransaction = (
  encodedTx:                  EncodedTransaction
): Transaction | undefined => {

  const txBody                =       decodeTransactionBody(encodedTx[0] as EncodedTransactionBody)
  const txWitnessSet          = decodeTransactionWitnessSet(encodedTx[1] as EncodedTransactionWitnessSet)

  if (!txBody || !txWitnessSet) { return undefined }

  if (encodedTx.length === 3) {

    return attachBytes(createTransaction(txBody, txWitnessSet, decodeAuxiliaryData(encodedTx[2]), undefined), encodedTx)
  }

  return attachBytes(createTransaction(txBody, txWitnessSet, decodeAuxiliaryData(encodedTx[3]), encodedTx[2]), encodedTx)
}

export const decodeSubTransaction = (
  encodedTx:                  EncodedSubTransaction
): SubTransaction | undefined => {

  const txBody                =    decodeSubTransactionBody(encodedTx[0] as EncodedSubTransactionBody)
  const txWitnessSet          = decodeTransactionWitnessSet(encodedTx[1] as EncodedTransactionWitnessSet)

  if (!txBody || !txWitnessSet) { return undefined }

  return attachBytes(createSubTransaction(txBody, txWitnessSet, decodeAuxiliaryData(encodedTx[2])), encodedTx)
}

export const decodeSubTransactions = (
  encodedTx:                  EncodedSubTransactions | undefined
): CborArray<SubTransaction> | undefined => {

  if (encodedTx === undefined) { return undefined }

  return <CborArray<SubTransaction>>decodeArray(encodedTx, (tx: EncodedSubTransaction) => decodeSubTransaction(tx))
}

export const decodeTransactionCbor = (
  txCbor:                     CborRaw | CborHex,
  options?:                   DecodeOptions
): Transaction | undefined => {

  const trackPositions        = options?.trackPositions ?? true
  const encodedTx             = decodeCbor(txCbor, { ...options, trackPositions }) as EncodedTransaction

  return decodeTransaction(encodedTx)
}

export const decodeTag24Cbor  = (
  v:                          CborValue
): CborValue | undefined => {

  if (!isCborTag(v))               { return undefined }
  if (!v.tag.eq(CBOR_TAG.TAG_24)) { return undefined }

  if (isCborBuffer(v.value)) {

    return decodeCbor(v.value, { trackPositions: true })
  }

  if (isCborByteString(v.value)) {

    return decodeCbor(Buffer.concat(v.value.chunks), { trackPositions: true })
  }

  return undefined
}

const decodeBytesAsHex        = (
  v:                          CborValue
): CborHexString | undefined => {

  if (isCborBuffer(v))        { return new CborHexString(                      v.toString('hex'), v.additionalInfo) }
  if (isCborByteString(v)) {

    const hex                 = new CborHexString(Buffer.concat(v.chunks).toString('hex'))

    hex.byteChunks            = decodeByteChunks(v.chunks)

    return hex
  }

  return undefined
}

export const decodeBytesAsHexNoNull  = (
  v:                          CborValue
): CborHexString => {

  const hex                   = decodeBytesAsHex(v)

  if (hex === undefined)      { throw new Error('Expected bytes') }

  return hex
}

const decodeByronTxIn         = (
  txIn:                       CborValue
): ByronTxIn => {

  if (!isCborArray(txIn) || txIn.length !== 2) {
    return attachBytes(createByronTxInUnknown(-1, txIn), txIn)
  }

  const typeMaybe             = txIn[0]
  if (!isCborNumber(typeMaybe)) {
    return attachBytes(createByronTxInUnknown(-1, txIn), txIn)
  }

  const type                  = typeMaybe.toNumber()

  if (type !== 0) {
    return attachBytes(createByronTxInUnknown(type, txIn[1]), txIn)
  }

  const embedded              = decodeTag24Cbor(txIn[1] as CborValue)
  if (!embedded || !isCborArray(embedded) || embedded.length !== 2) {
    return attachBytes(createByronTxInUnknown(type, txIn[1]), txIn)
  }

  const txIdMaybe             = embedded[0]
  const indexMaybe            = embedded[1]

  if (!isCborBuffer(txIdMaybe) || !isCborNumber(indexMaybe)) {
    return attachBytes(createByronTxInUnknown(type, embedded), txIn)
  }

  const txId                  = decodeHashNoNull(txIdMaybe) as TransactionHash

  return attachBytes(createByronTxInUtxo(txId, indexMaybe as UInt), txIn)
}

export const decodeByronBootstrapAddress = (
  addr:                       CborValue
): ByronBootstrapAddress | undefined => {

  if (!isCborArray(addr) || addr.length !== 2) { return undefined }

  const embedded              = decodeTag24Cbor(addr[0] as CborValue)

  if (!embedded || !isCborArray(embedded) || embedded.length !== 3) { return undefined }

  const addressIdMaybe        = embedded[0]
  const attributesMaybe       = embedded[1]
  const addressTypeMaybe      = embedded[2]

  if (!isCborBuffer(addressIdMaybe))   { return undefined }
  if (!isCborMap(attributesMaybe))     { return undefined }
  if (!isCborNumber(addressTypeMaybe)) { return undefined }

  const crcMaybe              = addr[1]
  if (!isCborNumber(crcMaybe)) { return undefined }

  const payload               = attachBytes(createByronBootstrapAddressPayload(
    decodeHashNoNull(addressIdMaybe),
    attributesMaybe,
    addressTypeMaybe as UInt
  ), embedded)

  return attachBytes(createByronBootstrapAddress(payload, crcMaybe as UInt), addr)
}

export const decodeByronTxOut = (
  txOut:                      CborValue
): ByronTxOut | undefined => {

  if (!isCborArray(txOut) || txOut.length !== 2) { return undefined }

  const address               = decodeByronBootstrapAddress(txOut[0] as CborValue)

  if (address === undefined)  { return undefined }

  const valueMaybe            = txOut[1]

  if (!isCborNumber(valueMaybe)) { return undefined }

  return attachBytes(createByronTxOut(address, valueMaybe as UInt), txOut)
}

export const decodeByronTx    = (
  tx:                         CborValue
): ByronTx | undefined => {

  if (!isCborArray(tx) || tx.length !== 3) { return undefined }

  const inputsMaybe           = tx[0]
  const outputsMaybe          = tx[1]
  const attrsMaybe            = tx[2]

  if (!isCborArray(inputsMaybe))  { return undefined }
  if (!isCborArray(outputsMaybe)) { return undefined }
  if (!isCborMap(attrsMaybe))     { return undefined }

  const inputs                = decodeArray(inputsMaybe, (i: CborValue) => decodeByronTxIn(i))
  const outputs               = createCborArray<ByronTxOut>()

  updateEncodingInfo(outputs, outputsMaybe as CborArray)

  for (const item of outputsMaybe) {

    const out                 = decodeByronTxOut(item as CborValue)
    if (out === undefined)    { return undefined }

    outputs.push(out)
  }

  return attachBytes(createByronTx(inputs, outputs, attrsMaybe), tx)
}

export const decodeByronWitness = (
  w:                          CborValue
): ByronTxWitness => {

  if (!isCborArray(w) || w.length !== 2) {

    return attachBytes(createByronTxWitnessUnknown(-1, w), w)
  }

  const typeMaybe             = w[0]

  if (!isCborNumber(typeMaybe)) {

    return attachBytes(createByronTxWitnessUnknown(-1, w), w)
  }

  const type                  = typeMaybe.toNumber()
  const payload               = w[1] as CborValue

  const embedded              = decodeTag24Cbor(payload)

  if (type === 0 || type === 2) {

    if (!embedded || !isCborArray(embedded) || embedded.length !== 2) {
      return attachBytes(createByronTxWitnessUnknown(type, payload), w)
    }

    const pkHex               = decodeBytesAsHex(embedded[0] as CborValue)
    const sigHex              = decodeBytesAsHex(embedded[1] as CborValue)

    if (pkHex === undefined || sigHex === undefined) {

      return attachBytes(createByronTxWitnessUnknown(type, embedded), w)
    }

    return attachBytes(type === 0
      ? createByronTxWitnessPk(pkHex, sigHex)
      : createByronTxWitnessRedeem(pkHex, sigHex), w)
  }

  if (type === 1) {

    if (!embedded || !isCborArray(embedded) || embedded.length !== 2) {
      return attachBytes(createByronTxWitnessUnknown(type, payload), w)
    }

    const decodeByronScript   = (s: CborValue): ByronScript | undefined => {

      if (!isCborArray(s) || s.length !== 2) { return undefined }

      const vMaybe            = s[0]
      const bMaybe            = s[1]

      if (!isCborNumber(vMaybe)) { return undefined }

      const scriptHex         = decodeBytesAsHex(bMaybe as CborValue)
      if (scriptHex === undefined) { return undefined }

      return attachBytes(createByronScript(vMaybe as UInt, scriptHex), s)
    }

    const s1                  = decodeByronScript(embedded[0] as CborValue)
    const s2                  = decodeByronScript(embedded[1] as CborValue)

    if (s1 === undefined || s2 === undefined) {
      return attachBytes(createByronTxWitnessUnknown(type, embedded), w)
    }

    return attachBytes(createByronTxWitnessScript([s1, s2]), w)
  }

  return attachBytes(createByronTxWitnessUnknown(type, payload), w)
}

export const decodeByronTxAuxCbor = (
  txCbor:                     CborRaw
): ByronTxAux | undefined => {

  const encoded               = decodeCbor(txCbor, { trackPositions: true })
  if (!isCborArray(encoded) || encoded.length !== 2) { return undefined }

  const tx                    = decodeByronTx(encoded[0] as CborValue)
  if (tx === undefined)       { return undefined }

  const witnessesMaybe        = encoded[1]
  if (!isCborArray(witnessesMaybe)) { return undefined }

  const witnesses             = decodeArray(witnessesMaybe, (w: CborValue) => decodeByronWitness(w))

  return attachBytes(createByronTxAux(tx, witnesses as CborArray<ByronTxWitness>), encoded)
}

export const decodeByronTxCbor = (
  txCbor:                     CborRaw
): ByronTx | undefined => {

  const encoded               = decodeCbor(txCbor, { trackPositions: true })

  return decodeByronTx(encoded)
}

export *                      from './types'
export { stripAttachedBytes } from './stripAttachedBytes'
export { attachBytes }        from './common'
export {
  decodeByronAddressNetwork,
}                             from './byron'
