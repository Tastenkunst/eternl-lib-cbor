import { type CborHex }       from '@eternl/primitives'

import {
  type AccountBalanceInterval,
  type AccountBalanceIntervals,
  type AccountRegistrationDelegationToDRepCertificate,
  type AccountRegistrationDelegationToStakePoolAndDRepCertificate,
  type AccountRegistrationDelegationToStakePoolCertificate,
  type AccountRegistrationDepositCertificate,
  type AccountUnregistrationDepositCertificate,
  type Address,
  type AddrKeyHash,
  type Anchor,
  type AssetMap,
  type AssetName,
  type AuxiliaryData,
  type BaseAddress,
  type BootstrapWitness,
  type ByronAddress,
  type Certificate,
  type Certificates,
  type Coin,
  type CommitteeAuthorizationCertificate,
  type CommitteeResignationCertificate,
  type CostModels,
  type Credential,
  type Datum,
  type DatumHash,
  type DelegationToDRepCertificate,
  type DelegationToStakePoolAndDRepCertificate,
  type DelegationToStakePoolCertificate,
  type DRep,
  type DRepKeyHash,
  type DRepRegistrationCertificate,
  type DRepScriptHash,
  type DRepUnregistrationCertificate,
  type DRepUpdateCertificate,
  type EnterpriseAddress,
  type GenesisHash,
  type GenesisKeyDelegationCertificate,
  type GovAction,
  type GovActionId,
  type GovActionIdHash,
  type HardForkInitiationAction,
  type InvalidBefore,
  type InvalidHereafter,
  type MoveInstantaneousRewardsCertificate,
  type MultiAsset,
  type MultiHostName,
  type NativeScript,
  type NewConstitutionAction,
  type NoConfidenceAction,
  type ParameterChangeAction,
  type PlutusConstr,
  type PlutusData,
  type PlutusList,
  type PlutusMap,
  type PlutusV1Script,
  type PlutusV2Script,
  type PlutusV3Script,
  type PlutusV4Script,
  type PointerAddress,
  type PolicyId,
  type PoolMetadata,
  type PoolRegistrationCertificate,
  type PoolRetirementCertificate,
  type ProposalProcedure,
  type ProtocolParamUpdate,
  type Quantity,
  type Redeemer,
  type Relay,
  type RewardAccount,
  type RewardAddress,
  type Script,
  type ScriptAll,
  type ScriptAny,
  type ScriptNative,
  type ScriptNOfK,
  type ScriptPlutusV1,
  type ScriptPlutusV2,
  type ScriptPlutusV3,
  type ScriptPlutusV4,
  type ScriptPubkey,
  type ScriptRequireGuard,
  type SingleHostAddr,
  type SingleHostName,
  type StakeDeregistrationCertificate,
  type StakeRegistrationCertificate,
  type SubTransaction,
  type SubTransactionBody,
  type TermLimit,
  type Transaction,
  type TransactionBody,
  type TransactionInput,
  type TransactionMetadataMap,
  type TransactionMetadatum,
  type TransactionOutput,
  type TransactionOutputs,
  type TransactionWitnessSet,
  type TreasuryWithdrawalsAction,
  type Update,
  type UpdateCommitteeAction,
  type Value,
  type VKeyWitness,
  type Voter,
  type VotingProcedure,
  type VotingProcedures,
  type Withdrawals,
}                             from '../decode'
import {
  type AccountBalanceIntervalBuffer,
  type AccountBalanceIntervalsBuffer,
  type AccountRegistrationDelegationToDRepCertificateBuffer,
  type AccountRegistrationDelegationToStakePoolAndDRepCertificateBuffer,
  type AccountRegistrationDelegationToStakePoolCertificateBuffer,
  type AccountRegistrationDepositCertificateBuffer,
  type AccountUnregistrationDepositCertificateBuffer,
  type AddressBuffer,
  type AddrKeyHashBuffer,
  type AnchorBuffer,
  type AssetMapBuffer,
  type AssetNameBuffer,
  type AuxiliaryDataBuffer,
  type BaseAddressBuffer,
  type BootstrapWitnessBuffer,
  type ByronAddressBuffer,
  type CertificateBuffer,
  type CertificatesBuffer,
  type CoinBuffer,
  type CommitteeAuthorizationCertificateBuffer,
  type CommitteeResignationCertificateBuffer,
  type CostModelsBuffer,
  type CredentialBuffer,
  type DatumBuffer,
  type DatumHashBuffer,
  type DelegationToDRepCertificateBuffer,
  type DelegationToStakePoolAndDRepCertificateBuffer,
  type DelegationToStakePoolCertificateBuffer,
  type DRepBuffer,
  type DRepKeyHashBuffer,
  type DRepRegistrationCertificateBuffer,
  type DRepScriptHashBuffer,
  type DRepUnregistrationCertificateBuffer,
  type DRepUpdateCertificateBuffer,
  type EnterpriseAddressBuffer,
  type GenesisHashBuffer,
  type GenesisKeyDelegationCertificateBuffer,
  type GovActionBuffer,
  type GovActionIdBuffer,
  type GovActionIdHashBuffer,
  type HardForkInitiationActionBuffer,
  type InvalidBeforeBuffer,
  type InvalidHereafterBuffer,
  type MoveInstantaneousRewardsCertificateBuffer,
  type MultiAssetBuffer,
  type MultiHostNameBuffer,
  type NativeScriptBuffer,
  type NewConstitutionActionBuffer,
  type NoConfidenceActionBuffer,
  type ParameterChangeActionBuffer,
  type PlutusConstrBuffer,
  type PlutusDataBuffer,
  type PlutusListBuffer,
  type PlutusMapBuffer,
  type PlutusV1ScriptBuffer,
  type PlutusV2ScriptBuffer,
  type PlutusV3ScriptBuffer,
  type PlutusV4ScriptBuffer,
  type PointerAddressBuffer,
  type PolicyIdBuffer,
  type PoolMetadataBuffer,
  type PoolRegistrationCertificateBuffer,
  type PoolRetirementCertificateBuffer,
  type ProposalProcedureBuffer,
  type ProtocolParamUpdateBuffer,
  type RedeemerBuffer,
  type RelayBuffer,
  type RewardAccountBuffer,
  type RewardAddressBuffer,
  type ScriptAllBuffer,
  type ScriptAnyBuffer,
  type ScriptBuffer,
  type ScriptNativeBuffer,
  type ScriptNOfKBuffer,
  type ScriptPlutusV1Buffer,
  type ScriptPlutusV2Buffer,
  type ScriptPlutusV3Buffer,
  type ScriptPlutusV4Buffer,
  type ScriptPubkeyBuffer,
  type ScriptRequireGuardBuffer,
  type SingleHostAddrBuffer,
  type SingleHostNameBuffer,
  type StakeDeregistrationCertificateBuffer,
  type StakeRegistrationCertificateBuffer,
  type SubTransactionBodyBuffer,
  type SubTransactionBuffer,
  type TermLimitBuffer,
  type TransactionBodyBuffer,
  type TransactionBuffer,
  type TransactionInputBuffer,
  type TransactionMetadataMapBuffer,
  type TransactionMetadatumBuffer,
  type TransactionOutputBuffer,
  type TransactionOutputsBuffer,
  type TransactionWitnessSetBuffer,
  type TreasuryWithdrawalsActionBuffer,
  type UpdateBuffer,
  type UpdateCommitteeActionBuffer,
  type ValueBuffer,
  type VKeyWitnessBuffer,
  type VoterBuffer,
  type VotingProcedureBuffer,
  type VotingProceduresBuffer,
  type WithdrawalsBuffer,
}                             from '../decode-buffer'
import {
  type SerializedScriptBuffer,
}                             from '../decode-buffer/types'
import {
  type SerializedScript,
}                             from '../decode/types'
import {
  type CborAdditionalInfo,
  type CborArray,
  type CborBuffer,
  type CborMap,
  type CborNumber,
  type CborTag,
  type CborValue,
  CborHexString,
  CborString,
  cn,
  createCborArray,
  createCborMap,
  createCborTag,
  decodeCbor,
  encodeCbor,
  encodeCborBuffer,
  isCborMap,
  isCborNumber,
  sub,
  updateEncodingInfo,
}                             from '../codec'
import {
  encodeTuple,
  encodeTypedTuple,
}                             from '../lib/tuple-encoding'
import {
  ensureTransactionOutputFormat,
  getMinimumTransactionEra,
}                             from '../validate/era'
import {
  normalizeByteStrings,
}                             from './byteStrings'
import {
  restoreNumericMapEncoding,
}                             from './encoding-info'
import {
  type EncodedAccountBalanceInterval,
  type EncodedAccountBalanceIntervals,
  type EncodedAccountRegistrationDelegationToDRepCert,
  type EncodedAccountRegistrationDelegationToStakePoolAndDRepCert,
  type EncodedAccountRegistrationDelegationToStakePoolCert,
  type EncodedAccountRegistrationDepositCert,
  type EncodedAccountUnregistrationDepositCert,
  type EncodedAnchor,
  type EncodedAssetNameMap,
  type EncodedAuxiliaryData,
  type EncodedAuxiliaryDataMap,
  type EncodedAuxiliaryScripts,
  type EncodedBootstrapWitness,
  type EncodedBootstrapWitnessSet,
  type EncodedBoundedBytes,
  type EncodedCborHexTag,
  type EncodedCertificate,
  type EncodedCertificateSet,
  type EncodedCoin,
  type EncodedCommitteeAuthorizationCert,
  type EncodedCommitteeResignationCert,
  type EncodedConstitution,
  type EncodedCostModels,
  type EncodedCredential,
  type EncodedDatum,
  type EncodedDelegationToDRepCert,
  type EncodedDelegationToStakePoolAndDRepCert,
  type EncodedDelegationToStakePoolCert,
  type EncodedDirectDeposits,
  type EncodedDrep,
  type EncodedDrepCredential,
  type EncodedDrepRegistrationCert,
  type EncodedDrepUnregistrationCert,
  type EncodedDrepUpdateCert,
  type EncodedExUnits,
  type EncodedGenesisHash,
  type EncodedGenesisKeyDelegationCert,
  type EncodedGovAction,
  type EncodedGovActionId,
  type EncodedGuards,
  type EncodedInvalidBefore,
  type EncodedInvalidHereafter,
  type EncodedMembersToAdd,
  type EncodedMembersToRemoveSet,
  type EncodedMetadata,
  type EncodedMetadataLabel,
  type EncodedMetadatum,
  type EncodedMint,
  type EncodedMIRCert,
  type EncodedMIRWithdrawalMap,
  type EncodedMultiasset,
  type EncodedMultiHostName,
  type EncodedNativeScript,
  type EncodedNativeScriptSet,
  type EncodedNetworkId,
  type EncodedNonnegativeIntervalTag,
  type EncodedPlutusData,
  type EncodedPlutusDataConstr,
  type EncodedPlutusDataConstr7to1279,
  type EncodedPlutusDataSet,
  type EncodedPlutusV1Script,
  type EncodedPlutusV1ScriptSet,
  type EncodedPlutusV2Script,
  type EncodedPlutusV2ScriptSet,
  type EncodedPlutusV3Script,
  type EncodedPlutusV3ScriptSet,
  type EncodedPlutusV4Script,
  type EncodedPlutusV4ScriptSet,
  type EncodedPoolKeyHash,
  type EncodedPoolMetadata,
  type EncodedPoolOwnersSet,
  type EncodedPoolRegistrationCert,
  type EncodedPoolRetirementCert,
  type EncodedPositiveIntervalTag,
  type EncodedProposalProcedure,
  type EncodedProposalProcedures,
  type EncodedProposedProtocolParameterUpdates,
  type EncodedProtocolParamUpdate,
  type EncodedProtocolVersion,
  type EncodedQuantity,
  type EncodedRedeemerArray,
  type EncodedRedeemerMap,
  type EncodedRedeemers,
  type EncodedRelay,
  type EncodedRequiredTopLevelGuards,
  type EncodedRewardAccount,
  type EncodedScript,
  type EncodedScriptAll,
  type EncodedScriptAny,
  type EncodedScriptNofK,
  type EncodedScriptPubkey,
  type EncodedScriptRequireGuard,
  type EncodedSingleHostAddr,
  type EncodedSingleHostName,
  type EncodedStakeCredential,
  type EncodedStakeDeregistrationCert,
  type EncodedStakeRegistrationCert,
  type EncodedSubTransaction,
  type EncodedSubTransactionBody,
  type EncodedSubTransactions,
  type EncodedTransaction,
  type EncodedTransactionAllegra,
  type EncodedTransactionAlonzo,
  type EncodedTransactionBody,
  type EncodedTransactionInput,
  type EncodedTransactionInputSet,
  type EncodedTransactionOutput,
  type EncodedTransactionOutputAlonzo,
  type EncodedTransactionOutputBabbage,
  type EncodedTransactionOutputs,
  type EncodedTransactionShelley,
  type EncodedTransactionWitnessSet,
  type EncodedUnitIntervalTag,
  type EncodedUpdate,
  type EncodedValue,
  type EncodedVKeyWitness,
  type EncodedVKeyWitnessSet,
  type EncodedVoter,
  type EncodedVotingProcedure,
  type EncodedVotingProcedures,
  type EncodedWithdrawals,
  type EpochNo,
  type Era,
  type ExUnits,
  type Int64,
  type NetworkId,
  type NonnegativeInterval,
  type PositiveInterval,
  type ProtocolVersion,
  type TagType,
  type UInt,
  type UnitInterval,
  ADDRESS_KIND,
  AUXILIARY_DATA_FORMAT,
  AUXILIARY_DATA_MAP_KEY,
  CBOR_TAG,
  CERTIFICATE_TYPE,
  CREDENTIAL_TYPE,
  DATUM,
  DREP_TYPE,
  ERA,
  ERA_ORDER,
  GOV_ACTION_TYPE,
  METADATUM_TYPE,
  NATIVE_SCRIPT_TYPE,
  NONCE_TYPE,
  OUTPUT_MAP_KEY,
  PLUTUS_DATA_TYPE,
  PROTOCOL_PARAM_UPDATE_MAP_KEY,
  RELAY_TYPE,
  SCRIPT_TYPE,
  SUB_TRANSACTION_BODY_MAP_KEY,
  SUB_TRANSACTION_BODY_MAP_KEY_ORDER,
  TRANSACTION_BODY_MAP_KEY,
  TRANSACTION_BODY_MAP_KEY_ORDER,
  WITNESS_SET_MAP_KEY,
  WITNESS_SET_MAP_KEY_ORDER,
}                             from './types'

export *                      from '../encode/types'

export interface TransactionEncodeOptions {
  targetEra?:                 Era
}

const getEraOrderIndex        = (
  era:                        Era
) => {

  const eraIndex              = ERA_ORDER.indexOf(era)

  if (eraIndex < 0) {

    throw new Error(`Unknown era: ${era}`)
  }

  return eraIndex
}

const isAtLeastEra            = (
  era:                        Era,
  minimumEra:                 Era
) => getEraOrderIndex(era) >= getEraOrderIndex(minimumEra)

export const encodeArray      = <T extends CborValue, S>(
  items:                      CborArray<S>,
  encodeItem:                 (item: S) => T
): CborArray<T> | CborTag<CborArray<T>> => {

  const arr                   = createCborArray<T>()

  updateEncodingInfo(arr, items)

  for (const item of items)   { arr.push(encodeItem(item)) }

  if (items.tag !== undefined) {

    return createCborTag(arr, items.tag)
  }

  return arr
}

export const encodeMapArray   = <T extends CborValue, S extends CborValue, K, V>(
  items:                      CborMap<K, V>,
  encodeKey:                  (  key: K, value: V) => T,
  encodeValue:                (value: V) => S
): CborMap<T, S> | CborTag<CborMap<T, S>> => {

  const map                   = createCborMap<T, S>()

  updateEncodingInfo(map, items)

  for (const [ key, value ] of items)   {

    map.push([ encodeKey(key, value), encodeValue(value) ])
  }

  if (items.tag !== undefined) {

    return createCborTag(map, items.tag)
  }

  return map
}

export const encodeHash       = (
  hashString:                 CborHexString | CborBuffer | string | undefined | null
): Buffer | null => {

  if (hashString === null)      { return null }
  if (hashString === undefined) { return null }
  if (Buffer.isBuffer(hashString)) { return hashString }

  if (hashString instanceof CborHexString) {

    const buf: CborBuffer     = Buffer.from(hashString.toString(), 'hex')

    buf.additionalInfo        = hashString.additionalInfo

    if (hashString.byteChunks !== undefined) { buf.byteChunks = hashString.byteChunks }

    return buf
  }

  return Buffer.from(hashString, 'hex')
}

export const encodeHashNoNull = (
  hashString:                 CborHexString | CborBuffer | string | undefined | null
): Buffer => {

  if (hashString === null)      { throw new Error('Hash string cannot be null') }
  if (hashString === undefined) { throw new Error('Hash string cannot be undefined') }
  if (Buffer.isBuffer(hashString)) { return hashString }

  if (hashString instanceof CborHexString) {

    const buf: CborBuffer     = Buffer.from(hashString.toString(), 'hex')

    buf.additionalInfo        = hashString.additionalInfo

    if (hashString.byteChunks !== undefined) { buf.byteChunks = hashString.byteChunks }

    return buf
  }

  return Buffer.from(hashString, 'hex')
}

export const encodeCborHexTag = (
  cbor:                       CborHexString | CborBuffer | undefined | null,
  additionalInfo?:            CborAdditionalInfo | undefined,
  tagAdditionalInfo?:         CborAdditionalInfo | undefined,
): EncodedCborHexTag => {

  if (cbor === null)          { throw new Error('Hash string cannot be null') }
  if (cbor === undefined)     { throw new Error('Hash string cannot be undefined') }

  const cborBytes             = Buffer.isBuffer(cbor)
    ? cbor
    : Buffer.from(cbor, 'hex')
  const tag                   = createCborTag(cborBytes, tagAdditionalInfo === undefined ? CBOR_TAG.TAG_24 : cn(24, tagAdditionalInfo))

  if (additionalInfo !== undefined) { tag.additionalInfo = additionalInfo }

  return tag
}

export const encodeNonnegativeInterval = (
  interval:                   NonnegativeInterval
): EncodedNonnegativeIntervalTag => {

  return <EncodedNonnegativeIntervalTag>createCborTag(
    interval,
    interval.tag ?? CBOR_TAG.TAG_30
  )
}

export const encodeUnitInterval = (
  interval:                   UnitInterval
): EncodedUnitIntervalTag => {

  return <EncodedUnitIntervalTag>createCborTag(
    interval,
    interval.tag ?? CBOR_TAG.TAG_30
  )
}

export const encodePositiveInterval = (
  interval:                   PositiveInterval
): EncodedPositiveIntervalTag => {

  return <EncodedPositiveIntervalTag>createCborTag(
    interval,
    interval.tag ?? CBOR_TAG.TAG_30
  )
}

export const encodeCostModels = (
  costModels:                 CostModels | CostModelsBuffer
): EncodedCostModels => {

  return <EncodedCostModels>encodeMapArray(costModels,

    (  key: UInt)              => key,
    (value: Int64[])           => encodeArray(
      value,
      (item: Int64)            => item
    )
  )
}

export const encodeCredential = (
  cred:                       Credential | CredentialBuffer | undefined
): EncodedCredential | undefined => {

  if (!cred)                  { return undefined }

  const hash                  = encodeHashNoNull(cred.hash) as CborBuffer

  if (cred.hashAdditionalInfo !== undefined) { hash.additionalInfo = cred.hashAdditionalInfo }
  if (cred.hashByteChunks !== undefined) { hash.byteChunks = cred.hashByteChunks }

  return encodeTuple([ cred.type, hash ] as EncodedCredential, cred)
}

export const encodeCoin       = (
  coin:                       Coin | CoinBuffer
): EncodedCoin => {

  return coin // Included additionalInfo from decoding. If this line changes, make sure to keep the value.
}

export const encodeMultiasset = (
  multiasset:                 MultiAsset | MultiAssetBuffer | undefined
): EncodedMultiasset | undefined => {

  if (!multiasset)         { return undefined }

  return <EncodedMultiasset>encodeMapArray(multiasset,

    (policyId: PolicyId | PolicyIdBuffer) => encodeHashNoNull(policyId),

    (assets: AssetMap | AssetMapBuffer) => <EncodedAssetNameMap>encodeMapArray(assets,
      (assetName: AssetName | AssetNameBuffer) => encodeHashNoNull(assetName),
      (quantity: Quantity | CoinBuffer) => encodeCoin(quantity) as EncodedQuantity
    )
  )
}

export const encodeMint       = (
  multiasset:                 MultiAsset | MultiAssetBuffer
): EncodedMint => {

  return <EncodedMint>encodeMapArray(multiasset,

    (policyId: PolicyId | PolicyIdBuffer) => encodeHashNoNull(policyId),

    (assets: AssetMap | AssetMapBuffer) => <EncodedAssetNameMap>encodeMapArray(assets,
      (assetName: AssetName | AssetNameBuffer) => encodeHashNoNull(assetName),
      (quantity: Quantity | CoinBuffer) => encodeCoin(quantity) as EncodedQuantity
    )
  )
}

// Shelley:
// coin                       = uint
//
// Alonzo:
// coin                       = uint
// value                      = coin/ [coin, multiasset<uint>]
export const encodeValue      = (value: Value | ValueBuffer): EncodedValue =>
  encodeTuple(encodeValueFields(value), value)

const encodeValueFields       = (
  value:                      Value | ValueBuffer
): EncodedValue => {

  const coin                  = encodeCoin(value.coin)

  // No multiasset: just coin
  if (!value.multiasset)      { return coin }

  return [ coin, encodeMultiasset(value.multiasset as MultiAsset | MultiAssetBuffer)! ]
}

export const encodeAnchor     = (
  anchor?:                    Anchor | AnchorBuffer | null
): EncodedAnchor | null => {

  if (!anchor)                { return null }

  const url                   = new CborString(anchor.url, false)

  url.additionalInfo          = anchor.urlAdditionalInfo

  return encodeTuple([ url, encodeHashNoNull(anchor.hash) ], anchor)
}

export const encodeAnchorNoNull = (
  anchor?:                    Anchor | AnchorBuffer | null
): EncodedAnchor => {

  if (!anchor)                { throw new Error('Anchor cannot be null') }

  return encodeAnchor(anchor)!
}

export const encodePoolMetadata = (
  metadata?:                  PoolMetadata | PoolMetadataBuffer | undefined
): EncodedPoolMetadata | null => encodeAnchor(metadata) as EncodedPoolMetadata | null

export const encodeDRep       = (drep: DRep | DRepBuffer): EncodedDrep => {

  const tuple                 = encodeTypedTuple(encodeDRepFields(drep), drep)

  if ('hashAdditionalInfo' in drep && drep.hashAdditionalInfo !== undefined) {

    (tuple[1] as CborBuffer).additionalInfo = drep.hashAdditionalInfo
  }

  if ('hashByteChunks' in drep && drep.hashByteChunks !== undefined) { (tuple[1] as CborBuffer).byteChunks = drep.hashByteChunks }

  return tuple
}

const encodeDRepFields        = (
  drep:                       DRep | DRepBuffer
): EncodedDrep => {

  const t                     = drep.type

       if (t.eq(DREP_TYPE.KEY_HASH))      { return <EncodedDrep>[ DREP_TYPE.KEY_HASH,    encodeHashNoNull((drep as DRepKeyHash | DRepKeyHashBuffer).keyHash) ] }
  else if (t.eq(DREP_TYPE.SCRIPT_HASH))   { return <EncodedDrep>[ DREP_TYPE.SCRIPT_HASH, encodeHashNoNull((drep as DRepScriptHash | DRepScriptHashBuffer).scriptHash) ] }
  else if (t.eq(DREP_TYPE.ABSTAIN))       { return <EncodedDrep>[ DREP_TYPE.ABSTAIN ] }
  else if (t.eq(DREP_TYPE.NO_CONFIDENCE)) { return <EncodedDrep>[ DREP_TYPE.NO_CONFIDENCE ] }

  throw new Error(`Unknown DRep type: ${(drep as DRep | DRepBuffer).type}`)
}

export const encodeRelay      = (relay: Relay | RelayBuffer): EncodedRelay | null =>
  encodeTypedTuple(encodeRelayFields(relay), relay)

const encodeRelayFields       = (
  relay:                      Relay | RelayBuffer
): EncodedRelay | null => {

  if (relay.type.eq(RELAY_TYPE.SINGLE_HOST_ADDR)) {

    const _singleHostAddr = relay as SingleHostAddr | SingleHostAddrBuffer
    const _port           = _singleHostAddr.port
    const _ipv4           = _singleHostAddr.ipv4
    const _ipv6           = _singleHostAddr.ipv6

    return <EncodedSingleHostAddr>[ RELAY_TYPE.SINGLE_HOST_ADDR, _port, _ipv4 ? encodeHash(_ipv4) : null, _ipv6 ? encodeHash(_ipv6) : null ]
  }

  if (relay.type.eq(RELAY_TYPE.SINGLE_HOST_NAME)) {

    const _singleHostName = relay as SingleHostName | SingleHostNameBuffer
    const _port           = _singleHostName.port
    const _dnsName        = _singleHostName.dnsName

    return <EncodedSingleHostName>[ RELAY_TYPE.SINGLE_HOST_NAME, _port, _dnsName ]
  }

  if (relay.type.eq(RELAY_TYPE.MULTI_HOST_NAME))  {

    const _multiHostName  = relay as MultiHostName | MultiHostNameBuffer
    const _dnsName        = _multiHostName.dnsName

    return <EncodedMultiHostName>[ RELAY_TYPE.MULTI_HOST_NAME, _dnsName ]
  }

  return null
}

export const encodeCertificate = (cert: Certificate | CertificateBuffer): EncodedCertificate =>
  encodeTypedTuple(encodeCertificateFields(cert), cert)

const encodeCertificateFields = (
  cert:                       Certificate | CertificateBuffer
): EncodedCertificate => {

  let _cert: Certificate | CertificateBuffer
  let _stakeCred: EncodedStakeCredential
  let _committeeColdCredential: EncodedStakeCredential
  let _committeeHotCredential: EncodedStakeCredential
  let _drep: EncodedDrep
  let _drepCredential: EncodedDrepCredential
  let _poolKeyHash: EncodedPoolKeyHash
  let _epoch: EpochNo
  let _deposit: EncodedCoin
  let _refund: EncodedCoin
  let _anchor: EncodedAnchor | null

  const t                     = cert.type

  if (t.eq(CERTIFICATE_TYPE.STAKE_REGISTRATION)) {

    _cert                     = cert as StakeRegistrationCertificate | StakeRegistrationCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!

    return <EncodedStakeRegistrationCert>[ CERTIFICATE_TYPE.STAKE_REGISTRATION, _stakeCred ]

  } else if (t.eq(CERTIFICATE_TYPE.STAKE_DEREGISTRATION)) {

    _cert                     = cert as StakeDeregistrationCertificate | StakeDeregistrationCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!

    return <EncodedStakeDeregistrationCert>[ CERTIFICATE_TYPE.STAKE_DEREGISTRATION, _stakeCred ]

  } else if (t.eq(CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_CERT)) {

    _cert                     = cert as DelegationToStakePoolCertificate | DelegationToStakePoolCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!
    _poolKeyHash              = encodeHashNoNull(_cert.poolKeyHash)

    return <EncodedDelegationToStakePoolCert>[ CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_CERT, _stakeCred, _poolKeyHash ]

  } else if (t.eq(CERTIFICATE_TYPE.POOL_REGISTRATION)) {

    _cert                     = cert as PoolRegistrationCertificate | PoolRegistrationCertificateBuffer

    const poolParams          = _cert.poolParams
    const relays              = <CborArray<EncodedRelay>>encodeArray(poolParams.relays, encodeRelay)

    const poolMetadata        = encodePoolMetadata(poolParams.poolMetadata) // poolParams.poolMetadata ? <EncodedPoolMetadata>[ poolParams.poolMetadata.url, encodeHashNoNull(poolParams.poolMetadata.hash) ] : null
    const poolOwnersEncoded   = <EncodedPoolOwnersSet>encodeArray(poolParams.poolOwners, (owner: AddrKeyHash | AddrKeyHashBuffer) => encodeHashNoNull(owner))

    return <EncodedPoolRegistrationCert>[ CERTIFICATE_TYPE.POOL_REGISTRATION,
      encodeHashNoNull(poolParams.operator),
      encodeHashNoNull(poolParams.vrfKeyHash),
      ...(poolParams.blsKey === undefined ? [] : [poolParams.blsKey === null ? null : [
        encodeHashNoNull(poolParams.blsKey.publicKey), encodeHashNoNull(poolParams.blsKey.proof)
      ]]),
      encodeCoin(poolParams.pledge),
      encodeCoin(poolParams.cost),
      encodeUnitInterval(poolParams.margin),
      encodeHashNoNull(poolParams.rewardAccount),
      poolOwnersEncoded,
      relays,
      poolMetadata
    ]

  } else if (t.eq(CERTIFICATE_TYPE.POOL_RETIREMENT)) {

    _cert                     = cert as PoolRetirementCertificate | PoolRetirementCertificateBuffer
    _poolKeyHash              = encodeHashNoNull(_cert.poolKeyHash)
    _epoch                    = _cert.epoch

    return <EncodedPoolRetirementCert>[ CERTIFICATE_TYPE.POOL_RETIREMENT, _poolKeyHash, _epoch ]

  } else if (t.eq(CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION)) {

    _cert                     = cert as GenesisKeyDelegationCertificate | GenesisKeyDelegationCertificateBuffer
    const _genesisHash        = encodeHashNoNull(_cert.genesisHash)
    const _genesisDelegateHash = encodeHashNoNull(_cert.genesisDelegateHash)
    const _vrfKeyHash         = encodeHashNoNull(_cert.vrfKeyHash)

    return <EncodedGenesisKeyDelegationCert>[ CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION, _genesisHash, _genesisDelegateHash, _vrfKeyHash ]

  } else if (t.eq(CERTIFICATE_TYPE.MIR_CERT)) {

    _cert                     = cert as MoveInstantaneousRewardsCertificate | MoveInstantaneousRewardsCertificateBuffer
    const mir                 = _cert.mirReward

    if (mir.rewardsMap) {

      const rewardsEntries    = <EncodedMIRWithdrawalMap>encodeMapArray(mir.rewardsMap,

        (cred: Credential | CredentialBuffer) => encodeCredential(cred) as EncodedStakeCredential,
        (amount: Coin)        => encodeCoin(amount)
      )

      return <EncodedMIRCert>[ CERTIFICATE_TYPE.MIR_CERT, [ mir.pot, rewardsEntries ] ]
    }

    return <EncodedMIRCert>[ CERTIFICATE_TYPE.MIR_CERT, [ mir.pot, encodeCoin(mir.coin!) ] ]

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT)) {

    _cert                     = cert as AccountRegistrationDepositCertificate | AccountRegistrationDepositCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!
    _deposit                  = encodeCoin(_cert.deposit)

    return <EncodedAccountRegistrationDepositCert>[ CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT, _stakeCred, _deposit ]

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT)) {

    _cert                     = cert as AccountUnregistrationDepositCertificate | AccountUnregistrationDepositCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!
    _refund                   = encodeCoin(_cert.refund)

    return <EncodedAccountUnregistrationDepositCert>[ CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT, _stakeCred, _refund ]

  } else if (t.eq(CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT)) {

    _cert                     = cert as DelegationToDRepCertificate | DelegationToDRepCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!
    _drep                     = encodeDRep(_cert.drep)

    return <EncodedDelegationToDRepCert>[ CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT, _stakeCred, _drep ]

  } else if (t.eq(CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT)) {

    _cert                     = cert as DelegationToStakePoolAndDRepCertificate | DelegationToStakePoolAndDRepCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!
    _poolKeyHash              = encodeHashNoNull(_cert.poolKeyHash)
    _drep                     = encodeDRep(_cert.drep)

    return <EncodedDelegationToStakePoolAndDRepCert>[ CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT, _stakeCred, _poolKeyHash, _drep ]

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT)) {

    _cert                     = cert as AccountRegistrationDelegationToStakePoolCertificate | AccountRegistrationDelegationToStakePoolCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!
    _poolKeyHash              = encodeHashNoNull(_cert.poolKeyHash)
    _deposit                  = encodeCoin(_cert.deposit)

    return <EncodedAccountRegistrationDelegationToStakePoolCert>[ CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT, _stakeCred, _poolKeyHash, _deposit ]

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT)) {

    _cert                     = cert as AccountRegistrationDelegationToDRepCertificate | AccountRegistrationDelegationToDRepCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!
    _drep                     = encodeDRep(_cert.drep)
    _deposit                  = encodeCoin(_cert.deposit)

    return <EncodedAccountRegistrationDelegationToDRepCert>[ CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT, _stakeCred, _drep, _deposit ]

  } else if (t.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT)) {

    _cert                     = cert as AccountRegistrationDelegationToStakePoolAndDRepCertificate | AccountRegistrationDelegationToStakePoolAndDRepCertificateBuffer
    _stakeCred                = encodeCredential(_cert.stakeCred)!
    _poolKeyHash              = encodeHashNoNull(_cert.poolKeyHash)
    _drep                     = encodeDRep(_cert.drep)
    _deposit                  = encodeCoin(_cert.deposit)

    return <EncodedAccountRegistrationDelegationToStakePoolAndDRepCert>[ CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT, _stakeCred, _poolKeyHash, _drep, _deposit ]

  } else if (t.eq(CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT)) {

    _cert                     = cert as CommitteeAuthorizationCertificate | CommitteeAuthorizationCertificateBuffer
    _committeeColdCredential  = encodeCredential(_cert.committeeColdCred)!
    _committeeHotCredential   = encodeCredential(_cert.committeeHotCred)!

    return <EncodedCommitteeAuthorizationCert>[ CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT, _committeeColdCredential, _committeeHotCredential ]

  } else if (t.eq(CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT)) {

    _cert                     = cert as CommitteeResignationCertificate | CommitteeResignationCertificateBuffer
    _committeeColdCredential  = encodeCredential(_cert.committeeColdCred)!
    _anchor                   = encodeAnchor(_cert.anchor)

    return <EncodedCommitteeResignationCert>[ CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT, _committeeColdCredential, _anchor ]

  } else if (t.eq(CERTIFICATE_TYPE.DREP_REGISTRATION_CERT)) {

    _cert                     = cert as DRepRegistrationCertificate | DRepRegistrationCertificateBuffer
    _drepCredential           = <EncodedDrepCredential>encodeCredential(_cert.drepCred)
    _deposit                  = encodeCoin(_cert.deposit)
    _anchor                   = encodeAnchor(_cert.anchor)

    return <EncodedDrepRegistrationCert>[ CERTIFICATE_TYPE.DREP_REGISTRATION_CERT, _drepCredential, _deposit, _anchor ]

  } else if (t.eq(CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT)) {

    _cert                     = cert as DRepUnregistrationCertificate | DRepUnregistrationCertificateBuffer
    _drepCredential           = <EncodedDrepCredential>encodeCredential(_cert.drepCred)
    _refund                   = encodeCoin(_cert.refund)

    return <EncodedDrepUnregistrationCert>[ CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT, _drepCredential, _refund ]

  } else if (t.eq(CERTIFICATE_TYPE.DREP_UPDATE_CERT)) {

    _cert                     = cert as DRepUpdateCertificate | DRepUpdateCertificateBuffer
    _drepCredential           = <EncodedDrepCredential>encodeCredential(_cert.drepCred)
    _anchor                   = encodeAnchor(_cert.anchor)

    return <EncodedDrepUpdateCert>[ CERTIFICATE_TYPE.DREP_UPDATE_CERT, _drepCredential, _anchor ]
  }

  throw new Error(`Unknown certificate type: ${(cert as Certificate | CertificateBuffer).type}`)
}

export const encodeCertificates = (
  certs:                      Certificates | CertificatesBuffer
): EncodedCertificateSet => {

  return <EncodedCertificateSet>encodeArray(
    certs,
    (cert: Certificate | CertificateBuffer) => encodeCertificate(cert)
  )
}

export const encodeProtocolVersion = (
  protocolVersion:            ProtocolVersion
): EncodedProtocolVersion => {

  return protocolVersion
}

export const encodeExUnits    = (
  exUnits:                    ExUnits,
): EncodedExUnits => {

  return exUnits
}

export const encodeProtocolParamUpdate = (
  update:                     ProtocolParamUpdate | ProtocolParamUpdateBuffer
): EncodedProtocolParamUpdate => {

  const entries: EncodedProtocolParamUpdate = <EncodedProtocolParamUpdate>createCborMap()

  if (update.minfeeA)                           { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_FEE_A,                                                encodeCoin(update.minfeeA)                                    ]) }
  if (update.minfeeB)                           { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_FEE_B,                                                encodeCoin(update.minfeeB)                                    ]) }
  if (update.maxBlockBodySize)                  { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_BLOCK_BODY_SIZE,                                                 update.maxBlockBodySize                            ]) }
  if (update.maxTransactionSize)                { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_TRANSACTION_SIZE,                                                update.maxTransactionSize                          ]) }
  if (update.maxBlockHeaderSize)                { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_BLOCK_HEADER_SIZE,                                               update.maxBlockHeaderSize                          ]) }
  if (update.keyDeposit)                        { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.KEY_DEPOSIT,                                              encodeCoin(update.keyDeposit)                                 ]) }
  if (update.poolDeposit)                       { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.POOL_DEPOSIT,                                             encodeCoin(update.poolDeposit)                                ]) }
  if (update.maximumEpoch)                      { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.EPOCH_INTERVAL,                                                      update.maximumEpoch                                ]) }
  if (update.nOpt)                              { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.N_OPT,                                                               update.nOpt                                        ]) }
  if (update.poolPledgeInfluence)               { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.POOL_PLEDGE_INFLUENCE,                     encodeNonnegativeInterval(update.poolPledgeInfluence)                        ]) }
  if (update.expansionRate)                     { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.EXPANSION_RATE,                                   encodeUnitInterval(update.expansionRate)                              ]) }
  if (update.treasuryGrowthRate)                { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.TREASURY_GROWTH_RATE,                             encodeUnitInterval(update.treasuryGrowthRate)                         ]) }
  if (update.decentralizationConstant)          { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.DECENTRALIZATION_CONSTANT,                        encodeUnitInterval(update.decentralizationConstant)                   ]) }
  if (update.extraEntropy)                      {

    if (update.extraEntropy.type.eq(NONCE_TYPE.NONCE))
                                                { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.EXTRA_ENTROPY, [ NONCE_TYPE.NONCE,                  encodeHashNoNull(update.extraEntropy.hash) ]                        ]) }
    else                                        { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.EXTRA_ENTROPY, [ NONCE_TYPE.NONE ]                                                                                      ]) }
  }
  if (update.protocolVersion)                   { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.PROTOCOL_VERSION,                              encodeProtocolVersion(update.protocolVersion)                            ]) }
  if (update.minUtxoValue)                      { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_UTXO_VALUE,                                           encodeCoin(update.minUtxoValue)                               ]) }
  if (update.minPoolCost)                       { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_POOL_COST,                                            encodeCoin(update.minPoolCost)                                ]) }
  if (update.coinPerUtxoByte)                   { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.COIN_PER_UTXO_BYTE,                                       encodeCoin(update.coinPerUtxoByte),                           ]) }
  if (update.costModels)                        { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.COST_MODELS,                                        encodeCostModels(update.costModels)                                 ]) }
  if (update.executionCosts)                    { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.EX_UNIT_PRICES, [                          encodeNonnegativeInterval(update.executionCosts[0]),
                                                                                                                                          encodeNonnegativeInterval(update.executionCosts[1]) ]                        ]) }
  if (update.maxTxExUnits)                      { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_TX_EX_UNITS,                                       encodeExUnits(update.maxTxExUnits),                              ]) }
  if (update.maxBlockExUnits)                   { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_BLOCK_EX_UNITS,                                    encodeExUnits(update.maxBlockExUnits),                           ]) }
  if (update.maxValueSize)                      { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_VALUE_SIZE,                                                      update.maxValueSize,                               ]) }
  if (update.collateralPercentage)              { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.COLLATERAL_PERCENTAGE,                                               update.collateralPercentage,                       ]) }
  if (update.maxCollateralInputs)               { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_COLLATERAL_INPUTS,                                               update.maxCollateralInputs,                        ]) }
  if (update.poolVotingThresholds)              { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.POOL_VOTING_THRESHOLDS, [                         encodeUnitInterval(update.poolVotingThresholds[0]),
                                                                                                                                                 encodeUnitInterval(update.poolVotingThresholds[1]),
                                                                                                                                                 encodeUnitInterval(update.poolVotingThresholds[2]),
                                                                                                                                                 encodeUnitInterval(update.poolVotingThresholds[3]),
                                                                                                                                                 encodeUnitInterval(update.poolVotingThresholds[4])]                   ]) }
  if (update.drepVotingThresholds)              { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.DREP_VOTING_THRESHOLDS, [                         encodeUnitInterval(update.drepVotingThresholds[0]),
                                                                                                                                                 encodeUnitInterval(update.drepVotingThresholds[1]),
                                                                                                                                                 encodeUnitInterval(update.drepVotingThresholds[2]),
                                                                                                                                                 encodeUnitInterval(update.drepVotingThresholds[3]),
                                                                                                                                                 encodeUnitInterval(update.drepVotingThresholds[4]),
                                                                                                                                                 encodeUnitInterval(update.drepVotingThresholds[5]),
                                                                                                                                                 encodeUnitInterval(update.drepVotingThresholds[6]),
                                                                                                                                                 encodeUnitInterval(update.drepVotingThresholds[7]),
                                                                                                                                                 encodeUnitInterval(update.drepVotingThresholds[8]),
                                                                                                                                                 encodeUnitInterval(update.drepVotingThresholds[9])]                   ]) }
  if (update.minCommitteeSize)                  { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_COMMITTEE_SIZE,                                                  update.minCommitteeSize,                           ]) }
  if (update.committeeTermLimit)                { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.COMMITTEE_TERM_LIMIT,                                                update.committeeTermLimit,                         ]) }
  if (update.govActionValidityPeriod)           { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.GOVERNANCE_ACTION_VALIDITY_PERIOD,                                   update.govActionValidityPeriod,                    ]) }
  if (update.govActionDeposit)                  { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.GOVERNANCE_ACTION_DEPOSIT,                                encodeCoin(update.govActionDeposit),                          ]) }
  if (update.drepDeposit)                       { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.DREP_DEPOSIT,                                             encodeCoin(update.drepDeposit),                               ]) }
  if (update.drepInactivityPeriod)              { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.DREP_INACTIVITY_PERIOD,                                              update.drepInactivityPeriod,                       ]) }
  if (update.minFeeRefScriptCostPerByte)        { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_FEE_REF_SCRIPT_COST_PER_BYTE,                   encodeNonnegativeInterval(update.minFeeRefScriptCostPerByte)        ]) }
  if (update.maxRefScriptSizePerBlock)          { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_REF_SCRIPT_SIZE_PER_BLOCK,                                       update.maxRefScriptSizePerBlock,                   ]) }
  if (update.maxRefScriptSizePerTx)             { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_REF_SCRIPT_SIZE_PER_TX,                                          update.maxRefScriptSizePerTx,                      ]) }
  if (update.refScriptCostStride)               { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_SCRIPT_COST_STRIDE,                                              update.refScriptCostStride,                        ]) }
  if (update.refScriptCostMultiplier)           { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_SCRIPT_COST_MULTIPLIER,                   encodePositiveInterval(update.refScriptCostMultiplier)                    ]) }

  if (update.maxPledgeLeverage !== undefined)   { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_PLEDGE_LEVERAGE, update.maxPledgeLeverage === null ? null : encodeNonnegativeInterval(update.maxPledgeLeverage)     ]) }
  if (update.minPoolMargin)                     { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_POOL_MARGIN,                                  encodeUnitInterval(update.minPoolMargin)                              ]) }
  if (update.leiosAnnouncementPeriodLength)     { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_ANNOUNCEMENT_PERIOD_LENGTH,                                    update.leiosAnnouncementPeriodLength               ]) }
  if (update.leiosVotePeriodLength)             { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_VOTE_PERIOD_LENGTH,                                            update.leiosVotePeriodLength                       ]) }
  if (update.leiosDiffusionPeriodLength)        { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_DIFFUSION_PERIOD_LENGTH,                                       update.leiosDiffusionPeriodLength                  ]) }
  if (update.leiosCommitteeSize)                { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_COMMITTEE_SIZE,                                                update.leiosCommitteeSize                          ]) }
  if (update.leiosQuorumStakeThreshold)         { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_QUORUM_STAKE_THRESHOLD,                     encodeUnitInterval(update.leiosQuorumStakeThreshold)                  ]) }
  if (update.maxEndorserBlockReferencesSize)    { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_ENDORSER_BLOCK_REFERENCES_SIZE,                                  update.maxEndorserBlockReferencesSize              ]) }
  if (update.maxEndorserBlockTxsSize)           { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_ENDORSER_BLOCK_TXS_SIZE,                                         update.maxEndorserBlockTxsSize                     ]) }
  if (update.maxEndorserBlockExUnits)           { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_ENDORSER_BLOCK_EX_UNITS,                           encodeExUnits(update.maxEndorserBlockExUnits)                    ]) }
  if (update.maxRefScriptSizePerEndorserBlock)  { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_REF_SCRIPT_SIZE_PER_ENDORSER_BLOCK,                              update.maxRefScriptSizePerEndorserBlock            ]) }
  if (update.perasMinCandidateBlockAge)         { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_MIN_CANDIDATE_BLOCK_AGE,                                       update.perasMinCandidateBlockAge                   ]) }
  if (update.perasHealingFactor)                { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_HEALING_FACTOR,                         encodePositiveInterval(update.perasHealingFactor)                         ]) }
  if (update.perasCertBoost)                    { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_CERT_BOOST,                                                    update.perasCertBoost                              ]) }
  if (update.perasTargetCommitteeSize)          { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_TARGET_COMMITTEE_SIZE,                                         update.perasTargetCommitteeSize                    ]) }
  if (update.perasBootstrapRound !== undefined) { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_BOOTSTRAP_ROUND,                                               update.perasBootstrapRound                         ]) }
  if (update.perasQuorumThresholdSafetyMargin)  { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_QUORUM_THRESHOLD_SAFETY_MARGIN,             encodeUnitInterval(update.perasQuorumThresholdSafetyMargin)           ]) }
  if (update.refInputsCostPerMultiAssetByte)  { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_INPUTS_COST_PER_MULTI_ASSET_BYTE,                   encodeCoin(update.refInputsCostPerMultiAssetByte)           ]) }
  if (update.refInputsCostPerDatumByte)         { entries.push([ PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_INPUTS_COST_PER_DATUM_BYTE,                           encodeCoin(update.refInputsCostPerDatumByte)                  ]) }

  restoreNumericMapEncoding(entries as CborMap<CborNumber>, update)

  return entries
}

export const encodeUpdate     = (
  update:                     Update | UpdateBuffer
): EncodedUpdate => {

  return [

    <EncodedProposedProtocolParameterUpdates>encodeMapArray(update.proposedProtocolParameterUpdates,

      (genesisHash: GenesisHash | GenesisHashBuffer) => <EncodedGenesisHash>encodeHashNoNull(genesisHash),
      (update: ProtocolParamUpdate | ProtocolParamUpdateBuffer) => <EncodedProtocolParamUpdate>encodeProtocolParamUpdate(update)
    ),

    update.epoch
  ]
}

// Shelley: (can be empty)
// withdrawals = {* reward_account => coin}
//
// Conway+: (non-empty only)
// withdrawals = {+ reward_account => coin}
//
// Dijkstra:
// direct_deposits = {+ reward_account => coin}
export const encodeWithdrawals = (
  withdrawals:                Withdrawals | WithdrawalsBuffer
): EncodedWithdrawals => {

  const map                   = createCborMap<EncodedRewardAccount, EncodedCoin>()

  updateEncodingInfo(map, withdrawals)

  for (const withdrawal of withdrawals) {

    map.push([ encodeHashNoNull(withdrawal.rewardAccount), encodeCoin(withdrawal.coin) ])
  }

  return map as EncodedWithdrawals
}

export const encodeDirectDeposits = (
  directDeposits:             Withdrawals | WithdrawalsBuffer
): EncodedDirectDeposits => {

  return encodeWithdrawals(directDeposits)
}

const encodeMaybePlutusData   = (
  plutusData:                 PlutusData | PlutusDataBuffer | null
): EncodedPlutusData | null => {

  if (plutusData === null)    { return null }

  return encodePlutusData(plutusData)
}

export const encodeRequiredTopLevelGuards = (
  requiredTopLevelGuards:     CborMap<Credential | CredentialBuffer, PlutusData | PlutusDataBuffer | null>
): EncodedRequiredTopLevelGuards => {

  return encodeMapArray(
    requiredTopLevelGuards,
    (credential: Credential | CredentialBuffer)        => encodeCredential(credential) as EncodedCredential,
    (plutusData: PlutusData | PlutusDataBuffer | null) => encodeMaybePlutusData(plutusData)
  ) as EncodedRequiredTopLevelGuards
}

const encodeMaybeCoin         = (
  coin:                       Coin | CoinBuffer | null
): EncodedCoin | null => {

  if (coin === null)          { return null }

  return encodeCoin(coin)
}

// account_balance_interval = [coin, coin / nil] / [coin / nil, coin] / coin
export const encodeAccountBalanceInterval = (
  accountBalanceInterval:     AccountBalanceInterval | AccountBalanceIntervalBuffer,
): EncodedAccountBalanceInterval => {

  if (isCborNumber(accountBalanceInterval)) {

    return encodeCoin(accountBalanceInterval)
  }

  return encodeArray(accountBalanceInterval, encodeMaybeCoin) as EncodedAccountBalanceInterval
}

// account_balance_intervals = {+ reward_account => account_balance_interval}
export const encodeAccountBalanceIntervals = (
  accountBalanceIntervals:    AccountBalanceIntervals | AccountBalanceIntervalsBuffer,
): EncodedAccountBalanceIntervals => {

  return encodeMapArray(
    accountBalanceIntervals,
    (account: RewardAccount | RewardAccountBuffer) => encodeHashNoNull(account),
    encodeAccountBalanceInterval,
  ) as EncodedAccountBalanceIntervals
}

export const encodeGovActionId = (
  govActionId:                GovActionId | GovActionIdBuffer | null
): EncodedGovActionId | null => {

  if (!govActionId)           { return null }

  return encodeTuple([ encodeHashNoNull(govActionId.transactionId), govActionId.govActionIndex ], govActionId)
}

export const encodeGovAction  = (govAction: GovAction | GovActionBuffer): EncodedGovAction =>
  encodeTypedTuple(encodeGovActionFields(govAction), govAction)

const encodeGovActionFields   = (
  govAction:                  GovAction | GovActionBuffer
): EncodedGovAction => {

  const t                     = govAction.type

  let _govAction
  let _govActionId
  let _guardrailsScriptHash
  let _protocolParamUpdate
  let _treasuryWithdrawals

  if (t.eq(GOV_ACTION_TYPE.PARAMETER_CHANGE)) {

    _govAction                = govAction as ParameterChangeAction | ParameterChangeActionBuffer
    _govActionId              = encodeGovActionId(_govAction.govActionId)
    _protocolParamUpdate      = encodeProtocolParamUpdate(_govAction.protocolParamUpdate)
    _guardrailsScriptHash     = encodeHash(_govAction.guardrailsScriptHash)

    return [ GOV_ACTION_TYPE.PARAMETER_CHANGE, _govActionId, _protocolParamUpdate, _guardrailsScriptHash ]

  } else if (t.eq(GOV_ACTION_TYPE.HARD_FORK_INITIATION)) {

    _govAction                = govAction as HardForkInitiationAction | HardForkInitiationActionBuffer
    _govActionId              = encodeGovActionId(_govAction.govActionId)

    return [ GOV_ACTION_TYPE.HARD_FORK_INITIATION, _govActionId, _govAction.protocolVersion ]

  } else if (t.eq(GOV_ACTION_TYPE.TREASURY_WITHDRAWALS)) {

    _govAction                = govAction as TreasuryWithdrawalsAction | TreasuryWithdrawalsActionBuffer
    _treasuryWithdrawals      = encodeWithdrawals(_govAction.withdrawals)
    _guardrailsScriptHash     = encodeHash(_govAction.guardrailsScriptHash)

    return [ GOV_ACTION_TYPE.TREASURY_WITHDRAWALS, _treasuryWithdrawals, _guardrailsScriptHash ]

  } else if (t.eq(GOV_ACTION_TYPE.NO_CONFIDENCE)) {

    _govAction                = govAction as NoConfidenceAction | NoConfidenceActionBuffer
    _govActionId              = encodeGovActionId(_govAction.govActionId)

    return [ GOV_ACTION_TYPE.NO_CONFIDENCE, _govActionId ]

  } else if (t.eq(GOV_ACTION_TYPE.UPDATE_COMMITTEE)) {

    _govAction                = govAction as UpdateCommitteeAction | UpdateCommitteeActionBuffer

    if (!_govAction.membersToRemove) { throw new Error('membersToRemove must be provided for update_committee gov action') }
    if (!_govAction.membersToAdd)    { throw new Error('membersToAdd must be provided for update_committee gov action') }
    if (!_govAction.quorumThreshold) { throw new Error('quorumThreshold must be provided for update_committee gov action') }

    const membersToRemove     = <EncodedMembersToRemoveSet>encodeArray(_govAction.membersToRemove,

      (cred: Credential | CredentialBuffer) => encodeCredential(cred)!
    )

    const membersToAdd        = <EncodedMembersToAdd>encodeMapArray(_govAction.membersToAdd,

      (cred: Credential | CredentialBuffer) => encodeCredential(cred)!,
      (epochNo: TermLimit | TermLimitBuffer) => epochNo
    )

    const quorum              = encodeUnitInterval(_govAction.quorumThreshold)

    return [ GOV_ACTION_TYPE.UPDATE_COMMITTEE,
      encodeGovActionId(_govAction.govActionId),
      membersToRemove,
      membersToAdd,
      quorum
    ]

  } else if (t.eq(GOV_ACTION_TYPE.NEW_CONSTITUTION)) {

    _govAction                = govAction as NewConstitutionAction | NewConstitutionActionBuffer

    if (!_govAction.constitution)        { throw new Error('Constitution must be provided for new_constitution gov action') }
    if (!_govAction.constitution.anchor) { throw new Error('Constitution anchor must be provided for new_constitution gov action') }

    const constitution        = encodeTuple(<EncodedConstitution>[
      encodeAnchorNoNull(_govAction.constitution.anchor),
      encodeHash(_govAction.constitution.scriptHash)
    ], _govAction.constitution)

    return [ GOV_ACTION_TYPE.NEW_CONSTITUTION, encodeGovActionId(_govAction.govActionId), constitution ]

  } else if (t.eq(GOV_ACTION_TYPE.INFO_ACTION)) {

    return [ GOV_ACTION_TYPE.INFO_ACTION ]
  }

  throw new Error(`Unknown governance action tag: ${govAction.type}`)
}

// nonempty_oset<a0> = #6.258([+ a0])/ [+ a0]
// proposal_procedures = nonempty_oset<proposal_procedure>
export const encodeProposalProcedures = (
  proposals:                  Array<ProposalProcedure | ProposalProcedureBuffer>
): EncodedProposalProcedures => {

  return <EncodedProposalProcedures>encodeArray(proposals,

    (proposal: ProposalProcedure | ProposalProcedureBuffer) => encodeProposalProcedure(proposal)
  )
}

// proposal_procedure = [deposit : coin, reward_account, gov_action, anchor]
export const encodeProposalProcedure = (proposal: ProposalProcedure | ProposalProcedureBuffer): EncodedProposalProcedure =>
  encodeTuple(encodeProposalProcedureFields(proposal), proposal)

const encodeProposalProcedureFields = (
  proposal:                   ProposalProcedure | ProposalProcedureBuffer
): EncodedProposalProcedure => {

  if (!proposal.rewardAccount) { throw new Error('Invalid reward account in proposal procedure') }

  const deposit               =         encodeCoin(proposal.deposit)
  const rewardAccount         =   encodeHashNoNull(proposal.rewardAccount)
  const govAction             =    encodeGovAction(proposal.govAction)
  const anchor                = encodeAnchorNoNull(proposal.anchor)

  return [ deposit, rewardAccount, govAction, anchor ]
}

export const encodeVoter      = (voter: Voter | VoterBuffer): EncodedVoter =>
  encodeTuple(<EncodedVoter>[ voter.type, encodeHashNoNull(voter.credential) ], voter)

export const encodeVotingProcedures = (
  votingProcedures:           VotingProcedures | VotingProceduresBuffer
): EncodedVotingProcedures => {

  const entries               = createCborMap<EncodedVoter,
    CborMap<EncodedGovActionId,
      EncodedVotingProcedure>>(
        votingProcedures.encoding,
        votingProcedures.tag
      )

  for (const entry of votingProcedures) {

    const voter: Voter | VoterBuffer = entry[0]
    const procedures          = entry[1] as CborMap<
      GovActionIdHash | GovActionIdHashBuffer,
      VotingProcedure | VotingProcedureBuffer
    >

    const encodedVoter        = encodeVoter(voter)

    const innerEntries        = <CborMap<EncodedGovActionId, EncodedVotingProcedure>>encodeMapArray(
      procedures,

      (govActionIdHash: GovActionIdHash | GovActionIdHashBuffer, procedure: VotingProcedure | VotingProcedureBuffer): EncodedGovActionId => {

        const isBufferGovAction = Buffer.isBuffer(govActionIdHash)
        const txId            = isBufferGovAction
          ? govActionIdHash.subarray(0, 32)
          : govActionIdHash.slice(0, 64)
        const indexHex        = isBufferGovAction
          ? govActionIdHash.subarray(32).toString('hex')
          : govActionIdHash.slice(64)

        const encoding        = procedure.govActionIdEncoding
        const transactionId   = encodeHashNoNull(txId) as CborBuffer

        if (encoding?.transactionIdAdditionalInfo !== undefined) { transactionId.additionalInfo = encoding.transactionIdAdditionalInfo }

        const tuple: EncodedGovActionId = [ transactionId, cn(parseInt(indexHex, 16), encoding?.indexAdditionalInfo) ]

        return encoding ? encodeTuple(tuple, encoding) : tuple
      },

      (votingProcedure: VotingProcedure | VotingProcedureBuffer): EncodedVotingProcedure => {

        const vote            = votingProcedure.vote
        const anchor          = encodeAnchor(votingProcedure.anchor)

        return encodeTuple([ vote, anchor ], votingProcedure)
      }
    )

    entries.push([ encodedVoter, innerEntries as CborMap<EncodedGovActionId, EncodedVotingProcedure> ])
  }

  updateEncodingInfo(entries, votingProcedures)

  return entries
}

const encodeAddressEncoding   = (bytes: CborBuffer, address: Address | AddressBuffer): Buffer => {

  if (address.byteAdditionalInfo !== undefined) { bytes.additionalInfo = address.byteAdditionalInfo }

  return bytes
}

export const encodeAddress    = (address: Address | AddressBuffer): Buffer =>
  encodeAddressEncoding(encodeAddressFields(address), address)

const encodeAddressFields     = (
  address:                    Address | AddressBuffer
): Buffer => {

  switch (address.kind) {

    case ADDRESS_KIND.BASE:       return       encodeBaseAddress(address as BaseAddress       | BaseAddressBuffer)
    case ADDRESS_KIND.ENTERPRISE: return encodeEnterpriseAddress(address as EnterpriseAddress | EnterpriseAddressBuffer)
    case ADDRESS_KIND.REWARD:     return     encodeRewardAddress(address as RewardAddress     | RewardAddressBuffer)
    case ADDRESS_KIND.POINTER:    return    encodePointerAddress(address as PointerAddress    | PointerAddressBuffer)
    case ADDRESS_KIND.BYRON:      return      encodeByronAddress(address as ByronAddress      | ByronAddressBuffer)

    default: throw new Error(`Unknown address type: ${(address as Address | AddressBuffer).kind}`)
  }
}

export const encodeBaseAddress = (
  address:                    BaseAddress | BaseAddressBuffer
): Buffer => {

  const header                = (address.addressType << 4) | address.networkId
  const paymentHash           = encodeHashNoNull(address.paymentCred.hash)
  const stakeHash             = encodeHashNoNull(address.stakeCred.hash)

  const buffer                = Buffer.concat([
    Buffer.from([header]),
    paymentHash,
    stakeHash
  ])

  if (address.additionalBytes) {

    return Buffer.concat([
      buffer,
      encodeHashNoNull(address.additionalBytes)
    ])
  }

  return buffer
}

export const encodeEnterpriseAddress = (
  address:                    EnterpriseAddress | EnterpriseAddressBuffer
): Buffer => {

  const header                = (address.addressType << 4) | address.networkId
  const paymentHash           = encodeHashNoNull(address.paymentCred.hash)

  const buffer                = Buffer.concat([
    Buffer.from([header]),
    paymentHash
  ])

  if (address.additionalBytes) {

    return Buffer.concat([
      buffer,
      encodeHashNoNull(address.additionalBytes)
    ])
  }

  return buffer
}

export const encodeRewardAddress = (
  address:                    RewardAddress | RewardAddressBuffer
): Buffer => {

  const header                = (address.addressType << 4) | address.networkId
  const stakeHash             = encodeHashNoNull(address.stakeCred.hash)

  const buffer                = Buffer.concat([
    Buffer.from([header]),
    stakeHash
  ])

  if (address.additionalBytes) {

    return Buffer.concat([
      buffer,
      encodeHashNoNull(address.additionalBytes)
    ])
  }

  return buffer
}

export const encodePointerAddress = (
  address:                    PointerAddress | PointerAddressBuffer
): Buffer => {

  const header                = (address.addressType << 4) | address.networkId
  const paymentHash           = encodeHashNoNull(address.paymentCred.hash)

  // Use raw bytes if available, otherwise encode
  const slotBytes             = address.stakePointer.slotRaw
                                  ? encodeHashNoNull(address.stakePointer.slotRaw)
                                  : encodeVariableInt(address.stakePointer.slot)

  const txIndexBytes          = address.stakePointer.txIndexRaw
                                  ? encodeHashNoNull(address.stakePointer.txIndexRaw)
                                  : encodeVariableInt(address.stakePointer.txIndex)

  const certIndexBytes        = address.stakePointer.certIndexRaw
                                  ? encodeHashNoNull(address.stakePointer.certIndexRaw)
                                  : encodeVariableInt(address.stakePointer.certIndex)

  return Buffer.concat([
    Buffer.from([header]),
    paymentHash,
    slotBytes,
    txIndexBytes,
    certIndexBytes
  ])
}

export const encodeByronAddress = (
  address:                    ByronAddress | ByronAddressBuffer
): Buffer => {

  return encodeHashNoNull(address.hex)
}

export const encodeVariableInt = (
  num:                        CborNumber
): Buffer => {

  const value                 = num.toNumber()

  if (value < 0)              { throw new Error('Variable-length int must be non-negative') }

  const bytes: number[]       = []
  let remaining               = value

  while (remaining >= 128) {

    bytes.push((remaining & 0x7f) | 0x80)
    remaining                 >>= 7
  }

  bytes.push(remaining & 0x7f)

  return Buffer.from(bytes)
}

export const encodeTransactionInput = (
  input:                      TransactionInput | TransactionInputBuffer
): EncodedTransactionInput => {

  const transactionIdBytes    = encodeHash(input.transactionId)!
  const index                 = input.index

  if (input.transactionIdAdditionalInfo !== undefined) {

    ;(transactionIdBytes as CborBuffer).additionalInfo = input.transactionIdAdditionalInfo
  }

  const encoded               = [ transactionIdBytes, index ] as EncodedTransactionInput

  updateEncodingInfo(encoded, input)

  return encoded
}

export const encodeTransactionInputs = (
  inputs:                     CborArray<TransactionInput | TransactionInputBuffer>
): EncodedTransactionInputSet => {

  return <EncodedTransactionInputSet>encodeArray(
    inputs,
    (item: TransactionInput | TransactionInputBuffer) => encodeTransactionInput(item)
  )
}

// data                       = #6.24(bytes .cbor plutus_data)
// datum_option               = [0, hash32 // 1, data]
const encodeDatumHash = (datum: DatumHash | DatumHashBuffer): CborBuffer => {

  const hash                  = encodeHashNoNull(datum.hash) as CborBuffer

  if (datum.hashAdditionalInfo !== undefined) { hash.additionalInfo = datum.hashAdditionalInfo }

  return hash
}

export const encodeDatum      = (datum: Datum | DatumBuffer): EncodedDatum =>
  encodeTypedTuple(encodeDatumFields(datum), datum)

const encodeDatumFields       = (
  datum:                      Datum | DatumBuffer
): EncodedDatum => {

  if (datum.type.eq(DATUM.HASH)   && 'hash' in datum) { return [ DATUM.HASH,         encodeDatumHash(datum) ] }
  if (datum.type.eq(DATUM.INLINE) && 'data' in datum) { return [ DATUM.INLINE, encodeCborHexTag(datum.data, datum.additionalInfo, datum.tagAdditionalInfo) ] }

  throw new Error('Unknown datum option type')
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
export const encodeMaybeTransactionOutput = (
  output:                     TransactionOutput | TransactionOutputBuffer | undefined
): EncodedTransactionOutput | undefined => {

  if (!output)                { return undefined }

  ensureTransactionOutputFormat(output)

  const addressBytes          = encodeAddress(output.address)
  const value                 =   encodeValue(output.amount)

  if (output.isMap) {

    const _output             = <EncodedTransactionOutputBabbage>createCborMap()

    _output.push([ OUTPUT_MAP_KEY.ADDRESS, addressBytes ])
    _output.push([ OUTPUT_MAP_KEY.VALUE, value ])

    if (output.datum)         { _output.push([ OUTPUT_MAP_KEY.DATUM,      encodeDatum(output.datum) ]) }
    if (output.scriptRef)     { _output.push([ OUTPUT_MAP_KEY.SCRIPT_REF, encodeCborHexTag(output.scriptRef.cbor, output.scriptRef.additionalInfo, output.scriptRef.tagAdditionalInfo) ]) }

    restoreNumericMapEncoding(_output as CborMap<CborNumber>, output)

    return _output

  } else {

    const _output             = <EncodedTransactionOutputAlonzo>createCborArray()

    updateEncodingInfo(_output as CborArray, output)

    _output.push(addressBytes)
    _output.push(value)

    // Alonzo: datum hash at index 2 (raw bytes, not array)
    if (output.datum && output.datum.type.eq(DATUM.HASH) && 'hash' in output.datum) {

      _output.push(encodeDatumHash(output.datum))
    }

    return _output
  }
}

export const encodeTransactionOutput = (
  output:                     TransactionOutput | TransactionOutputBuffer
): EncodedTransactionOutput => {

  return encodeMaybeTransactionOutput(output)!
}

export const encodeTransactionOutputs = (
  outputs:                    TransactionOutputs | TransactionOutputsBuffer
): EncodedTransactionOutputs => {

  return <EncodedTransactionOutputs>encodeArray(outputs, encodeTransactionOutput)
}

export const encodeNativeScript = (
  script:                     NativeScript | NativeScriptBuffer
): EncodedNativeScript => {

  const t                     = script.type
  let encoded: EncodedNativeScript

  if (t.eq(NATIVE_SCRIPT_TYPE.SCRIPT_PUBKEY)) {

    encoded                   = <EncodedScriptPubkey>[ t, encodeHashNoNull((script as ScriptPubkey | ScriptPubkeyBuffer).keyHash) ]

  } else if (t.eq(NATIVE_SCRIPT_TYPE.SCRIPT_ALL)) {

    encoded                   = <EncodedScriptAll>[ t, encodeArray((script as  ScriptAll | ScriptAllBuffer).scripts, encodeNativeScript) ]

  } else if (t.eq(NATIVE_SCRIPT_TYPE.SCRIPT_ANY)) {

    encoded                   = <EncodedScriptAny>[ t, encodeArray((script as  ScriptAny | ScriptAnyBuffer).scripts, encodeNativeScript) ]

  } else if (t.eq(NATIVE_SCRIPT_TYPE.SCRIPT_N_OF_K)) {

    encoded                   = <EncodedScriptNofK>[ t, (script as ScriptNOfK | ScriptNOfKBuffer).n, encodeArray((script as ScriptNOfK | ScriptNOfKBuffer).scripts, encodeNativeScript) ]

  } else if (t.eq(NATIVE_SCRIPT_TYPE.INVALID_BEFORE)) {

    encoded                   = <EncodedInvalidBefore>[ t, (script as InvalidBefore | InvalidBeforeBuffer).slot ]

  } else if (t.eq(NATIVE_SCRIPT_TYPE.INVALID_HEREAFTER)) {

    encoded                   = <EncodedInvalidHereafter>[ t, (script as InvalidHereafter | InvalidHereafterBuffer).slot ]

  } else if (t.eq(NATIVE_SCRIPT_TYPE.SCRIPT_REQUIRE_GUARD)) {

    encoded                   = <EncodedScriptRequireGuard>[ t, encodeCredential((script as ScriptRequireGuard | ScriptRequireGuardBuffer).credential)! ]
  } else {

    throw new Error(`Unknown native script type: ${(script as NativeScript | NativeScriptBuffer).type}`)
  }

  updateEncodingInfo(encoded, script)

  return encoded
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
export const encodePlutusData = (
  plutusData:                 PlutusData | PlutusDataBuffer
): EncodedPlutusData => {

  // string and number and unstructured data
  if (!plutusData || typeof plutusData !== 'object' || !plutusData.type) {

    throw new Error('Invalid PlutusData')
  }

  const type                  = plutusData.type

  if (type === PLUTUS_DATA_TYPE.INTEGER) { return plutusData.value }
  if (type === PLUTUS_DATA_TYPE.BYTES)   {

    if (!plutusData.chunkSizes) {

      if (plutusData.tag) {

        const t               = plutusData.tag

        if (t.eq(CBOR_TAG.TAG_BIG_UINT)) {

          return createCborTag<EncodedBoundedBytes, typeof CBOR_TAG.TAG_BIG_UINT>(encodeHashNoNull(plutusData.bytes), t)

        } else if (t.eq(CBOR_TAG.TAG_BIG_NINT)) {

          return createCborTag<EncodedBoundedBytes, typeof CBOR_TAG.TAG_BIG_NINT>(encodeHashNoNull(plutusData.bytes), t)

        } else {

          throw new Error(`Unsupported PlutusBytes tag: ${plutusData.tag}`)
        }
      }

      return encodeHashNoNull(plutusData.bytes) as EncodedBoundedBytes

    } else {

      const fullBytes         = encodeHashNoNull(plutusData.bytes)
      const chunks            = createCborArray<Buffer>()

      updateEncodingInfo(chunks, plutusData.chunkSizes as CborArray)

      let offset              = 0

      for (const size of plutusData.chunkSizes) {

        const chunk           = fullBytes.subarray(offset, offset + size) as CborBuffer
        const head            = plutusData.chunkAdditionalInfo?.[chunks.length]

        if (head !== undefined) { chunk.additionalInfo = head }

        chunks.push(chunk)
        offset                += size
      }

      // Chunk sizes describe the original encoding and may be stale after an edit.
      while (offset < fullBytes.length) {

        chunks.push(fullBytes.subarray(offset, offset + 64))
        offset                += 64
      }

      if (plutusData.tag) {

        const t               = plutusData.tag

        if (t.eq(CBOR_TAG.TAG_BIG_UINT)) {

          return createCborTag<EncodedBoundedBytes, typeof CBOR_TAG.TAG_BIG_UINT>({ chunks }, t)

        } else if (t.eq(CBOR_TAG.TAG_BIG_NINT)) {

          return createCborTag<EncodedBoundedBytes, typeof CBOR_TAG.TAG_BIG_NINT>({ chunks }, t)

        } else {

          throw new Error(`Unsupported PlutusBytes tag: ${plutusData.tag}`)
        }
      }

      return { chunks } as EncodedBoundedBytes
    }
  }

  if (type === PLUTUS_DATA_TYPE.LIST) {

    const plutusDataList      = (plutusData as PlutusList | PlutusListBuffer).list

    return <CborArray<EncodedPlutusData>>encodeArray(plutusDataList,

      (data: PlutusData | PlutusDataBuffer) => encodePlutusData(data)
    )
  }

  if (type === PLUTUS_DATA_TYPE.MAP)      {

    const plutusDataMap       = (plutusData as PlutusMap | PlutusMapBuffer).map

    return <CborMap<EncodedPlutusData, EncodedPlutusData>>encodeMapArray(plutusDataMap,

      (k: PlutusData | PlutusDataBuffer) => encodePlutusData(k),
      (v: PlutusData | PlutusDataBuffer) => encodePlutusData(v)
    )
  }

  if (type === PLUTUS_DATA_TYPE.CONSTR)   {

    const plutusDataConst     = plutusData as PlutusConstr | PlutusConstrBuffer
    const constr              = plutusDataConst.constructor as TagType
    const tag                 = plutusDataConst.tag         as TagType

    const fields              = <CborArray<EncodedPlutusData>>encodeArray(plutusDataConst.fields,
      (data: PlutusData | PlutusDataBuffer) => encodePlutusData(data)
    )

    if (tag.eq(CBOR_TAG.TAG_102)) {

      return <EncodedPlutusDataConstr7to1279>createCborTag(encodeTuple([ cn(sub(constr, 7), constr.additionalInfo), fields ], plutusDataConst), tag)
    }

    return <EncodedPlutusDataConstr>createCborTag(fields, tag)
  }

  throw new Error(`Encode Unknown PlutusData type: ${type}`)
}

// script =
//   [  0, native_script      ; Native scripts with guard support (7 variants)
//   // 1, plutus_v1_script
//   // 2, plutus_v2_script
//   // 3, plutus_v3_script
//   // 4, plutus_v4_script   ; (NEW)
//   ]
export const encodeScript     = (
  script:                     Script | ScriptBuffer | SerializedScript | SerializedScriptBuffer
): EncodedScript => encodeTypedTuple(encodeScriptFields(script), script)

const encodeScriptFields      = (
  script:                     Script | ScriptBuffer | SerializedScript | SerializedScriptBuffer
): EncodedScript => {

  const t                     = script.type

  if (t.eq(SCRIPT_TYPE.NATIVE_SCRIPT)) {

    return <EncodedScript>[ SCRIPT_TYPE.NATIVE_SCRIPT, encodeNativeScript((script as ScriptNative | ScriptNativeBuffer).script) ]

  } else if (t.eq(SCRIPT_TYPE.PLUTUS_V1_SCRIPT)) {

    return <EncodedScript>[ SCRIPT_TYPE.PLUTUS_V1_SCRIPT, encodePlutusV1Script((script as ScriptPlutusV1 | ScriptPlutusV1Buffer).script) ]

  } else if (t.eq(SCRIPT_TYPE.PLUTUS_V2_SCRIPT)) {

    return <EncodedScript>[ SCRIPT_TYPE.PLUTUS_V2_SCRIPT, encodePlutusV2Script((script as ScriptPlutusV2 | ScriptPlutusV2Buffer).script) ]

  } else if (t.eq(SCRIPT_TYPE.PLUTUS_V3_SCRIPT)) {

    return <EncodedScript>[ SCRIPT_TYPE.PLUTUS_V3_SCRIPT, encodePlutusV3Script((script as ScriptPlutusV3 | ScriptPlutusV3Buffer).script) ]

  } else if (t.eq(SCRIPT_TYPE.PLUTUS_V4_SCRIPT)) {

    return <EncodedScript>[ SCRIPT_TYPE.PLUTUS_V4_SCRIPT, encodePlutusV4Script((script as ScriptPlutusV4 | ScriptPlutusV4Buffer).script) ]
  }

  throw new Error(`Unknown script type: ${(script as Script | ScriptBuffer).type}`)
}

// Field 14: required_signers (maybe wrapped in Tag 258 for Conway)
export const encodeGuards     = (
  guards:                     Array<Credential | CredentialBuffer>,
  options?:                   TransactionEncodeOptions
): EncodedGuards => {

  // nonempty_set<a0>         = #6.258([+ a0])/ [+ a0]
  // nonempty_oset<a0>        = #6.258([+ a0])/ [+ a0]
  // guards                   = nonempty_set<addr_keyhash>/ nonempty_oset<credential>
  const targetEra             = options?.targetEra ?? ERA.CONWAY
  const encodeCredentials     = isAtLeastEra(targetEra, ERA.DIJKSTRA)
    && !guards.every(guard => guard.hashOnly && guard.type.eq(CREDENTIAL_TYPE.KEY))

  return <EncodedGuards>encodeArray(guards,

    (item: Credential | CredentialBuffer) => {

      if (encodeCredentials) {

        return encodeCredential(item)
      }

      if (!item.type.eq(CREDENTIAL_TYPE.KEY)) {

        throw new Error(`Script guards require Dijkstra target era, got ${targetEra}`)
      }

      return encodeHashNoNull(item.hash!)
    }
  )
}

export const encodeNetworkId = (
  networkId:                  NetworkId
): EncodedNetworkId => {

  return cn(networkId as NetworkId)
}

export const encodeTransactionBody = (
  body:                       TransactionBody | TransactionBodyBuffer,
  options?:                   TransactionEncodeOptions
): EncodedTransactionBody => {

  if (!body.inputs)              { throw new Error('Transaction body must have inputs') }
  if (!body.outputs)             { throw new Error('Transaction body must have outputs') }
  if (body.fee === undefined)    { throw new Error('Transaction body must have fee') }

  const _body                    = <EncodedTransactionBody>createCborMap()

  _body.push([ TRANSACTION_BODY_MAP_KEY.INPUTS,                                                                            encodeTransactionInputs(body.inputs)                  ])
  _body.push([ TRANSACTION_BODY_MAP_KEY.OUTPUTS,                                                                          encodeTransactionOutputs(body.outputs)                 ])
  _body.push([ TRANSACTION_BODY_MAP_KEY.FEE,                                                                                            encodeCoin(body.fee)                     ])

  if (body.ttl                     !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.TTL,                                                     body.ttl                      ]) }
  if (body.certificates            !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.CERTIFICATES,                         encodeCertificates(body.certificates)            ]) }
  if (body.withdrawals             !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.WITHDRAWALS,                           encodeWithdrawals(body.withdrawals)             ]) }
  if (body.update                  !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.UPDATE,                                     encodeUpdate(body.update)                  ]) }
  if (body.auxiliaryDataHash       !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.AUXILIARY_DATA_HASH,                          encodeHash(body.auxiliaryDataHash)!      ]) }
  if (body.validityIntervalStart   !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.VALIDITY_INTERVAL_START,                                 body.validityIntervalStart    ]) }
  if (body.mint                    !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.MINT,                                         encodeMint(body.mint)                    ]) }
  if (body.scriptDataHash          !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.SCRIPT_DATA_HASH,                             encodeHash(body.scriptDataHash)!         ]) }
  if (body.collateralInputs        !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.COLLATERAL_INPUTS,               encodeTransactionInputs(body.collateralInputs)        ]) }
  if (body.guards                  !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.GUARDS,                                     encodeGuards(body.guards, options)         ]) }
  if (body.networkId               !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.NETWORK_ID,                              cn(body.networkId, body.networkIdAdditionalInfo)               ]) }
  if (body.collateralReturn        !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.COLLATERAL_OUTPUT,               encodeTransactionOutput(body.collateralReturn)        ]) }
  if (body.totalCollateral         !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.TOTAL_COLLATERAL,                             encodeCoin(body.totalCollateral)         ]) }
  if (body.referenceInputs         !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.REFERENCE_INPUTS,                encodeTransactionInputs(body.referenceInputs)         ]) }
  if (body.votingProcedures        !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.VOTING_PROCEDURES,                encodeVotingProcedures(body.votingProcedures)        ]) }
  if (body.proposalProcedures      !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.PROPOSAL_PROCEDURES,            encodeProposalProcedures(body.proposalProcedures)      ]) }
  if (body.currentTreasuryValue    !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.CURRENT_TREASURY_VALUE,                       encodeCoin(body.currentTreasuryValue)    ]) }
  if (body.treasuryDonation        !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.TREASURY_DONATION,                            encodeCoin(body.treasuryDonation)        ]) }
  if (body.subTransactions?.length) {               _body.push([ TRANSACTION_BODY_MAP_KEY.SUB_TRANSACTIONS,                  encodeSubTransactions(body.subTransactions)         ]) }
  if (body.requiredTopLevelGuards  !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS,  encodeRequiredTopLevelGuards(body.requiredTopLevelGuards) ]) }
  if (body.directDeposits          !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.DIRECT_DEPOSITS,                    encodeDirectDeposits(body.directDeposits)          ]) }
  if (body.accountBalanceIntervals !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.ACCOUNT_BALANCE_INTERVALS, encodeAccountBalanceIntervals(body.accountBalanceIntervals) ]) }
  if (body.startingAccountBalanceIntervals !== undefined) { _body.push([ TRANSACTION_BODY_MAP_KEY.STARTING_ACCOUNT_BALANCE_INTERVALS, encodeAccountBalanceIntervals(body.startingAccountBalanceIntervals) ]) }

  restoreNumericMapEncoding(_body as CborMap, body, TRANSACTION_BODY_MAP_KEY_ORDER)

  return _body
}

export const encodeSubTransactionBody = (
  body:                       SubTransactionBody | SubTransactionBodyBuffer,
  options?:                   TransactionEncodeOptions
): EncodedSubTransactionBody => {

  if (!body.inputs)              { throw new Error('Transaction body must have inputs') }
  if (!body.outputs)             { throw new Error('Transaction body must have outputs') }

  const targetEra                = options?.targetEra ?? ERA.DIJKSTRA
  const _body                    = <EncodedSubTransactionBody>createCborMap()

  _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.INPUTS,                          encodeTransactionInputs(body.inputs)                  ])
  _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.OUTPUTS,                        encodeTransactionOutputs(body.outputs)                 ]) //,
  // _body.push([ TRANSACTION_BODY_MAP_KEY.FEE,                                                toBig(body.fee)                     ])

  if (body.ttl                     !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.TTL,                                                     body.ttl                      ]) }
  if (body.certificates            !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.CERTIFICATES,                         encodeCertificates(body.certificates)            ]) }
  if (body.withdrawals             !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.WITHDRAWALS,                           encodeWithdrawals(body.withdrawals)             ]) }
  // if (body.update               !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.UPDATE,                                     encodeUpdate(body.update)                  ]) }
  if (body.auxiliaryDataHash       !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.AUXILIARY_DATA_HASH,                          encodeHash(body.auxiliaryDataHash)!      ]) }
  if (body.validityIntervalStart   !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.VALIDITY_INTERVAL_START,                                 body.validityIntervalStart    ]) }
  if (body.mint                    !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.MINT,                                         encodeMint(body.mint)                    ]) }
  if (body.scriptDataHash          !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.SCRIPT_DATA_HASH,                             encodeHash(body.scriptDataHash)!         ]) }
  // if (body.collateralInputs     !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.COLLATERAL_INPUTS,               encodeTransactionInputs(body.collateralInputs)        ]) }
  if (body.guards                  !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.GUARDS,                                     encodeGuards(body.guards, { targetEra })   ]) }
  if (body.networkId               !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.NETWORK_ID,                              cn(body.networkId, body.networkIdAdditionalInfo)               ]) }
  // if (body.collateralReturn     !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.COLLATERAL_OUTPUT,               encodeTransactionOutput(body.collateralReturn)        ]) }
  // if (body.totalCollateral      !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.TOTAL_COLLATERAL,                                  toBig(body.totalCollateral)         ]) }
  if (body.referenceInputs         !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.REFERENCE_INPUTS,                encodeTransactionInputs(body.referenceInputs)         ]) }
  if (body.votingProcedures        !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.VOTING_PROCEDURES,                encodeVotingProcedures(body.votingProcedures)        ]) }
  if (body.proposalProcedures      !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.PROPOSAL_PROCEDURES,            encodeProposalProcedures(body.proposalProcedures)      ]) }
  if (body.currentTreasuryValue    !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.CURRENT_TREASURY_VALUE,                       encodeCoin(body.currentTreasuryValue)    ]) }
  if (body.treasuryDonation        !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.TREASURY_DONATION,                            encodeCoin(body.treasuryDonation)        ]) }
  // if (body.subTransactions      !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.SUB_TRANSACTIONS,                  encodeSubTransactions(body.subTransactions)         ]) }
  if (body.requiredTopLevelGuards  !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS,  encodeRequiredTopLevelGuards(body.requiredTopLevelGuards)  ]) }
  if (body.directDeposits          !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.DIRECT_DEPOSITS,                    encodeDirectDeposits(body.directDeposits)          ]) }
  if (body.accountBalanceIntervals !== undefined) { _body.push([ SUB_TRANSACTION_BODY_MAP_KEY.ACCOUNT_BALANCE_INTERVALS, encodeAccountBalanceIntervals(body.accountBalanceIntervals) ]) }

  restoreNumericMapEncoding(_body as CborMap, body, SUB_TRANSACTION_BODY_MAP_KEY_ORDER)

  // A separately signed child may use legal representations that its semantic
  // model normalizes. Reuse authored bytes only if the current fields still
  // encode like the original fields; stale bytes must never hide an edit.
  if (body.bytes && targetEra === ERA.DIJKSTRA) {

    const current             = encodeCborBuffer(_body)

    if (!current.equals(body.bytes)) {

      const original          = decodeCbor(body.bytes, { trackPositions: true }) as EncodedSubTransactionBody
      if (encodeCborBuffer(normalizeByteStrings(_body)).equals(encodeCborBuffer(normalizeByteStrings(original)))) {

        return original
      }
    }
  }

  return _body
}

export const encodeVKeyWitness = (
  witness:                    VKeyWitness | VKeyWitnessBuffer
): EncodedVKeyWitness =>{

  return encodeTuple([
    encodeHashNoNull(witness.vkey),
    encodeHashNoNull(witness.signature)
  ], witness)
}

export const encodeVKeyWitnessSet = (
  witnesses:                  Array<VKeyWitness | VKeyWitnessBuffer>
): EncodedVKeyWitnessSet => {

  return <EncodedVKeyWitnessSet>encodeArray(
    witnesses,
    (witness: VKeyWitness | VKeyWitnessBuffer) => encodeVKeyWitness(witness)
  )
}

export const encodeNativeScriptSet = (
  scripts:                    Array<NativeScript | NativeScriptBuffer>
): EncodedNativeScriptSet => {

  return <EncodedNativeScriptSet>encodeArray(
    scripts,
    (script: NativeScript | NativeScriptBuffer) => encodeNativeScript(script)
  )
}

export const encodeBootstrapWitness = (
  witness:                    BootstrapWitness | BootstrapWitnessBuffer
): EncodedBootstrapWitness => {

  return encodeTuple([
    encodeHashNoNull(witness.publicKey),
    encodeHashNoNull(witness.signature),
    encodeHashNoNull(witness.chainCode),
    encodeHashNoNull(witness.attributes)
  ], witness)
}

export const encodeBootstrapWitnessSet = (
  witnesses:                  Array<BootstrapWitness | BootstrapWitnessBuffer>
): EncodedBootstrapWitnessSet => {

  return <EncodedBootstrapWitnessSet>encodeArray(
    witnesses,
    (witness: BootstrapWitness | BootstrapWitnessBuffer) => encodeBootstrapWitness(witness)
  )
}

export const encodePlutusV1Script = (
  script:                     PlutusV1Script | PlutusV1ScriptBuffer
): EncodedPlutusV1Script => {

  return <EncodedPlutusV1Script>encodeHashNoNull(script)
}

export const encodePlutusV1ScriptSet = (
  scripts:                    Array<PlutusV1Script | PlutusV1ScriptBuffer>
): EncodedPlutusV1ScriptSet => {

  return <EncodedPlutusV1ScriptSet>encodeArray(scripts, encodePlutusV1Script)
}

export const encodePlutusV2Script = (
  script:                     PlutusV2Script | PlutusV2ScriptBuffer
): EncodedPlutusV2Script => {

  return <EncodedPlutusV2Script>encodeHashNoNull(script)
}

export const encodePlutusV2ScriptSet = (
  scripts:                    Array<PlutusV2Script | PlutusV2ScriptBuffer>
): EncodedPlutusV2ScriptSet => {

  return <EncodedPlutusV2ScriptSet>encodeArray(scripts, encodePlutusV2Script)
}

export const encodePlutusV3Script = (
  script:                     PlutusV3Script | PlutusV3ScriptBuffer
): EncodedPlutusV3Script => {

  return <EncodedPlutusV3Script>encodeHashNoNull(script)
}

export const encodePlutusV3ScriptSet = (
  scripts:                    Array<PlutusV3Script | PlutusV3ScriptBuffer>
): EncodedPlutusV3ScriptSet => {

  return <EncodedPlutusV3ScriptSet>encodeArray(scripts, encodePlutusV3Script)
}

export const encodePlutusV4Script = (
  script:                     PlutusV4Script | PlutusV4ScriptBuffer
): EncodedPlutusV4Script => {

  return <EncodedPlutusV4Script>encodeHashNoNull(script)
}

export const encodePlutusV4ScriptSet = (
  scripts:                    Array<PlutusV4Script | PlutusV4ScriptBuffer>
): EncodedPlutusV4ScriptSet => {

  return <EncodedPlutusV4ScriptSet>encodeArray(scripts, encodePlutusV4Script)
}

export const encodePlutusDataSet = (
  dataItems:                  Array<PlutusData | PlutusDataBuffer>
): EncodedPlutusDataSet => {

  return <EncodedPlutusDataSet>encodeArray(dataItems, (data: PlutusData | PlutusDataBuffer) => encodePlutusData(data) )
}

export type RedeemerEncodingStyle = 'array' | 'map'

const getRedeemerEncodingStyle = (
  era:                        Era | undefined,
  redeemers?:                 CborArray<Redeemer | RedeemerBuffer>,
): RedeemerEncodingStyle | undefined => {

  // Preserve a decoded Conway legacy array. Newly authored Conway redeemers
  // still default to maps; Dijkstra always requires map form.
  if (era === ERA.CONWAY && redeemers?.isMap === false) { return undefined }

  return era === ERA.CONWAY || era === ERA.DIJKSTRA ? 'map' : 'array'
}

export const encodeRedeemers = (
  redeemers:                  Array<Redeemer | RedeemerBuffer>,
  style?:                     RedeemerEncodingStyle
): EncodedRedeemers => {

  if (isCborMap(redeemers) || style === 'map') {

    const redeemerMap         = redeemers as unknown as CborMap
    const encodedRedeemers    = isCborMap(redeemers)
      ? <EncodedRedeemerMap>createCborMap(redeemerMap.encoding, redeemerMap.tag)
      : <EncodedRedeemerMap>createCborMap()

    if (isCborMap(redeemers)) { updateEncodingInfo(encodedRedeemers, redeemerMap) }

    for (const redeemer of redeemers) {

      encodedRedeemers.push([
        encodeTuple([                  redeemer.tag,   redeemer.index ], redeemer.keyEncoding ?? {}),
        encodeTuple([ encodePlutusData(redeemer.data), redeemer.exUnits ], redeemer.valueEncoding ?? {})
      ])
    }

    return encodedRedeemers
  }

  return <EncodedRedeemerArray>encodeArray(redeemers,

    (redeemer: Redeemer | RedeemerBuffer) => encodeTuple([ redeemer.tag, redeemer.index, encodePlutusData(redeemer.data), redeemer.exUnits ], redeemer)
  )
}

export const encodeTransactionWitnessSet = (
  witnessSet:                 TransactionWitnessSet | TransactionWitnessSetBuffer,
  era?:                       Era
): EncodedTransactionWitnessSet => {

  const _witnessSet           = <EncodedTransactionWitnessSet>createCborMap()

  if (witnessSet.vKeyWitness      !== undefined) { _witnessSet.push([ WITNESS_SET_MAP_KEY.VKEY_WITNESS,           encodeVKeyWitnessSet(witnessSet.vKeyWitness)      ]) }
  if (witnessSet.nativeScript     !== undefined) { _witnessSet.push([ WITNESS_SET_MAP_KEY.NATIVE_SCRIPTS,        encodeNativeScriptSet(witnessSet.nativeScript)     ]) }
  if (witnessSet.bootstrapWitness !== undefined) { _witnessSet.push([ WITNESS_SET_MAP_KEY.BOOTSTRAP_WITNESS, encodeBootstrapWitnessSet(witnessSet.bootstrapWitness) ]) }
  if (witnessSet.plutusV1Script   !== undefined) { _witnessSet.push([ WITNESS_SET_MAP_KEY.PLUTUS_V1_SCRIPT,    encodePlutusV1ScriptSet(witnessSet.plutusV1Script)   ]) }
  if (witnessSet.plutusData       !== undefined) { _witnessSet.push([ WITNESS_SET_MAP_KEY.PLUTUS_DATA,             encodePlutusDataSet(witnessSet.plutusData)       ]) }
  if (witnessSet.redeemers        !== undefined) { _witnessSet.push([ WITNESS_SET_MAP_KEY.REDEEMERS,                   encodeRedeemers(witnessSet.redeemers, getRedeemerEncodingStyle(era, witnessSet.redeemers))        ]) }
  if (witnessSet.plutusV2Script   !== undefined) { _witnessSet.push([ WITNESS_SET_MAP_KEY.PLUTUS_V2_SCRIPT,    encodePlutusV2ScriptSet(witnessSet.plutusV2Script)   ]) }
  if (witnessSet.plutusV3Script   !== undefined) { _witnessSet.push([ WITNESS_SET_MAP_KEY.PLUTUS_V3_SCRIPT,    encodePlutusV3ScriptSet(witnessSet.plutusV3Script)   ]) }
  if (witnessSet.plutusV4Script   !== undefined) { _witnessSet.push([ WITNESS_SET_MAP_KEY.PLUTUS_V4_SCRIPT,    encodePlutusV4ScriptSet(witnessSet.plutusV4Script)   ]) }

  restoreNumericMapEncoding(_witnessSet as CborMap, witnessSet, WITNESS_SET_MAP_KEY_ORDER)

  return _witnessSet
}

export const encodeTransactionMetadatum = (
  metadatum:                  TransactionMetadatum | TransactionMetadatumBuffer
): EncodedMetadatum => {

  if (!metadatum || typeof metadatum !== 'object') { return metadatum }
  if (!metadatum.type)                             { return metadatum }

  const type                  = metadatum.type

  if (type === METADATUM_TYPE.MAP) {

    return <CborMap<EncodedMetadatum, EncodedMetadatum>>encodeMapArray(
      metadatum.map,
      (k: TransactionMetadatum | TransactionMetadatumBuffer) => encodeTransactionMetadatum(k),
      (v: TransactionMetadatum | TransactionMetadatumBuffer) => encodeTransactionMetadatum(v)
    )
  }

  if (type === METADATUM_TYPE.LIST) {

    return <CborArray<EncodedMetadatum>>encodeArray(
      metadatum.list,
      (v: TransactionMetadatum | TransactionMetadatumBuffer) => encodeTransactionMetadatum(v)
    )
  }

  if (type === METADATUM_TYPE.INTEGER) { return metadatum.value }
  if (type === METADATUM_TYPE.BYTES) {

    const bytes               = encodeHashNoNull(metadatum.bytes)
    const chunks              = metadatum.chunkEncoding

    return chunks && Buffer.concat(chunks.chunks).equals(bytes) ? chunks : bytes
  }

  if (type === METADATUM_TYPE.TEXT) {

    const chunks              = metadatum.chunkEncoding

    return chunks && chunks.chunks.join('') === metadatum.text.toString() ? chunks : metadatum.text
  }

  throw new Error(`Unhandled metadatum type: ${type}`)
}

export const encodeTransactionMetadataMap = (
  metadata:                   TransactionMetadataMap | TransactionMetadataMapBuffer
): EncodedMetadata => {

  return <EncodedMetadata>encodeMapArray(metadata,

    (key:       EncodedMetadataLabel) => key,
    (metadatum: TransactionMetadatum | TransactionMetadatumBuffer) => encodeTransactionMetadatum(metadatum)
  )
}

export const encodeAuxiliaryData = (
  auxiliaryData:              AuxiliaryData | AuxiliaryDataBuffer | null | undefined
): EncodedAuxiliaryData | null | undefined => {

  if (auxiliaryData === undefined) { return undefined }
  if (auxiliaryData === null)      { return null }

  if (auxiliaryData.format === AUXILIARY_DATA_FORMAT.SHELLEY) {

    return encodeTransactionMetadataMap(auxiliaryData.metadata)

  } else if (auxiliaryData.format === AUXILIARY_DATA_FORMAT.ALLEGRA) {

    const auxData             = encodeTransactionMetadataMap(auxiliaryData.metadata)
    const nativeScriptsArray  = <EncodedAuxiliaryScripts>encodeArray(auxiliaryData.nativeScripts,

      (nativeScript: NativeScript | NativeScriptBuffer) => encodeNativeScript(nativeScript)
    )

    const encoded             = <[ EncodedMetadata, EncodedAuxiliaryScripts ]>[ auxData, nativeScriptsArray ]

    updateEncodingInfo(encoded as CborArray, auxiliaryData)

    return encoded

  } else if (auxiliaryData.format === AUXILIARY_DATA_FORMAT.ALONZO) {

    const auxData             = <EncodedAuxiliaryDataMap>createCborMap()

    if (auxiliaryData.metadata)        { auxData.push([ AUXILIARY_DATA_MAP_KEY.METADATA,          encodeTransactionMetadataMap(auxiliaryData.metadata) ]) }
    if (auxiliaryData.nativeScripts)   { auxData.push([ AUXILIARY_DATA_MAP_KEY.NATIVE_SCRIPTS,    encodeArray(auxiliaryData.nativeScripts, encodeNativeScript) as CborArray<EncodedNativeScript> ]) }
    if (auxiliaryData.plutusV1Scripts) { auxData.push([ AUXILIARY_DATA_MAP_KEY.PLUTUS_V1_SCRIPTS, encodeArray(auxiliaryData.plutusV1Scripts, encodeHashNoNull) as CborArray<EncodedPlutusV1Script> ]) }
    if (auxiliaryData.plutusV2Scripts) { auxData.push([ AUXILIARY_DATA_MAP_KEY.PLUTUS_V2_SCRIPTS, encodeArray(auxiliaryData.plutusV2Scripts, encodeHashNoNull) as CborArray<EncodedPlutusV2Script> ]) }
    if (auxiliaryData.plutusV3Scripts) { auxData.push([ AUXILIARY_DATA_MAP_KEY.PLUTUS_V3_SCRIPTS, encodeArray(auxiliaryData.plutusV3Scripts, encodeHashNoNull) as CborArray<EncodedPlutusV3Script> ]) }
    if (auxiliaryData.plutusV4Scripts) { auxData.push([ AUXILIARY_DATA_MAP_KEY.PLUTUS_V4_SCRIPTS, encodeArray(auxiliaryData.plutusV4Scripts, encodeHashNoNull) as CborArray<EncodedPlutusV4Script> ]) }

    restoreNumericMapEncoding(auxData as CborMap, auxiliaryData)

    return createCborTag(auxData, auxiliaryData.tagAdditionalInfo === undefined ? CBOR_TAG.TAG_259 : cn(259, auxiliaryData.tagAdditionalInfo))
  }

  throw new Error(`Unhandled auxiliary data format: ${(auxiliaryData as AuxiliaryData).format}`)
}

export const encodeTransaction = (
  transaction:                Transaction | TransactionBuffer,
  options?:                   TransactionEncodeOptions
): EncodedTransaction => {

  const minimumEra            =    getMinimumTransactionEra(transaction)
  const targetEra             =             options?.targetEra ?? minimumEra
  const body                  =       encodeTransactionBody(transaction.body, { targetEra })
  const witnessSet            = encodeTransactionWitnessSet(transaction.witnessSet, targetEra)
  const auxiliaryData         =         encodeAuxiliaryData(transaction.auxiliaryData)

  if (targetEra === ERA.DIJKSTRA) {

    if (transaction.isValid === false) {

      throw new Error('Dijkstra transactions must not encode isValid = false')
    }

    if (transaction.isValid === true) {

      return [
        body,
        witnessSet,
        true,
        auxiliaryData ?? null
      ]
    }

    return [
      body,
      witnessSet,
      auxiliaryData ?? null
    ]
  }

  if (
    minimumEra === ERA.ALONZO ||
    minimumEra === ERA.BABBAGE ||
    minimumEra === ERA.CONWAY
  ) {

    return <EncodedTransactionAlonzo>[
      body,
      witnessSet,
      transaction.isValid ?? true,
      auxiliaryData ?? null
    ]
  }

  if (transaction.isValid !== undefined) {

    return <EncodedTransactionAlonzo>[
      body,
      witnessSet,
      transaction.isValid,
      auxiliaryData ?? null
    ]
  }

  if (auxiliaryData) {

    if (isCborMap(auxiliaryData)) {

      return <EncodedTransactionShelley>[
        body,
        witnessSet,
        auxiliaryData as EncodedMetadata
      ]
    }
  }

  return <EncodedTransactionAllegra>[
    body,
    witnessSet,
    auxiliaryData ?? null
  ]
}

export const encodeSubTransaction = (
  transaction:                SubTransaction | SubTransactionBuffer,
  options?:                   TransactionEncodeOptions
): EncodedSubTransaction => {

  const body                  =    encodeSubTransactionBody(transaction.body, options)
  const witnessSet            = encodeTransactionWitnessSet(transaction.witnessSet, options?.targetEra ?? ERA.DIJKSTRA)
  const auxiliaryData         =         encodeAuxiliaryData(transaction.auxiliaryData)

  return [
    body,
    witnessSet,
    auxiliaryData ?? null
  ]
}

export const encodeSubTransactions = (
  subTransactions:            Array<SubTransaction | SubTransactionBuffer>
): EncodedSubTransactions => {

  return <EncodedSubTransactions>encodeArray<EncodedSubTransaction, SubTransaction | SubTransactionBuffer>(
    subTransactions,
    (subTransaction: SubTransaction | SubTransactionBuffer) => encodeSubTransaction(subTransaction, { targetEra: ERA.DIJKSTRA })
  )
}

export const encodeTransactionCbor = (
  transaction:                EncodedTransaction | EncodedSubTransaction
): CborHex => {

  return encodeCbor(transaction)
}
