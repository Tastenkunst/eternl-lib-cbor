import {
  type RedeemerEncodingInfo,
}                             from '../decode/witness-encoding'
import {
  type AddressKind,
  type AddressType,
  type BlockNo,
  type CertificateType,
  type CredentialType,
  type EncodedCoin,
  type EpochInterval,
  type EpochNo,
  type ExUnitPrices,
  type ExUnits,
  type Int64,
  type KESPeriod,
  type MajorProtocolVersion,
  type MinorProtocolVersion,
  type MIRPotType,
  type NetworkId,
  type NonceType,
  type NonnegativeInterval,
  type Port,
  type PositiveInterval,
  type PositiveWord32,
  type ProtocolVersion,
  type RedeemerTag,
  type SequenceNumber,
  type SlotNo,
  type UInt,
  type UInt2,
  type UInt4,
  type UInt8,
  type UnitInterval,
  type URL,
  type VoterType,
  type VoteType,
  ADDRESS_KIND,
  ADDRESS_TYPE,
  AUXILIARY_DATA_FORMAT,
  CBOR_TAG,
  CERTIFICATE_TYPE,
  CREDENTIAL_TYPE,
  DATUM,
  DREP_TYPE,
  GOV_ACTION_TYPE,
  METADATUM_TYPE,
  NATIVE_SCRIPT_TYPE,
  PLUTUS_DATA_TYPE,
  RELAY_TYPE,
  SCRIPT_TYPE,
}                             from '../encode/types'
import {
  type BufferState,
  type CborAdditionalInfo,
  type CborArray,
  type CborBuffer             as LibCborBuffer,
  type CborByteString,
  type CborMap,
  type CborString,
  type CborTextString,
  type CborValue,
  type EncodingInfo,
  type SizeInfo,
  type TagType,
  createCborTag,
  encodeCborBuffer,
}                             from '../lib'
import {
  type ByteChunkEncoding,
}                             from '../lib/byte-chunks'
import {
  type GovActionIdEncoding,
  type TupleEncodingInfo,
}                             from '../lib/tuple-encoding'

export type Hex               = LibCborBuffer
export type AdditionalBytes   = Hex
export type KESSignature      = Hex               // kes_signature = bytes .size 448   - string length 896

export type Hash28            = Hex
export type AddrKeyHash       = Hash28
export type PoolKeyHash       = Hash28
export type GenesisHash       = Hash28
export type GenesisDelegateHash = Hash28
export type ScriptHash        = Hash28
export type PolicyId          = Hash28
export type AssetName         = Hex

export type Hash29            = Hex
export type RewardAccount     = Hash29

export type Hash32            = Hex
export type VKey              = Hash32
export type PublicKey         = VKey
export type VRFVKey           = Hash32
export type ChainCode         = Hash32
export type PoolMetadataHash  = Hash32
export type AnchorDataHash    = Hash32
export type AuxiliaryDataHash = Hash32
export type ScriptDataHash    = Hash32
export type VRFKeyHash        = Hash32
export type ExtraEntropy      = Hash32

export type TransactionHash   = Hash32
export type TransactionIndex  = UInt2
export type GovActionIndex    = UInt2
export type GovActionIdHash   = Hex  // TransactionHash + GovActionIndex as Hex

export type Hash64            = Hex
export type Signature         = Hash64
// export type SignKeyKES        = Hash64

export type Cbor              = Hex

export type PlutusDataCbor    = Cbor              // inline datum
export type ScriptCbor        = Cbor              // output scriptRef

// ; The real type of plutus_v1_script, plutus_v2_script and
// ; plutus_v3_script is bytes. However, because we enforce
// ; uniqueness when many scripts are supplied, we need to hack
// ; around for tests in order to avoid generating duplicates, since
// ; the cddl tool we use for roundtrip testing doesn't generate
// ; distinct collections.
// plutus_v1_script = distinct_VBytes
// plutus_v2_script = distinct_VBytes
// plutus_v3_script = distinct_VBytes
// plutus_v4_script = distinct_VBytes
export type PlutusV1Script    = Hex
export type PlutusV2Script    = Hex
export type PlutusV3Script    = Hex
export type PlutusV4Script    = Hex

export type TermLimit         = EpochNo

export type Coin              = EncodedCoin
export type Quantity          = EncodedCoin

export type CostModels                  = CborMap< UInt, Int64[] >

export type PoolVotingThresholds        = [
  UnitInterval,
  UnitInterval,
  UnitInterval,
  UnitInterval,
  UnitInterval
]

export type DRepVotingThresholds        = [
  UnitInterval,
  UnitInterval,
  UnitInterval,
  UnitInterval,
  UnitInterval,
  UnitInterval,
  UnitInterval,
  UnitInterval,
  UnitInterval,
  UnitInterval
]

// ##############
// # CREDENTIAL #
// ##############

// credential = [0, addr_keyhash// 1, script_hash]
export interface CredentialFlags extends TupleEncodingInfo {
  hashAdditionalInfo?:        CborAdditionalInfo
  hashByteChunks?:            ByteChunkEncoding['byteChunks']
  hashOnly?:                  boolean
}
export interface CredentialKeyHash extends CredentialFlags {
  type:                       typeof CREDENTIAL_TYPE.KEY
  hash:                       AddrKeyHash
}
export interface CredentialScriptHash extends CredentialFlags {

  type:                       typeof CREDENTIAL_TYPE.SCRIPT
  hash:                       ScriptHash
}

export type Credential        = CredentialKeyHash | CredentialScriptHash

export const createCredential = (
  type:                       CredentialType,
  hash:                       AddrKeyHash | ScriptHash,
  hashOnly:                   boolean = false
): Credential => {

  const cred                  = <CredentialKeyHash>{
    type:                     type,
    hash
  }

  if (hashOnly)               { cred.hashOnly = true }

  return cred
}

export type CommitteeTermCredentials = CborMap<Credential, EpochNo>

// ##########
// # ANCHOR #
// ##########

// anchor = [url, data_hash]
// url = text .size (0..128)
export interface Anchor extends TupleEncodingInfo {
  urlAdditionalInfo?:         CborAdditionalInfo

  url:                        URL
  hash:                       AnchorDataHash
}

export const createAnchor     = (
  url:                        URL,
  hash:                       AnchorDataHash | PoolMetadataHash
): Anchor => {

  return {
    url,
    hash
  }
}

export type PoolMetadata      = Anchor

// ########
// # DREP #
// ########

// drep = [0, addr_keyhash // 1, script_hash // 2 // 3]
export interface DRepKeyHash extends TupleEncodingInfo {
  hashAdditionalInfo?:        CborAdditionalInfo
  hashByteChunks?:            ByteChunkEncoding['byteChunks']
  type:                       typeof DREP_TYPE.KEY_HASH
  keyHash:                    AddrKeyHash
}
export interface DRepScriptHash extends TupleEncodingInfo {
  hashAdditionalInfo?:        CborAdditionalInfo
  hashByteChunks?:            ByteChunkEncoding['byteChunks']
  type:                       typeof DREP_TYPE.SCRIPT_HASH
  scriptHash:                 ScriptHash
}
export interface DRepAbstain extends TupleEncodingInfo {
  type:                       typeof DREP_TYPE.ABSTAIN
}
export interface DRepNoConfidence extends TupleEncodingInfo {
  type:                       typeof DREP_TYPE.NO_CONFIDENCE
}

export type DRep              = DRepKeyHash | DRepScriptHash | DRepAbstain | DRepNoConfidence

export const createDRepKeyHash      = (   keyHash: AddrKeyHash): DRepKeyHash      => {

  return {
    type:                     DREP_TYPE.KEY_HASH as typeof DREP_TYPE.KEY_HASH,
    keyHash
  }
}
export const createDRepScriptHash   = (scriptHash: ScriptHash):  DRepScriptHash   => {

  return {
    type:                     DREP_TYPE.SCRIPT_HASH as typeof DREP_TYPE.SCRIPT_HASH,
    scriptHash
  }
}
export const createDRepAbstain      = ():                        DRepAbstain      => {

  return {
    type:                     DREP_TYPE.ABSTAIN as typeof DREP_TYPE.ABSTAIN
  }
}
export const createDRepNoConfidence = ():                        DRepNoConfidence => {

  return {
    type:                     DREP_TYPE.NO_CONFIDENCE as typeof DREP_TYPE.NO_CONFIDENCE
  }
}

// ################
// # CERTIFICATES #
// ################

// ; The first field determines where the funds are drawn from.
// ;   0 denotes the reserves,
// ;   1 denotes the treasury.
// ; If the second field is a map, funds are moved to stake credentials.
// ; Otherwise, the funds are given to the other accounting pot.
// ; NOTE:
// ;   This has been safely backported to Shelley from Alonzo.
// move_instantaneous_reward = [0/ 1, {* stake_credential => delta_coin}/ coin]
export interface MoveInstantaneousReward extends BufferState {
  pot:                        MIRPotType
  rewardsMap?:                CborMap<Credential, Coin>     // Either this
  coin?:                      Coin                          // Or this
}

// ###################
// # POOL PARAMETERS #
// ###################

// single_host_addr           = (0, port / nil, ipv4 / nil, ipv6 / nil)
// ipv4                       = bytes .size 4
// ipv6                       = bytes .size 16
export interface SingleHostAddr extends TupleEncodingInfo {
  type:                       typeof RELAY_TYPE.SINGLE_HOST_ADDR
  port?:                      Port
  ipv4?:                      Hex  // 8 hex chars (4 bytes)
  ipv6?:                      Hex  // 32 hex chars (16 bytes)
}

// ; dns_name: An A or AAAA DNS record
// single_host_name           = (1, port/ nil, dns_name)
export interface SingleHostName extends TupleEncodingInfo {
  type:                       typeof RELAY_TYPE.SINGLE_HOST_NAME
  port?:                      Port
  dnsName:                    CborString
}

export interface MultiHostName extends TupleEncodingInfo {
  type:                       typeof RELAY_TYPE.MULTI_HOST_NAME
  dnsName:                    CborString
}

export type Relay             = SingleHostAddr | SingleHostName | MultiHostName

// pool_params                = (operator, vrf_keyhash, pledge, cost, margin, reward_account, pool_owners, relays, pool_metadata)
export interface PoolParams extends BufferState {
  /** Absent in older encodings; null explicitly omits a Dijkstra BLS key. */
  blsKey?:                    { publicKey: Hex, proof: Hex } | null
  operator:                   PoolKeyHash
  vrfKeyHash:                 VRFKeyHash
  pledge:                     Coin
  cost:                       Coin
  margin:                     UnitInterval
  rewardAccount:              RewardAccount
  poolOwners:                 AddrKeyHash[]
  relays:                     Relay[]
  poolMetadata?:              PoolMetadata
}

export const createSingleHostAddrRelay = (
  port?:                      Port,
  ipv4?:                      Hex,
  ipv6?:                      Hex
): SingleHostAddr => {

  const relay: SingleHostAddr = {
    type:                     RELAY_TYPE.SINGLE_HOST_ADDR as typeof RELAY_TYPE.SINGLE_HOST_ADDR
  }

  if (port !== undefined)     { relay.port = port }
  if (ipv4 !== undefined)     { relay.ipv4 = ipv4 }
  if (ipv6 !== undefined)     { relay.ipv6 = ipv6 }

  return relay
}

export const createSingleHostNameRelay = (
  dnsName:                    CborString,
  port?:                      Port
): SingleHostName => {

  const relay: SingleHostName = {
    type:                     RELAY_TYPE.SINGLE_HOST_NAME as typeof RELAY_TYPE.SINGLE_HOST_NAME,
    dnsName
  }

  if (port !== undefined)     { relay.port = port }

  return relay
}

export const createMultiHostNameRelay = (
  dnsName:                    CborString
): MultiHostName => {

  return {
    type:                     RELAY_TYPE.MULTI_HOST_NAME as typeof RELAY_TYPE.MULTI_HOST_NAME,
    dnsName
  }
}

export const createPoolParams = (
  operator:                   PoolKeyHash,
  vrfKeyHash:                 VRFKeyHash,
  pledge:                     Coin,
  cost:                       Coin,
  margin:                     UnitInterval,
  rewardAccount:              RewardAccount,
  poolOwners:                 AddrKeyHash[],
  relays:                     Relay[],
  poolMetadata?:              PoolMetadata
): PoolParams => {

  const poolParams: PoolParams = {
    operator,
    vrfKeyHash,
    pledge,
    cost,
    margin,
    rewardAccount,
    poolOwners,
    relays
  }

  if (poolMetadata !== undefined) { poolParams.poolMetadata = poolMetadata }

  return poolParams
}

export interface ICertificate extends TupleEncodingInfo {
  type:                       CertificateType
}

// account_registration_cert                                   = ( 0, stake_credential)
// account_unregistration_cert                                 = ( 1, stake_credential)
// delegation_to_stake_pool_cert                               = ( 2, stake_credential, pool_keyhash)
// pool_registration_cert                                      = ( 3, pool_params)
// pool_retirement_cert                                        = ( 4, pool_keyhash, epoch_no)
// genesis_key_delegation                                      = ( 5, genesis_hash, genesis_delegate_hash, vrf_keyhash)
// move_instantaneous_rewards_cert                             = ( 6, move_instantaneous_reward)
// account_registration_deposit_cert                           = ( 7, stake_credential, coin)
// account_unregistration_deposit_cert                         = ( 8, stake_credential, coin)
// delegation_to_drep_cert                                     = ( 9, stake_credential, drep)
// delegation_to_stake_pool_and_drep_cert                      = (10, stake_credential, pool_keyhash, drep)
// account_registration_delegation_to_stake_pool_cert          = (11, stake_credential, pool_keyhash, coin)
// account_registration_delegation_to_drep_cert                = (12, stake_credential, drep, coin)
// account_registration_delegation_to_stake_pool_and_drep_cert = (13, stake_credential, pool_keyhash, drep, coin)
// committee_authorization_cert                                = (14, committee_cold_credential, committee_hot_credential)
// committee_resignation_cert                                  = (15, committee_cold_credential, anchor / nil)
// drep_registration_cert                                      = (16, drep_credential, coin, anchor / nil)
// drep_unregistration_cert                                    = (17, drep_credential, coin)
// drep_update_cert                                            = (18, drep_credential, anchor / nil)
export interface StakeRegistrationCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.STAKE_REGISTRATION
  stakeCred:                  Credential
}
export interface StakeDeregistrationCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.STAKE_DEREGISTRATION
  stakeCred:                  Credential
}
export interface DelegationToStakePoolCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_CERT
  stakeCred:                  Credential
  poolKeyHash:                PoolKeyHash
}
export interface PoolRegistrationCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.POOL_REGISTRATION
  poolParams:                 PoolParams
}
export interface PoolRetirementCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.POOL_RETIREMENT
  poolKeyHash:                PoolKeyHash
  epoch:                      EpochNo
}
export interface GenesisKeyDelegationCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION
  genesisHash:                GenesisHash
  genesisDelegateHash:        GenesisDelegateHash
  vrfKeyHash:                 VRFKeyHash
}
export interface MoveInstantaneousRewardsCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.MIR_CERT
  mirReward:                  MoveInstantaneousReward
}
export interface AccountRegistrationDepositCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT
  stakeCred:                  Credential
  deposit:                    Coin
}
export interface AccountUnregistrationDepositCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT
  stakeCred:                  Credential
  refund:                     Coin
}
export interface DelegationToDRepCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT
  stakeCred:                  Credential
  drep:                       DRep
}
export interface DelegationToStakePoolAndDRepCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT
  stakeCred:                  Credential
  poolKeyHash:                PoolKeyHash
  drep:                       DRep
}
export interface AccountRegistrationDelegationToStakePoolCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT
  stakeCred:                  Credential
  poolKeyHash:                PoolKeyHash
  deposit:                    Coin
}
export interface AccountRegistrationDelegationToDRepCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT
  stakeCred:                  Credential
  drep:                       DRep
  deposit:                    Coin
}
export interface AccountRegistrationDelegationToStakePoolAndDRepCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT
  stakeCred:                  Credential
  poolKeyHash:                PoolKeyHash
  drep:                       DRep
  deposit:                    Coin
}
export interface CommitteeAuthorizationCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT
  committeeColdCred:          Credential
  committeeHotCred:           Credential
}
export interface CommitteeResignationCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT
  committeeColdCred:          Credential
  anchor:                     Anchor | null
}
export interface DRepRegistrationCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.DREP_REGISTRATION_CERT
  drepCred:                   Credential
  deposit:                    Coin
  anchor:                     Anchor | null
}
export interface DRepUnregistrationCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT
  drepCred:                   Credential
  refund:                     Coin
}
export interface DRepUpdateCertificate extends ICertificate {
  type:                       typeof CERTIFICATE_TYPE.DREP_UPDATE_CERT
  drepCred:                   Credential
  anchor:                     Anchor | null
}

export type Certificate       =
  | StakeRegistrationCertificate
  | StakeDeregistrationCertificate
  | DelegationToStakePoolCertificate
  | PoolRegistrationCertificate
  | PoolRetirementCertificate
  | GenesisKeyDelegationCertificate
  | MoveInstantaneousRewardsCertificate
  | AccountRegistrationDepositCertificate
  | AccountUnregistrationDepositCertificate
  | DelegationToDRepCertificate
  | DelegationToStakePoolAndDRepCertificate
  | AccountRegistrationDelegationToStakePoolCertificate
  | AccountRegistrationDelegationToDRepCertificate
  | AccountRegistrationDelegationToStakePoolAndDRepCertificate
  | CommitteeAuthorizationCertificate
  | CommitteeResignationCertificate
  | DRepRegistrationCertificate
  | DRepUnregistrationCertificate
  | DRepUpdateCertificate

export type Certificates      = CborArray<Certificate>

export type DirectDeposits          = Withdrawals
export type RequiredTopLevelGuards  = CborMap<Credential, PlutusData | null>
export type AccountBalanceInterval  = Coin | [ Coin, Coin | null ] | [ null, Coin ]
export type AccountBalanceIntervals = CborMap<RewardAccount, AccountBalanceInterval>

export const createStakeRegistrationCertificate    = (stakeCred:       Credential):                                                      StakeRegistrationCertificate => {

  return <StakeRegistrationCertificate>{
    type:                     CERTIFICATE_TYPE.STAKE_REGISTRATION as typeof CERTIFICATE_TYPE.STAKE_REGISTRATION,
    stakeCred
  }
}
export const createStakeDeregistrationCertificate  = (stakeCred:       Credential):                                                      StakeDeregistrationCertificate => {

  return <StakeDeregistrationCertificate>{
    type:                     CERTIFICATE_TYPE.STAKE_DEREGISTRATION as typeof CERTIFICATE_TYPE.STAKE_DEREGISTRATION,
    stakeCred
  }
}
export const createDelegationToStakePoolCertificate = (stakeCred:       Credential, poolKeyHash: PoolKeyHash):                           DelegationToStakePoolCertificate => {

  return <DelegationToStakePoolCertificate>{
    type:                     CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_CERT as typeof CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_CERT,
    stakeCred,
    poolKeyHash
  }
}

export const createPoolRegistrationCertificate     = (     poolParams: PoolParams):                                                      PoolRegistrationCertificate => {

  return <PoolRegistrationCertificate>{
    type:                     CERTIFICATE_TYPE.POOL_REGISTRATION as typeof CERTIFICATE_TYPE.POOL_REGISTRATION,
    poolParams
  }
}
export const createPoolRetirementCertificate       = (    poolKeyHash: PoolKeyHash,      epoch: EpochNo):                                PoolRetirementCertificate => {

  return <PoolRetirementCertificate>{
    type:                     CERTIFICATE_TYPE.POOL_RETIREMENT as typeof CERTIFICATE_TYPE.POOL_RETIREMENT,
    poolKeyHash,
    epoch
  }
}
export const createGenesisKeyDelegationCertificate = (genesisHash:         GenesisHash,
                                                      genesisDelegateHash: GenesisDelegateHash,
                                                      vrfKeyHash:          VRFKeyHash):                                                  GenesisKeyDelegationCertificate => {

  return <GenesisKeyDelegationCertificate>{
    type:                     CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION as typeof CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION,
    genesisHash,
    genesisDelegateHash,
    vrfKeyHash
  }
}
export const createMoveInstantaneousRewardsCertificate = (  mirReward: MoveInstantaneousReward):                                         MoveInstantaneousRewardsCertificate => {

  return <MoveInstantaneousRewardsCertificate>{
    type:                     CERTIFICATE_TYPE.MIR_CERT as typeof CERTIFICATE_TYPE.MIR_CERT,
    mirReward
  }
}

export const createAccountRegistrationDepositCertificate = (stakeCred: Credential,                                        deposit: Coin): AccountRegistrationDepositCertificate => {

  return <AccountRegistrationDepositCertificate>{
    type:                     CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT as typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT,
    stakeCred,
    deposit
  }
}
export const createAccountUnregistrationDepositCertificate = (stakeCred: Credential,                                     refund: Coin): AccountUnregistrationDepositCertificate => {

  return <AccountUnregistrationDepositCertificate>{
    type:                     CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT as typeof CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT,
    stakeCred,
    refund
  }
}
export const createDelegationToDRepCertificate     = (stakeCred:       Credential,                           drep: DRep               ): DelegationToDRepCertificate => {

  return <DelegationToDRepCertificate>{
    type:                     CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT as typeof CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT,
    stakeCred,
    drep
  }
}
export const createDelegationToStakePoolAndDRepCertificate = (stakeCred: Credential, poolKeyHash: PoolKeyHash, drep: DRep): DelegationToStakePoolAndDRepCertificate => {

  return <DelegationToStakePoolAndDRepCertificate>{
    type:                     CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT as typeof CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT,
    stakeCred,
    poolKeyHash,
    drep
  }
}
export const createAccountRegistrationDelegationToStakePoolCertificate = (stakeCred: Credential, poolKeyHash: PoolKeyHash, deposit: Coin): AccountRegistrationDelegationToStakePoolCertificate => {

  return <AccountRegistrationDelegationToStakePoolCertificate>{
    type:                     CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT as typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT,
    stakeCred,
    poolKeyHash,
    deposit
  }
}
export const createAccountRegistrationDelegationToDRepCertificate = (stakeCred: Credential,                            drep: DRep, deposit: Coin): AccountRegistrationDelegationToDRepCertificate => {

  return <AccountRegistrationDelegationToDRepCertificate>{
    type:                     CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT as typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT,
    stakeCred,
    drep,
    deposit
  }
}
export const createAccountRegistrationDelegationToStakePoolAndDRepCertificate = (stakeCred: Credential, poolKeyHash: PoolKeyHash, drep: DRep, deposit: Coin): AccountRegistrationDelegationToStakePoolAndDRepCertificate => {

  return <AccountRegistrationDelegationToStakePoolAndDRepCertificate>{
    type:                     CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT as typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT,
    stakeCred,
    poolKeyHash,
    drep,
    deposit
  }
}

export const createCommitteeAuthorizationCertificate = (committeeColdCredential: Credential, committeeHotCredential: Credential      ): CommitteeAuthorizationCertificate => {

  return <CommitteeAuthorizationCertificate>{
    type:                     CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT as typeof CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT,
    committeeColdCred:        committeeColdCredential,
    committeeHotCred:         committeeHotCredential
  }
}
export const createCommitteeResignationCertificate = (committeeColdCredential: Credential,                 anchor: Anchor | null      ): CommitteeResignationCertificate => {

  return <CommitteeResignationCertificate>{
    type:                     CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT as typeof CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT,
    committeeColdCred:        committeeColdCredential,
    anchor
  }
}

export const createDRepRegistrationCertificate     = (         drepCredential: Credential, deposit: Coin,  anchor: Anchor | null      ): DRepRegistrationCertificate => {

  return <DRepRegistrationCertificate>{
    type:                     CERTIFICATE_TYPE.DREP_REGISTRATION_CERT as typeof CERTIFICATE_TYPE.DREP_REGISTRATION_CERT,
    drepCred:                 drepCredential,
    deposit,
    anchor
  }
}
export const createDRepUnregistrationCertificate   = (         drepCredential: Credential,  refund: Coin                              ): DRepUnregistrationCertificate => {

  return <DRepUnregistrationCertificate>{
    type:                     CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT as typeof CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT,
    drepCred:                 drepCredential,
    refund
  }
}
export const createDRepUpdateCertificate           = (         drepCredential: Credential,                 anchor: Anchor | null      ): DRepUpdateCertificate => {

  return <DRepUpdateCertificate>{
    type:                     CERTIFICATE_TYPE.DREP_UPDATE_CERT as typeof CERTIFICATE_TYPE.DREP_UPDATE_CERT,
    drepCred:                 drepCredential,
    anchor
  }
}

export const isStakeRegistrationCertificate                         = (cert: Certificate): cert is StakeRegistrationCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.STAKE_REGISTRATION)
export const isStakeDeregistrationCertificate                       = (cert: Certificate): cert is StakeDeregistrationCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.STAKE_DEREGISTRATION)
export const isDelegationToStakePoolCertificate                     = (cert: Certificate): cert is DelegationToStakePoolCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_CERT)
export const isPoolRegistrationCertificate                          = (cert: Certificate): cert is PoolRegistrationCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.POOL_REGISTRATION)
export const isPoolRetirementCertificate                            = (cert: Certificate): cert is PoolRetirementCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.POOL_RETIREMENT)
export const isGenesisKeyDelegationCertificate                      = (cert: Certificate): cert is GenesisKeyDelegationCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION)
export const isMoveInstantaneousRewardsCertificate                  = (cert: Certificate): cert is MoveInstantaneousRewardsCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.MIR_CERT)
export const isAccountRegistrationDepositCertificate                = (cert: Certificate): cert is AccountRegistrationDepositCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT)
export const isAccountUnregistrationDepositCertificate              = (cert: Certificate): cert is AccountUnregistrationDepositCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT)
export const isDelegationToDRepCertificate                          = (cert: Certificate): cert is DelegationToDRepCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT)
export const isDelegationToStakePoolAndDRepCertificate              = (cert: Certificate): cert is DelegationToStakePoolAndDRepCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT)
export const isAccountRegistrationDelegationToStakePoolCertificate  = (cert: Certificate): cert is AccountRegistrationDelegationToStakePoolCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT)
export const isAccountRegistrationDelegationToDRepCertificate       = (cert: Certificate): cert is AccountRegistrationDelegationToDRepCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT)
export const isAccountRegistrationDelegationToStakePoolAndDRepCertificate = (cert: Certificate): cert is AccountRegistrationDelegationToStakePoolAndDRepCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT)
export const isCommitteeAuthorizationCertificate                    = (cert: Certificate): cert is CommitteeAuthorizationCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT)
export const isCommitteeResignationCertificate                      = (cert: Certificate): cert is CommitteeResignationCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT)
export const isDRepRegistrationCertificate                          = (cert: Certificate): cert is DRepRegistrationCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.DREP_REGISTRATION_CERT)
export const isDRepUnregistrationCertificate                        = (cert: Certificate): cert is DRepUnregistrationCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT)
export const isDRepUpdateCertificate                                = (cert: Certificate): cert is DRepUpdateCertificate =>
  cert.type.eq(CERTIFICATE_TYPE.DREP_UPDATE_CERT)

// ##############################
// # PROTOCOL PARAMETER UPDATES #
// ##############################

// nonce = [0// 1, bytes .size 32]
export interface Nonce extends BufferState {
  type:                       NonceType
  hash?:                      ExtraEntropy
}

export const createNonce      = (
  type:                       NonceType,
  hash?:                      ExtraEntropy
): Nonce => {

  const nonce: Nonce          = { type }

  if (hash)                   { nonce.hash = hash }

  return nonce
}

export const createProtocolVersion = (
  major:                      MajorProtocolVersion,
  minor:                      MinorProtocolVersion
): ProtocolVersion => {

  return [ major, minor ]
}

// protocol_param_update with all fields
export interface ProtocolParamUpdate extends EncodingInfo {

  minfeeA?:                   Coin                  // Field 0
  minfeeB?:                   Coin                  // Field 1
  maxBlockBodySize?:          UInt4                 // Field 2
  maxTransactionSize?:        UInt4                 // Field 3
  maxBlockHeaderSize?:        UInt2                 // Field 4
  keyDeposit?:                Coin                  // Field 5
  poolDeposit?:               Coin                  // Field 6
  maximumEpoch?:              EpochInterval         // Field 7
  nOpt?:                      UInt2                 // Field 8: desired number of stake pools
  poolPledgeInfluence?:       NonnegativeInterval   // Field 9
  expansionRate?:             UnitInterval          // Field 10
  treasuryGrowthRate?:        UnitInterval          // Field 11
  decentralizationConstant?:  UnitInterval          // Field 12
  extraEntropy?:              Nonce                 // Field 13 nonce = [0// 1, bytes .size 32]
  protocolVersion?:           ProtocolVersion       // Field 14 - not tagged
  minUtxoValue?:              Coin                  // Field 15
  minPoolCost?:               Coin                  // Field 16
  coinPerUtxoByte?:           Coin                  // Field 17
  costModels?:                CostModels            // Field 18
  executionCosts?:            ExUnitPrices          // Field 19
  maxTxExUnits?:              ExUnits               // Field 20
  maxBlockExUnits?:           ExUnits               // Field 21
  maxValueSize?:              UInt4                 // Field 22
  collateralPercentage?:      UInt2                 // Field 23
  maxCollateralInputs?:       UInt2                 // Field 24
  poolVotingThresholds?:      PoolVotingThresholds  // Field 25
  drepVotingThresholds?:      DRepVotingThresholds  // Field 26
  minCommitteeSize?:          UInt2                 // Field 27
  committeeTermLimit?:        EpochInterval         // Field 28: epoch_interval
  govActionValidityPeriod?:   EpochInterval         // Field 29: epoch_interval
  govActionDeposit?:          Coin                  // Field 30
  drepDeposit?:               Coin                  // Field 31
  drepInactivityPeriod?:      EpochInterval         // Field 32: epoch_interval
  minFeeRefScriptCostPerByte?: NonnegativeInterval  // Field 33
  maxRefScriptSizePerBlock?:  UInt4                 // Field 34
  maxRefScriptSizePerTx?:     UInt4                 // Field 35
  refScriptCostStride?:       PositiveWord32        // Field 36: posWord32
  refScriptCostMultiplier?:   PositiveInterval      // Field 37
  maxPledgeLeverage?:         NonnegativeInterval | null // Field 38; null disables the bound
  minPoolMargin?:             UnitInterval // Field 39
  leiosAnnouncementPeriodLength?: UInt4 // Field 40; milliseconds
  leiosVotePeriodLength?:     UInt4 // Field 41; milliseconds
  leiosDiffusionPeriodLength?: UInt4 // Field 42; milliseconds
  leiosCommitteeSize?:        UInt2 // Field 43
  leiosQuorumStakeThreshold?: UnitInterval // Field 44
  maxEndorserBlockReferencesSize?: UInt4 // Field 45; bytes
  maxEndorserBlockTxsSize?:   UInt4 // Field 46; bytes
  maxEndorserBlockExUnits?:   ExUnits // Field 47; [memory, steps]
  maxRefScriptSizePerEndorserBlock?: UInt4 // Field 48; bytes
  perasMinCandidateBlockAge?: UInt4 // Field 49; slots
  perasHealingFactor?:        PositiveInterval // Field 50
  perasCertBoost?:            UInt2 // Field 51
  perasTargetCommitteeSize?:  UInt2 // Field 52
  perasBootstrapRound?:       UInt4 | null // Field 53; null clears the round
  perasQuorumThresholdSafetyMargin?: UnitInterval // Field 54
  refInputsCostPerMultiAssetByte?: Coin // Field 55; lovelace per multi-asset byte (w49)
  refInputsCostPerDatumByte?: Coin // Field 56; lovelace per datum byte
}

export type ProposedProtocolParameterUpdates = CborMap<GenesisHash, ProtocolParamUpdate>

// transaction_body: field 6: update, removed in Conway
export interface Update extends BufferState {
  proposedProtocolParameterUpdates: ProposedProtocolParameterUpdates
  epoch:                      EpochNo
}

export const createUpdate     = (
  proposedProtocolParameterUpdates: ProposedProtocolParameterUpdates,
  epoch:                      EpochNo
): Update => {

  return {
    proposedProtocolParameterUpdates,
    epoch
  }
}

// ###############
// # WITHDRAWALS #
// ###############

export interface Withdrawal extends BufferState {
  rewardAccount:              RewardAccount
  coin:                       Coin
}

export type Withdrawals       = CborArray<Withdrawal>

export const createWithdrawal = (
  rewardAccount:              RewardAccount,
  coin:                       Coin
): Withdrawal => {

  return <Withdrawal>{
    rewardAccount,
    coin
  }
}

// ######################
// # GOVERNANCE ACTIONS #
// ######################

// gov_action_id              = [transaction_id, gov_action_index]
export interface GovActionId extends TupleEncodingInfo {
  transactionId:              TransactionHash
  govActionIndex:             GovActionIndex
}

// constitution               = [anchor, script_hash/ nil]
export interface Constitution extends TupleEncodingInfo {
  anchor:                     Anchor
  scriptHash:                 ScriptHash | null
}

export const createGovActionId = (
  transactionId:              TransactionHash,
  govActionIndex:             GovActionIndex
): GovActionId => {

  return {
    transactionId,
    govActionIndex
  }
}

export const createConstitution = (
  anchor:                     Anchor,
  scriptHash:                 ScriptHash | null
): Constitution => {

  return { anchor, scriptHash }
}

// parameter_change_action     = (0, gov_action_id / nil, protocol_param_update, guardrails_script_hash / nil)
// hard_fork_initiation_action = (1, gov_action_id / nil, protocol_version)
// treasury_withdrawals_action = (2, {+ reward_account => coin}, guardrails_script_hash / nil)
// no_confidence               = (3, gov_action_id / nil)
// update_committee            = (4, gov_action_id / nil, set<committee_cold_credential>, {+ committee_cold_credential => epoch_no}, unit_interval)
// new_constitution            = (5, gov_action_id / nil, constitution)
// info_action                 = (6)
export interface ParameterChangeAction extends TupleEncodingInfo {
  type:                       typeof GOV_ACTION_TYPE.PARAMETER_CHANGE
  govActionId:                GovActionId | null
  protocolParamUpdate:        ProtocolParamUpdate
  guardrailsScriptHash:       ScriptHash | null
}
export interface HardForkInitiationAction extends TupleEncodingInfo {
  type:                       typeof GOV_ACTION_TYPE.HARD_FORK_INITIATION
  govActionId:                GovActionId | null
  protocolVersion:            ProtocolVersion
}
export interface TreasuryWithdrawalsAction extends TupleEncodingInfo {
  type:                       typeof GOV_ACTION_TYPE.TREASURY_WITHDRAWALS
  withdrawals:                Withdrawals
  guardrailsScriptHash:       ScriptHash | null
}
export interface NoConfidenceAction extends TupleEncodingInfo {
  type:                       typeof GOV_ACTION_TYPE.NO_CONFIDENCE
  govActionId:                GovActionId | null
}
export interface UpdateCommitteeAction extends TupleEncodingInfo {
  type:                       typeof GOV_ACTION_TYPE.UPDATE_COMMITTEE
  govActionId:                GovActionId | null
  membersToRemove:            Credential[]
  membersToAdd:               CommitteeTermCredentials
  quorumThreshold:            UnitInterval
}
export interface NewConstitutionAction extends TupleEncodingInfo {
  type:                       typeof GOV_ACTION_TYPE.NEW_CONSTITUTION
  govActionId:                GovActionId | null
  constitution:               Constitution
}
export interface InfoAction extends TupleEncodingInfo {
  type:                       typeof GOV_ACTION_TYPE.INFO_ACTION
}

export type GovAction         =
  | ParameterChangeAction
  | HardForkInitiationAction
  | TreasuryWithdrawalsAction
  | NoConfidenceAction
  | UpdateCommitteeAction
  | NewConstitutionAction
  | InfoAction

export const createParameterChangeAction = (
  protocolParamUpdate:        ProtocolParamUpdate,
  govActionId:                GovActionId | null,
  guardrailsScriptHash:       ScriptHash | null
): ParameterChangeAction => {

  return <ParameterChangeAction>{
    type:                     GOV_ACTION_TYPE.PARAMETER_CHANGE as typeof GOV_ACTION_TYPE.PARAMETER_CHANGE,
    protocolParamUpdate,
    govActionId,
    guardrailsScriptHash
  }
}

export const createHardForkInitiationAction = (
  protocolVersion:            ProtocolVersion,
  govActionId:                GovActionId | null
): HardForkInitiationAction => {

  return <HardForkInitiationAction>{
    type:                     GOV_ACTION_TYPE.HARD_FORK_INITIATION as typeof GOV_ACTION_TYPE.HARD_FORK_INITIATION,
    govActionId,
    protocolVersion
  }
}

export const createTreasuryWithdrawalsAction = (
  withdrawals:                Withdrawals,
  guardrailsScriptHash:       ScriptHash | null
): TreasuryWithdrawalsAction => {

  return <TreasuryWithdrawalsAction>{
    type:                     GOV_ACTION_TYPE.TREASURY_WITHDRAWALS,
    withdrawals,
    guardrailsScriptHash
  }
}

export const createNoConfidenceAction = (
  govActionId:                GovActionId | null
): NoConfidenceAction => {

  return <NoConfidenceAction>{
    type:                     GOV_ACTION_TYPE.NO_CONFIDENCE as typeof GOV_ACTION_TYPE.NO_CONFIDENCE,
    govActionId
  }
}

export const createUpdateCommitteeAction = (
  membersToRemove:            Credential[],
  membersToAdd:               CommitteeTermCredentials,
  quorumThreshold:            UnitInterval,
  govActionId:                GovActionId | null
): UpdateCommitteeAction => {

  return <UpdateCommitteeAction>{
    type:                     GOV_ACTION_TYPE.UPDATE_COMMITTEE as typeof GOV_ACTION_TYPE.UPDATE_COMMITTEE,
    membersToRemove,
    membersToAdd,
    quorumThreshold,
    govActionId
  }
}

export const createNewConstitutionAction = (
  constitution:               Constitution,
  govActionId:                GovActionId | null
): NewConstitutionAction => {

  return <NewConstitutionAction>{
    type:                     GOV_ACTION_TYPE.NEW_CONSTITUTION as typeof GOV_ACTION_TYPE.NEW_CONSTITUTION,
    constitution,
    govActionId
  }
}

export const createInfoAction = (): InfoAction => {

  return <InfoAction>{
    type:                     GOV_ACTION_TYPE.INFO_ACTION as typeof GOV_ACTION_TYPE.INFO_ACTION
  }
}

// ##########
// # VOTING #
// ##########

// voter =
//   [  0, addr_keyhash (cc hot)
//   // 1, script_hash  (cc hot)
//   // 2, addr_keyhash (drep)
//   // 3, script_hash  (drep)
//   // 4, pool_keyhash (staking pool)
//   ]
// voting_procedure           = [vote, anchor/ nil]
// voting_procedures          = {+ voter => {+ gov_action_id => voting_procedure}}
// proposal_procedure         = [deposit, reward_account, gov_action, anchor]
// proposal_procedures        = nonempty_oset<proposal_procedure>
export interface Voter extends TupleEncodingInfo {
  type:                       VoterType
  credential:                 AddrKeyHash | ScriptHash
}
export interface VotingProcedure extends TupleEncodingInfo {
  govActionIdEncoding?:       GovActionIdEncoding
  vote:                       VoteType
  anchor:                     Anchor | null
}
export interface ProposalProcedure extends TupleEncodingInfo {
  deposit:                    Coin
  rewardAccount:              RewardAccount
  govAction:                  GovAction
  anchor:                     Anchor
}

export type VotingProcedures   = CborMap<Voter, CborMap<GovActionIdHash, VotingProcedure>>
export type ProposalProcedures = CborArray<ProposalProcedure>

export const createVoter      = (
  type:                       VoterType,
  credential:                 AddrKeyHash | ScriptHash
): Voter => {

  return {
    type,
    credential
  }
}

export const createVotingProcedure = (
  vote:                       VoteType,
  anchor?:                    Anchor | null
): VotingProcedure => {

  return <VotingProcedure>{ vote, anchor: anchor ?? null }
}

export const createProposalProcedure = (
  deposit:                    Coin,
  rewardAccount:              RewardAccount,
  govAction:                  GovAction,
  anchor:                     Anchor
): ProposalProcedure => {

  return {
    deposit,
    rewardAccount,
    govAction,
    anchor
  }
}

// #############
// # ADDRESSES #
// #############

export interface IAddress extends BufferState {
  byteAdditionalInfo?:        CborAdditionalInfo
  kind:                       AddressKind
  addressType:                AddressType
  networkId:                  NetworkId
}

// Base address (payment + stake credentials)
// Format: [header][payment_credential][stake_credential] (57 bytes)
export interface BaseAddress extends IAddress, BufferState {
  kind:                       typeof ADDRESS_KIND.BASE
  addressType:                AddressType
  networkId:                  NetworkId
  paymentCred:                Credential
  stakeCred:                  Credential
  additionalBytes?:           AdditionalBytes
}

// Enterprise address (payment only, no staking)
// Format: [header][payment_credential] (29 bytes)
export interface EnterpriseAddress extends IAddress, BufferState {
  kind:                       typeof ADDRESS_KIND.ENTERPRISE
  addressType:                AddressType
  networkId:                  NetworkId
  paymentCred:                Credential
  additionalBytes?:           AdditionalBytes
}

// Reward address (stake credential only)
// Format: [header][stake_credential] (29 bytes)
export interface RewardAddress extends IAddress, BufferState {
  kind:                       typeof ADDRESS_KIND.REWARD
  addressType:                AddressType
  networkId:                  NetworkId
  stakeCred:                  Credential
  additionalBytes?:           AdditionalBytes
}

// Pointer address (payment + stake pointer)
// Format: [header][payment_credential][slot][tx_index][cert_index]
export interface PointerAddress extends IAddress, BufferState {
  kind:                       typeof ADDRESS_KIND.POINTER
  addressType:                AddressType
  networkId:                  NetworkId
  paymentCred:                Credential
  stakePointer: {
    slot:                     SlotNo
    txIndex:                  UInt8
    certIndex:                UInt8
    // Raw bytes for preserving original variable-length integer encoding
    slotRaw?:                 Hex
    txIndexRaw?:              Hex
    certIndexRaw?:            Hex
  }
}

// Byron address (legacy format)
export interface ByronAddress extends IAddress, BufferState {
  kind:                       typeof ADDRESS_KIND.BYRON
  addressType:                AddressType
  networkId:                  NetworkId
  hex:                        Hex
}

export type Address           =
  | BaseAddress
  | EnterpriseAddress
  | RewardAddress
  | PointerAddress
  | ByronAddress

export const createBaseAddress = (
  addressType:                AddressType,
  networkId:                  NetworkId,
  paymentCred:                Credential,
  stakeCred:                  Credential,
  additionalBytes?:           Hex
): BaseAddress => {

  const address               = <BaseAddress>{
    kind:                     ADDRESS_KIND.BASE as typeof ADDRESS_KIND.BASE,
    addressType,
    networkId,
    paymentCred,
    stakeCred
  }

  if (additionalBytes !== undefined) { address.additionalBytes = additionalBytes }

  return address
}

export const createEnterpriseAddress = (
  addressType:                AddressType,
  networkId:                  NetworkId,
  paymentCred:                Credential,
  additionalBytes?:           Hex
): EnterpriseAddress => {

  const address               = <EnterpriseAddress>{
    kind:                     ADDRESS_KIND.ENTERPRISE as typeof ADDRESS_KIND.ENTERPRISE,
    addressType,
    networkId,
    paymentCred
  }

  if (additionalBytes !== undefined) { address.additionalBytes = additionalBytes }

  return address
}

export const createRewardAddress = (
  addressType:                AddressType,
  networkId:                  NetworkId,
  stakeCred:                  Credential,
  additionalBytes?:           Hex
): RewardAddress => {

  const address               = <RewardAddress>{
    kind:                     ADDRESS_KIND.REWARD as typeof ADDRESS_KIND.REWARD,
    addressType,
    networkId,
    stakeCred
  }

  if (additionalBytes !== undefined) { address.additionalBytes = additionalBytes }

  return address
}

export const createPointerAddress = (
  addressType:                AddressType,
  networkId:                  NetworkId,
  paymentCred:                Credential,
  slot:                       SlotNo,
  txIndex:                    UInt8,
  certIndex:                  UInt8,
  slotRaw?:                   Hex,
  txIndexRaw?:                Hex,
  certIndexRaw?:              Hex
): PointerAddress => {

  const address               = <PointerAddress>{
    kind:                     ADDRESS_KIND.POINTER as typeof ADDRESS_KIND.POINTER,
    addressType,
    networkId,
    paymentCred,
    stakePointer: {
      slot,
      txIndex,
      certIndex
    }
  }

  if (slotRaw      !== undefined) { address.stakePointer.slotRaw      = slotRaw      }
  if (txIndexRaw   !== undefined) { address.stakePointer.txIndexRaw   = txIndexRaw   }
  if (certIndexRaw !== undefined) { address.stakePointer.certIndexRaw = certIndexRaw }

  return address
}

export const createByronAddress = (
  addressType:                AddressType,
  networkId:                  NetworkId,
  hex:                        Hex
): ByronAddress => {

  return {
    kind:                     ADDRESS_KIND.BYRON as typeof ADDRESS_KIND.BYRON,
    addressType,
    networkId,
    hex
  }
}

// #####################
// # Transaction Input #
// #####################

// transaction_input = [transaction_id : transaction_id, index : uint .size 2]
export interface TransactionInput extends EncodingInfo {
  transactionIdAdditionalInfo?: CborAdditionalInfo
  transactionId:              TransactionHash
  index:                      TransactionIndex
}

export type TransactionInputs    = CborArray<TransactionInput> | Array<TransactionInput>

export const createTransactionInput = (
  transactionId:              TransactionHash,
  index:                      TransactionIndex
): TransactionInput => {

  return {
    transactionId,
    index
  }
}

// #######################
// # TRANSACTION OUTPUTS #
// #######################

// value                      = coin / [coin, multiasset<positive_coin>]
export interface Value extends TupleEncodingInfo {
  coin:                       Coin
  multiasset?:                MultiAsset  // multiasset<a> = {* policy_id => {+ asset_name => a}}
}

export const createValue      = (coin: Coin, multiasset?: MultiAsset): Value => {

  const value: Value          = { coin }

  if (multiasset !== undefined) { value.multiasset = multiasset }

  return value
}

export interface DatumHash extends TupleEncodingInfo {
  hashAdditionalInfo?:        CborAdditionalInfo
  type:                       typeof DATUM.HASH,
  hash:                       Hash32
}
export interface InlineDatum extends SizeInfo, TupleEncodingInfo {
  tagAdditionalInfo?:         CborAdditionalInfo
  type:                       typeof DATUM.INLINE,
  data:                       PlutusDataCbor
}

// data                       = #6.24(bytes .cbor plutus_data)
// datum_option               = [0, hash32 // 1, data]
export type Datum             =
  | DatumHash
  | InlineDatum

export const isDatumHash      = (datum: Datum): datum is DatumHash => {

  return datum && datum.type.eq(DATUM.HASH) && 'hash' in datum
}
export const isInlineDatum    = (datum: Datum): datum is InlineDatum => {

  return datum && datum.type.eq(DATUM.INLINE) && 'data' in datum
}
export const createDatumHash  = (hash: Hash32): DatumHash =>{

  return {
    type:                     DATUM.HASH as typeof DATUM.HASH,
    hash
  }
}
// TODO: Why CborAdditionalInfo here? Shouldn't this be part of data (CborHexString)
// data = #6.24(bytes .cbor plutus_data)
export const createInlineDatum = (data: PlutusDataCbor, additionalInfo?: CborAdditionalInfo | undefined): InlineDatum =>{

  const datum                 = <InlineDatum>{
    type:                     DATUM.INLINE as typeof DATUM.INLINE,
    data
  }

  if (additionalInfo !== undefined) { datum.additionalInfo = additionalInfo }

  return datum
}

// TODO: Why CborAdditionalInfo here? Shouldn't this be part of cbor (CborHexString)
// script_ref                 = #6.24(bytes .cbor script)
export interface ScriptRef extends SizeInfo, BufferState {
  tagAdditionalInfo?:         CborAdditionalInfo
  cbor:                       ScriptCbor
}

export const createScriptRef  = (cbor: ScriptCbor, additionalInfo?: CborAdditionalInfo | undefined): ScriptRef => {

  const scriptRef: ScriptRef = { cbor }

  if (additionalInfo !== undefined) { scriptRef.additionalInfo = additionalInfo }

  return scriptRef
}

export type AssetMap          = CborMap<AssetName, Quantity>
export type MultiAsset        = CborMap<PolicyId, AssetMap>

// alonzo_transaction_output  = [address, amount: value, ? hash32]
// babbage_transaction_output = {0: address, 1: value, ? 2: datum_option, ? 3: script_ref}
export interface TransactionOutput extends EncodingInfo {
  address:                    Address
  amount:                     Value
  datum?:                     Datum
  scriptRef?:                 ScriptRef
}

export type TransactionOutputs = CborArray<TransactionOutput> | Array<TransactionOutput>

export const createTransactionOutput = (
  address:                    Address,
  amount:                     Value,
  datum?:                     Datum,
  scriptRef?:                 ScriptRef,
  encodingInfo?:              EncodingInfo
): TransactionOutput => {

  const output: TransactionOutput = {
    address,
    amount
  }

  if (datum     !== undefined) { output.datum     = datum }
  if (scriptRef !== undefined) { output.scriptRef = scriptRef   }

  // TODO: Use update function instead?
  if (encodingInfo) {

    if (encodingInfo.isMap    !== undefined) { output.isMap    = encodingInfo.isMap }
    if (encodingInfo.encoding !== undefined) { output.encoding = encodingInfo.encoding }
  }

  return output
}

// ##################
// # NATIVE SCRIPTS #
// ##################

export type NativeScriptType  = typeof NATIVE_SCRIPT_TYPE[ keyof typeof NATIVE_SCRIPT_TYPE ]

export interface ScriptPubkey extends EncodingInfo {
  type:                       typeof NATIVE_SCRIPT_TYPE.SCRIPT_PUBKEY
  keyHash:                    AddrKeyHash
}

export interface ScriptAll extends EncodingInfo {
  type:                       typeof NATIVE_SCRIPT_TYPE.SCRIPT_ALL
  scripts:                    NativeScript[]
}

export interface ScriptAny extends EncodingInfo {
  type:                       typeof NATIVE_SCRIPT_TYPE.SCRIPT_ANY
  scripts:                    NativeScript[]
}

export interface ScriptNOfK extends EncodingInfo {
  type:                       typeof NATIVE_SCRIPT_TYPE.SCRIPT_N_OF_K
  n:                          Int64
  scripts:                    NativeScript[]
}

export interface InvalidBefore extends EncodingInfo {
  type:                       typeof NATIVE_SCRIPT_TYPE.INVALID_BEFORE
  slot:                       SlotNo
}

export interface InvalidHereafter extends EncodingInfo {
  type:                       typeof NATIVE_SCRIPT_TYPE.INVALID_HEREAFTER
  slot:                       SlotNo
}

export interface ScriptRequireGuard extends EncodingInfo {
  type:                       typeof NATIVE_SCRIPT_TYPE.SCRIPT_REQUIRE_GUARD
  credential:                 Credential
}

export type NativeScript      =
  | ScriptPubkey
  | ScriptAll
  | ScriptAny
  | ScriptNOfK
  | InvalidBefore
  | InvalidHereafter
  | ScriptRequireGuard

export const createScriptPubkey       = (             keyHash: AddrKeyHash   ): ScriptPubkey => {

  return {
    type:                     NATIVE_SCRIPT_TYPE.SCRIPT_PUBKEY as typeof NATIVE_SCRIPT_TYPE.SCRIPT_PUBKEY,
    keyHash
  }
}
export const createScriptAll          = (             scripts: NativeScript[]): ScriptAll => {

  return {
    type:                     NATIVE_SCRIPT_TYPE.SCRIPT_ALL as typeof NATIVE_SCRIPT_TYPE.SCRIPT_ALL,
    scripts
  }
}
export const createScriptAny          = (             scripts: NativeScript[]): ScriptAny => {

  return {
    type:                     NATIVE_SCRIPT_TYPE.SCRIPT_ANY as typeof NATIVE_SCRIPT_TYPE.SCRIPT_ANY,
    scripts
  }
}
export const createScriptNOfK         = (   n: Int64, scripts: NativeScript[]): ScriptNOfK => {

  return {
    type:                     NATIVE_SCRIPT_TYPE.SCRIPT_N_OF_K as typeof NATIVE_SCRIPT_TYPE.SCRIPT_N_OF_K,
    n,
    scripts
  }
}
export const createInvalidBefore      = (slot: SlotNo                        ): InvalidBefore => {

  return {
    type:                     NATIVE_SCRIPT_TYPE.INVALID_BEFORE as typeof NATIVE_SCRIPT_TYPE.INVALID_BEFORE,
    slot
  }
}
export const createInvalidHereafter   = (slot: SlotNo                        ): InvalidHereafter => {

  return {
    type:                     NATIVE_SCRIPT_TYPE.INVALID_HEREAFTER as typeof NATIVE_SCRIPT_TYPE.INVALID_HEREAFTER,
    slot
  }
}
export const createScriptRequireGuard = (credential: Credential              ): ScriptRequireGuard => {

  return {
    type:                     NATIVE_SCRIPT_TYPE.SCRIPT_REQUIRE_GUARD as typeof NATIVE_SCRIPT_TYPE.SCRIPT_REQUIRE_GUARD,
    credential
  }
}

// ###############
// # PLUTUS DATA #
// ###############

export interface PlutusConstr extends TupleEncodingInfo {
  type:                       typeof PLUTUS_DATA_TYPE.CONSTR
  constructor:                TagType                         // is the tag
  fields:                     Array<PlutusData>               // has the encoding (if it's actually an CborArray)
  tag:                        TagType                         // saves the tag explicitly for all plutus constructors
}

export interface PlutusMap extends BufferState {
  type:                       typeof PLUTUS_DATA_TYPE.MAP
  map:                        Array<[PlutusData, PlutusData]> // has the encoding (if it's actually an CborArray)
}

export interface PlutusList extends BufferState {
  type:                       typeof PLUTUS_DATA_TYPE.LIST
  list:                       Array<PlutusData>               // has the encoding (if it's actually an CborArray)
}

export interface PlutusInteger extends BufferState {
  type:                       typeof PLUTUS_DATA_TYPE.INTEGER
  value:                      Int64
}

// / #6.2(bounded_bytes)
// / #6.3(bounded_bytes)
export interface PlutusBytes {
  type:                       typeof PLUTUS_DATA_TYPE.BYTES
  bytes:                      Hex
  tag?:                       TagType
  chunkSizes?:                number[]
  chunkAdditionalInfo?:       (CborAdditionalInfo | undefined)[]
}

// plutus_data = constr<plutus_data> / {* plutus_data => plutus_data} / [* plutus_data] / big_int / bounded_bytes
export type PlutusData         =
  | PlutusConstr
  | PlutusMap
  | PlutusList
  | PlutusInteger
  | PlutusBytes

export const createPlutusConstr = (
  constructor:                TagType,
  fields:                     Array<PlutusData>,
  tag:                        TagType
): PlutusConstr => {

  return <PlutusConstr>{
    type:                     PLUTUS_DATA_TYPE.CONSTR as typeof PLUTUS_DATA_TYPE.CONSTR,
    constructor,
    fields,
    tag
  }
}

export const createPlutusMap  = (
  map:                        Array<[PlutusData, PlutusData]>
): PlutusMap => {

  return <PlutusMap>{
    type:                     PLUTUS_DATA_TYPE.MAP as typeof PLUTUS_DATA_TYPE.MAP,
    map
  }
}

export const createPlutusList = (
  list:                       PlutusData[]
): PlutusList => {

  return <PlutusList>{
    type:                     PLUTUS_DATA_TYPE.LIST as typeof PLUTUS_DATA_TYPE.LIST,
    list
  }
}

export const createPlutusInteger = (
  value:                      Int64
): PlutusInteger => {

  return <PlutusInteger>{
    type:                     PLUTUS_DATA_TYPE.INTEGER as typeof PLUTUS_DATA_TYPE.INTEGER,
    value
  }
}

export const createPlutusBytes = (
  bytes:                      Hex,
  chunkSizes?:                number[],
  tag?:                       TagType
): PlutusBytes => {

  const plutusBytes: PlutusBytes = {
    type:                     PLUTUS_DATA_TYPE.BYTES as typeof PLUTUS_DATA_TYPE.BYTES,
    bytes
  }

  if (tag        !== undefined) { plutusBytes.tag        = tag }
  if (chunkSizes !== undefined) { plutusBytes.chunkSizes = chunkSizes }

  return plutusBytes
}

// ######################
// # Decoded Script Ref #
// ######################

export type ScriptType        = typeof SCRIPT_TYPE[keyof typeof SCRIPT_TYPE]

export interface IScript extends BufferState {
  type:                       ScriptType
  hash:                       ScriptHash
}

export interface ScriptNative extends IScript {
  type:                       typeof SCRIPT_TYPE.NATIVE_SCRIPT
  script:                     NativeScript
  hash:                       ScriptDataHash
}

export interface ScriptPlutusV1 extends IScript {
  type:                       typeof SCRIPT_TYPE.PLUTUS_V1_SCRIPT
  script:                     PlutusV1Script
  data:                       PlutusData
  hash:                       ScriptDataHash
}

export interface ScriptPlutusV2 extends IScript {
  type:                       typeof SCRIPT_TYPE.PLUTUS_V2_SCRIPT
  script:                     PlutusV2Script
  data:                       PlutusData
  hash:                       ScriptDataHash
}

export interface ScriptPlutusV3 extends IScript {
  type:                       typeof SCRIPT_TYPE.PLUTUS_V3_SCRIPT
  script:                     PlutusV3Script
  data:                       PlutusData
  hash:                       ScriptDataHash
}

export interface ScriptPlutusV4 extends IScript {
  type:                       typeof SCRIPT_TYPE.PLUTUS_V4_SCRIPT
  script:                     PlutusV4Script
  data:                       PlutusData
  hash:                       ScriptDataHash
}

export type Script            =
  | ScriptNative
  | ScriptPlutusV1
  | ScriptPlutusV2
  | ScriptPlutusV3
  | ScriptPlutusV4

/** Serialized payload only; no script hash computation or UPLC inspection. */
export interface SerializedScript extends TupleEncodingInfo {
  type:                       ScriptType
  script:                     NativeScript | Hex
}

// ####################
// # Transaction Body #
// ####################

export interface TransactionBody extends EncodingInfo {
  networkIdAdditionalInfo?:   CborAdditionalInfo

  // ========================================
  // Required fields (all eras)
  // ========================================

  inputs:                     TransactionInput[]  // Field 0: set<transaction_input> - Inputs to spend
  outputs:                    TransactionOutput[] // Field 1: [* transaction_output] - Outputs to create
  fee:                        Coin                // Field 2: coin - Fee in lovelace

  // ========================================
  // Shelley+ optional fields
  // ========================================

  ttl?:                       SlotNo              // Field 3: slot_no - Time to live (TTL)
  certificates?:              Certificate[]       // Field 4: nonempty_oset<certificate>
  withdrawals?:               Withdrawals         // Field 5: withdrawals - {+ reward_account => coin}
  update?:                    Update              // Field 6: update - Protocol parameter update
  auxiliaryDataHash?:         AuxiliaryDataHash   // Field 7: auxiliary_data_hash

  // ========================================
  // Allegra+ optional fields
  // ========================================

  validityIntervalStart?:     SlotNo              // Field 8: slot_no - Validity interval start

  // ========================================
  // Mary+ optional fields
  // ========================================

  mint?:                      MultiAsset          // Field 9: mint - {+ policy_id => {+ asset_name => nonZeroInt64}}

  // ========================================
  // Alonzo+ optional fields
  // ========================================

  scriptDataHash?:            ScriptDataHash      // Field 11: script_data_hash
  collateralInputs?:          TransactionInput[]  // Field 13: nonempty_set<transaction_input> - Collateral inputs
  guards?:                    Credential[]        // Field 14: conway:  required_signers = nonempty_set<addr_keyhash>
                                                  // Field 14: dijksta: guards           = nonempty_set<addr_keyhash> / nonempty_oset<credential>

  // ========================================
  // Babbage+ optional fields
  // ========================================

  networkId?:                 NetworkId           // Field 15: network_id
  collateralReturn?:          TransactionOutput   // Field 16: transaction_output - Collateral return
  totalCollateral?:           Coin                // Field 17: coin - Total collateral
  referenceInputs?:           TransactionInput[]  // Field 18: nonempty_set<transaction_input> - Reference inputs

  // ========================================
  // Conway+ optional fields
  // ========================================

  votingProcedures?:          VotingProcedures    // Field 19: voting_procedures
  proposalProcedures?:        ProposalProcedures  // Field 20: proposal_procedures
  currentTreasuryValue?:      Coin                // Field 21: coin - Current treasury value, used by smart contracts.
  treasuryDonation?:          Coin                // Field 22: positive_coin - Treasury donation

  // ========================================
  // Dijkstra+ optional fields
  // ========================================

  subTransactions?:           SubTransaction[]    // Field 23: nonempty_oset<sub_transaction>
  requiredTopLevelGuards?:    RequiredTopLevelGuards // Field 24: required_top_level_guards
  directDeposits?:            DirectDeposits      // Field 25: direct_deposits
  accountBalanceIntervals?:   AccountBalanceIntervals // Field 26: account_balance_intervals
  startingAccountBalanceIntervals?: AccountBalanceIntervals // Field 27: starting_account_balance_intervals
}
export interface SubTransactionBody extends EncodingInfo {
  networkIdAdditionalInfo?:   CborAdditionalInfo

  // ========================================
  // Required fields (all eras)
  // ========================================

  inputs:                     TransactionInput[]  // Field 0: set<transaction_input> - Inputs to spend
  outputs:                    TransactionOutput[] // Field 1: [* transaction_output] - Outputs to create
  // fee:                        Coin                // Field 2: coin - Fee in lovelace

  // ========================================
  // Shelley+ optional fields
  // ========================================

  ttl?:                       SlotNo              // Field 3: slot_no - Time to live (TTL)
  certificates?:              Certificate[]       // Field 4: nonempty_oset<certificate>
  withdrawals?:               Withdrawals         // Field 5: withdrawals - {+ reward_account => coin}
  // update?:                 Update              // Field 6: update - Protocol parameter update
  auxiliaryDataHash?:         AuxiliaryDataHash   // Field 7: auxiliary_data_hash

  // ========================================
  // Allegra+ optional fields
  // ========================================

  validityIntervalStart?:     SlotNo              // Field 8: slot_no - Validity interval start

  // ========================================
  // Mary+ optional fields
  // ========================================

  mint?:                      MultiAsset          // Field 9: mint - {+ policy_id => {+ asset_name => nonZeroInt64}}

  // ========================================
  // Alonzo+ optional fields
  // ========================================

  scriptDataHash?:            ScriptDataHash      // Field 11: script_data_hash
  // collateralInputs?:       TransactionInput[]  // Field 13: nonempty_set<transaction_input> - Collateral inputs
  guards?:                    Credential[]        // Field 14: conway:  required_signers = nonempty_set<addr_keyhash>
                                                  // Field 14: dijksta: guards           = nonempty_set<addr_keyhash> / nonempty_oset<credential>

  // ========================================
  // Babbage+ optional fields
  // ========================================

  networkId?:                 NetworkId           // Field 15: network_id
  // collateralReturn?:       TransactionOutput   // Field 16: transaction_output - Collateral return
  // totalCollateral?:        Coin                // Field 17: coin - Total collateral
  referenceInputs?:           TransactionInput[]  // Field 18: nonempty_set<transaction_input> - Reference inputs

  // ========================================
  // Conway+ optional fields
  // ========================================

  votingProcedures?:          VotingProcedures    // Field 19: voting_procedures
  proposalProcedures?:        ProposalProcedures  // Field 20: proposal_procedures
  currentTreasuryValue?:      Coin                // Field 21: coin - Current treasury value, used by smart contracts.
  treasuryDonation?:          Coin                // Field 22: positive_coin - Treasury donation
  // subTransactions?:        Transaction[]       // Field 23: nonempty_oset<sub_transaction>
  requiredTopLevelGuards?:    RequiredTopLevelGuards // Field 24: required_top_level_guards
  directDeposits?:            DirectDeposits      // Field 25: direct_deposits
  accountBalanceIntervals?:   AccountBalanceIntervals // Field 26: account_balance_intervals
}

export const createTransactionBody = (
  inputs:                     TransactionInput[],
  outputs:                    TransactionOutput[],
  fee:                        Coin
): TransactionBody => {

  return {
    inputs,
    outputs,
    fee
  }
}

export const createSubTransactionBody = (
  inputs:                     TransactionInput[],
  outputs:                    TransactionOutput[]
): SubTransactionBody => {

  return {
    inputs,
    outputs
  }
}

export const setTransactionBodyTTL                   = (body: TransactionBody | SubTransactionBody,                  ttl?: SlotNo)             => {

  if (ttl === undefined) {

    delete body.ttl

  } else {

    body.ttl                  = ttl
  }
}
export const setTransactionBodyCertificates          = (body: TransactionBody | SubTransactionBody,         certificates?: Certificate[])      => {

  if (certificates === undefined) {

    delete body.certificates

  } else {

    body.certificates         = certificates
  }
}
export const setTransactionBodyWithdrawals           = (body: TransactionBody | SubTransactionBody,          withdrawals?: Withdrawals)        => {

  if (withdrawals === undefined) {

    delete body.withdrawals

  } else {

    body.withdrawals          = withdrawals
  }
}
export const setTransactionBodyDirectDeposits       = (body: TransactionBody | SubTransactionBody,       directDeposits?: DirectDeposits)      => {

  if (directDeposits === undefined) {

    delete body.directDeposits

  } else {

    body.directDeposits       = directDeposits
  }
}
export const setTransactionBodyUpdate                = (body: TransactionBody,                                    update?: Update)             => {

  if (update === undefined) {

    delete body.update

  } else {

    body.update               = update
  }
}
export const setTransactionBodyAuxiliaryDataHash     = (body: TransactionBody | SubTransactionBody,    auxiliaryDataHash?: AuxiliaryDataHash)  => {

  if (auxiliaryDataHash === undefined) {

    delete body.auxiliaryDataHash

  } else {

    body.auxiliaryDataHash    = auxiliaryDataHash
  }
}
export const setTransactionBodyValidityIntervalStart = (body: TransactionBody | SubTransactionBody, validityIntervalStart: SlotNo)             => {

  if (validityIntervalStart === undefined) {

    delete body.validityIntervalStart

  } else {

    body.validityIntervalStart = validityIntervalStart
  }
}
export const setTransactionBodyMint                  = (body: TransactionBody | SubTransactionBody,                 mint?: MultiAsset)         => {

  if (mint === undefined) {

    delete body.mint

  } else {

    body.mint                 = mint
  }
}
export const setTransactionBodyScriptDataHash        = (body: TransactionBody | SubTransactionBody,       scriptDataHash?: ScriptDataHash)     => {

  if (scriptDataHash === undefined) {

    delete body.scriptDataHash

  } else {

    body.scriptDataHash       = scriptDataHash
  }
}
export const setTransactionBodyCollateral            = (body: TransactionBody,                                collateral?: TransactionInput[]) => {

  if (collateral === undefined) {

    delete body.collateralInputs

  } else {

    body.collateralInputs     = collateral
  }
}
export const setTransactionBodyGuards                = (body: TransactionBody | SubTransactionBody,               guards?: Credential[])       => {

  if (guards === undefined) {

    delete body.guards

  } else {

    body.guards               = guards
  }
}
export const setTransactionBodyRequiredTopLevelGuards = (
  body:                       TransactionBody | SubTransactionBody,
  requiredTopLevelGuards?:    RequiredTopLevelGuards,
) => {

  if (requiredTopLevelGuards === undefined) {

    delete body.requiredTopLevelGuards

  } else {

    body.requiredTopLevelGuards = requiredTopLevelGuards
  }
}
export const setSubTransactionBodyRequiredTopLevelGuards = setTransactionBodyRequiredTopLevelGuards

export const setTransactionBodyNetworkId             = (body: TransactionBody | SubTransactionBody,            networkId?: NetworkId)          => {

  if (networkId === undefined) {

    delete body.networkId

  } else {

    body.networkId            = networkId
  }
}
export const setTransactionBodyCollateralReturn      = (body: TransactionBody,                          collateralReturn?: TransactionOutput)  => {

  if (collateralReturn === undefined) {

    delete body.collateralReturn

  } else {

    body.collateralReturn     = collateralReturn
  }

  return body
}
export const setTransactionBodyTotalCollateral       = (body: TransactionBody,                           totalCollateral?: Coin)               => {

  if (totalCollateral === undefined) {

    delete body.totalCollateral

  } else {

    body.totalCollateral      = totalCollateral
  }
}
export const setTransactionBodyReferenceInputs       = (body: TransactionBody | SubTransactionBody,      referenceInputs?: TransactionInput[]) => {

  if (referenceInputs === undefined) {

    delete body.referenceInputs

  } else {

    body.referenceInputs      = referenceInputs
  }
}
export const setTransactionBodyVotingProcedures      = (body: TransactionBody | SubTransactionBody,     votingProcedures?: VotingProcedures)   => {

  if (votingProcedures === undefined) {

    delete body.votingProcedures

  } else {

    body.votingProcedures     = votingProcedures
  }
}
export const setTransactionBodyProposalProcedures    = (body: TransactionBody | SubTransactionBody,   proposalProcedures?: ProposalProcedures) => {

  if (proposalProcedures === undefined) {

    delete body.proposalProcedures

  } else {

    body.proposalProcedures   = proposalProcedures
  }
}
export const setTransactionBodyCurrentTreasuryValue  = (body: TransactionBody | SubTransactionBody, currentTreasuryValue?: Coin)               => {

  // Can be read by smart contracts which otherwise don't have access to treasury state.
  // If this value is set and the node has a different treasury balance, the transaction will be invalid.

  if (currentTreasuryValue === undefined) {

    delete body.currentTreasuryValue

  } else {

    body.currentTreasuryValue = currentTreasuryValue
  }

  return body
}
export const setTransactionBodyTreasuryDonation      = (body: TransactionBody | SubTransactionBody,     treasuryDonation?: Coin)               => {

  if (treasuryDonation === undefined) {

    delete body.treasuryDonation

  } else {

    body.treasuryDonation     = treasuryDonation
  }
}
export const setTransactionBodyAccountBalanceIntervals = (body: TransactionBody | SubTransactionBody, accountBalanceIntervals?: AccountBalanceIntervals) => {

  if (accountBalanceIntervals === undefined) {

    delete body.accountBalanceIntervals

  } else {

    body.accountBalanceIntervals = accountBalanceIntervals
  }
}
export const setTransactionBodyStartingAccountBalanceIntervals = (
  body:                       TransactionBody,
  startingAccountBalanceIntervals?: AccountBalanceIntervals,
) => {

  if (startingAccountBalanceIntervals === undefined) {

    delete body.startingAccountBalanceIntervals
  }

  else {

    body.startingAccountBalanceIntervals = startingAccountBalanceIntervals
  }
}
export const setTransactionBodySubTransactions       = (body: TransactionBody,                           subTransactions?: SubTransaction[])   => {

  if (subTransactions === undefined) {

    delete body.subTransactions

  } else {

    body.subTransactions      = subTransactions
  }
}

// #########################
// # TRANSACTION WITNESSES #
// #########################

// vkeywitness                = [vkey, signature]
// bootstrap_witness          = [public_key: vkey, signature: signature, chain_code: bytes .size 32, attributes: bytes]
// redeemers                  = { + [tag, index] => [data, ex_units] }
export interface VKeyWitness extends TupleEncodingInfo {
  vkey:                       VKey
  signature:                  Signature
}
export interface BootstrapWitness extends TupleEncodingInfo {
  publicKey:                  PublicKey
  signature:                  Signature
  chainCode:                  ChainCode
  attributes:                 Hex
}
export interface Redeemer extends RedeemerEncodingInfo {
  tag:                        RedeemerTag
  index:                      UInt4
  data:                       PlutusData
  exUnits:                    ExUnits
}

export const createVKeyWitness = (
  vkey:                       VKey,
  signature:                  Signature
): VKeyWitness => {

  return {
    vkey,
    signature
  }
}

export const createBootstrapWitness = (
  publicKey:                  PublicKey,
  signature:                  Signature,
  chainCode:                  ChainCode,
  attributes:                 Hex
): BootstrapWitness =>{

  return {
    publicKey,
    signature,
    chainCode,
    attributes
  }
}

export const createRedeemer   = (
  tag:                        RedeemerTag,
  index:                      UInt4,
  data:                       PlutusData,
  exUnits:                    ExUnits
): Redeemer => {

  return {
    tag,
    index,
    data,
    exUnits
  }
}

export type VKeyWitnessSet      = CborArray<VKeyWitness>
export type NativeScriptSet     = CborArray<NativeScript>
export type BootstrapWitnessSet = CborArray<BootstrapWitness>
export type PlutusV1ScriptSet   = CborArray<PlutusV1Script>
export type PlutusDataSet       = CborArray<PlutusData>
export type Redeemers           = CborArray<Redeemer> // isMap can be true for Dijkstra redeemers
export type PlutusV2ScriptSet   = CborArray<PlutusV2Script>
export type PlutusV3ScriptSet   = CborArray<PlutusV3Script>
export type PlutusV4ScriptSet   = CborArray<PlutusV4Script>

export interface TransactionWitnessSet extends EncodingInfo {

  keyOrder?:                  (number | UInt)[] | undefined
  vKeyWitness?:               VKeyWitnessSet      // Field 0: nonempty_set<vkeywitness>
  nativeScript?:              NativeScriptSet     // Field 1: nonempty_set<native_script>
  bootstrapWitness?:          BootstrapWitnessSet // Field 2: nonempty_set<bootstrap_witness>
  plutusV1Script?:            PlutusV1ScriptSet   // Field 3: nonempty_set<plutus_v1_script>
  plutusData?:                PlutusDataSet       // Field 4: nonempty_set<plutus_data>
  redeemers?:                 Redeemers           // Field 5: redeemers
  plutusV2Script?:            PlutusV2ScriptSet   // Field 6: nonempty_set<plutus_v2_script>
  plutusV3Script?:            PlutusV3ScriptSet   // Field 7: nonempty_set<plutus_v3_script>
  plutusV4Script?:            PlutusV4ScriptSet   // Field 8: nonempty_set<plutus_v4_script>
}

export const createTransactionWitnessSet = (
  keyOrder?:                  TransactionWitnessSet['keyOrder']
): TransactionWitnessSet => {

  const ws                    = <TransactionWitnessSet>{}

  if (keyOrder)               { ws.keyOrder = keyOrder }

  return ws
}

// ##################
// # AUXILIARY DATA #
// ##################

export interface MetadatumMap extends BufferState {
  type:                       typeof METADATUM_TYPE.MAP
  map:                        Array<[TransactionMetadatum, TransactionMetadatum]> // has the encoding (if it's actually an CborArray)
}
export interface MetadatumList extends BufferState {
  type:                       typeof METADATUM_TYPE.LIST
  list:                       Array<TransactionMetadatum>   // has the encoding (if it's actually an CborArray)
}
export interface MetadatumInteger extends BufferState {
  type:                       typeof METADATUM_TYPE.INTEGER
  value:                      Int64
}
export interface MetadatumBytes {
  chunkEncoding?:             CborByteString
  type:                       typeof METADATUM_TYPE.BYTES
  bytes:                      Hex
}
export interface MetadatumText extends BufferState {
  chunkEncoding?:             CborTextString
  type:                       typeof METADATUM_TYPE.TEXT
  text:                       CborString
}

// transaction_metadatum_label = uint .size 8
//
// transaction_metadatum =
//   {* transaction_metadatum => transaction_metadatum}
//   / [* transaction_metadatum]
//   / int
//   / bytes .size (0 .. 64)
//   / text .size (0 .. 64)
//
// metadata = {* transaction_metadatum_label => transaction_metadatum}
export type TransactionMetadatum =
  | MetadatumMap
  | MetadatumList
  | MetadatumInteger
  | MetadatumBytes
  | MetadatumText

export type TransactionMetadataMapKey = UInt8

// transaction_metadata_map = { * metadatum_label => transaction_metadatum }
export type TransactionMetadataMap = CborMap<TransactionMetadataMapKey, TransactionMetadatum>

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
export interface ShelleyAuxiliaryData extends BufferState {
  format:                     typeof AUXILIARY_DATA_FORMAT.SHELLEY
  metadata:                   TransactionMetadataMap
}
export interface ShelleyMaAuxiliaryData extends EncodingInfo {
  format:                     typeof AUXILIARY_DATA_FORMAT.ALLEGRA
  metadata:                   TransactionMetadataMap
  nativeScripts:              NativeScript[]
}
export interface AlonzoAuxiliaryData extends EncodingInfo {
  tagAdditionalInfo?:         CborAdditionalInfo
  format:                     typeof AUXILIARY_DATA_FORMAT.ALONZO
  metadata?:                  TransactionMetadataMap
  nativeScripts?:             NativeScript[]
  plutusV1Scripts?:           Hex[]
  plutusV2Scripts?:           Hex[]
  plutusV3Scripts?:           Hex[]
  plutusV4Scripts?:           Hex[]
}

export type AuxiliaryData     = ShelleyAuxiliaryData | ShelleyMaAuxiliaryData | AlonzoAuxiliaryData

export const createMetadatumMap = (
  map:                        Array<[TransactionMetadatum, TransactionMetadatum]>
): MetadatumMap => {

  return <MetadatumMap>{
    type:                     METADATUM_TYPE.MAP as typeof METADATUM_TYPE.MAP,
    map
  }
}

export const createMetadatumList = (
  list:                       Array<TransactionMetadatum>
): MetadatumList => {

  return <MetadatumList>{
    type:                     METADATUM_TYPE.LIST as typeof METADATUM_TYPE.LIST,
    list
  }
}

export const createMetadatumInteger = (
  value:                      Int64
): MetadatumInteger => {

  return {
    type:                     METADATUM_TYPE.INTEGER as typeof METADATUM_TYPE.INTEGER,
    value
  }
}

export const createMetadatumBytes = (
  bytes:                      Hex
): MetadatumBytes => {

  return {
    type:                     METADATUM_TYPE.BYTES as typeof METADATUM_TYPE.BYTES,
    bytes
  }
}

export const createMetadatumText = (
  text:                       CborString
): MetadatumText => {

  return <MetadatumText>{
    type:                     METADATUM_TYPE.TEXT as typeof METADATUM_TYPE.TEXT,
    text
  }
}

export const createShelleyAuxiliaryData = (
  metadata:                   TransactionMetadataMap
): ShelleyAuxiliaryData => {

  return <ShelleyAuxiliaryData>{
    format:                   AUXILIARY_DATA_FORMAT.SHELLEY as typeof AUXILIARY_DATA_FORMAT.SHELLEY,
    metadata
  }
}

export const createShelleyMaAuxiliaryData = (
  metadata:                   TransactionMetadataMap,
  nativeScripts:              Array<NativeScript>
): ShelleyMaAuxiliaryData => {

  return <ShelleyMaAuxiliaryData>{
    format:                   AUXILIARY_DATA_FORMAT.ALLEGRA as typeof AUXILIARY_DATA_FORMAT.ALLEGRA,
    metadata,
    nativeScripts
  }
}

export const createAlonzoAuxiliaryData = (
  metadata?:                  TransactionMetadataMap,
  nativeScripts?:             NativeScript[],
  plutusV1Scripts?:           PlutusV1Script[],
  plutusV2Scripts?:           PlutusV2Script[],
  plutusV3Scripts?:           PlutusV3Script[],
  plutusV4Scripts?:           PlutusV4Script[]
): AlonzoAuxiliaryData => {

  const aux: AlonzoAuxiliaryData = {

    format:                   AUXILIARY_DATA_FORMAT.ALONZO as typeof AUXILIARY_DATA_FORMAT.ALONZO
  }

  if (metadata        !== undefined)  { aux.metadata        = metadata }
  if (nativeScripts   !== undefined)  { aux.nativeScripts   = nativeScripts }
  if (plutusV1Scripts !== undefined)  { aux.plutusV1Scripts = plutusV1Scripts }
  if (plutusV2Scripts !== undefined)  { aux.plutusV2Scripts = plutusV2Scripts }
  if (plutusV3Scripts !== undefined)  { aux.plutusV3Scripts = plutusV3Scripts }
  if (plutusV4Scripts !== undefined)  { aux.plutusV4Scripts = plutusV4Scripts }

  return aux
}

// ###############
// # TRANSACTION #
// ###############

export interface Transaction extends BufferState {
  body:                       TransactionBody
  witnessSet:                 TransactionWitnessSet
  auxiliaryData?:             AuxiliaryData | null  // Optional auxiliary data
  isValid?:                   boolean               // Alonzo+ only
}

export interface SubTransaction extends BufferState {
  body:                       SubTransactionBody
  witnessSet:                 TransactionWitnessSet
  auxiliaryData:              AuxiliaryData | null
}

export const createTransaction = (
  body:                       TransactionBody,
  witnessSet:                 TransactionWitnessSet,
  auxiliaryData?:             AuxiliaryData | null,
  isValid?:                   boolean
): Transaction => {

  const tx: Transaction       = {
    body,
    witnessSet
  }

  if (auxiliaryData !== undefined) { tx.auxiliaryData = auxiliaryData }
  if (isValid       !== undefined) { tx.isValid       = isValid }

  return tx
}

export const createSubTransaction = (
  body:                       SubTransactionBody,
  witnessSet:                 TransactionWitnessSet,
  auxiliaryData:              AuxiliaryData | null
): SubTransaction => {

  return <SubTransaction>{
    body,
    witnessSet,
    auxiliaryData
  }
}

// #########
// # Block #
// #########

// vrf_cert = [bytes, bytes .size 80]
export interface VRFCert extends TupleEncodingInfo {

  output:                     Hex
  proof:                      Hex  // 160 hex chars (80 bytes)
}

// operational_cert = (hot_vkey, sequence_number, kes_period, sigma)
export interface OperationalCert extends TupleEncodingInfo {

  hotVKey:                    VKey
  sequenceNumber:             SequenceNumber
  kesPeriod:                  KESPeriod
  sigma:                      Signature
}

// header_body
export interface HeaderBody extends TupleEncodingInfo {
  flattened?:                 boolean
  blockNumber:                BlockNo
  slot:                       SlotNo
  prevHash?:                  Hash32
  issuerVKey:                 VKey
  vrfVKey:                    VRFVKey
  nonceVrf?:                  VRFCert
  vrfResult:                  VRFCert
  blockBodySize:              UInt4
  blockBodyHash:              Hash32
  operationalCert:            OperationalCert
  protocolVersion:            ProtocolVersion
}

// header = [header_body, body_signature]
export interface Header extends TupleEncodingInfo {
  headerBody:                 HeaderBody
  bodySignature:              KESSignature
}

// block = [header, transaction_bodies, transaction_witness_sets, auxiliary_data_set, invalid_transactions]
export interface Block extends TupleEncodingInfo {
  auxiliaryEncoding?:         EncodingInfo
  invalidTransactionsPresent?: boolean
  header:                     Header
  transactionBodies:          TransactionBody[]
  transactionWitnessSets:     TransactionWitnessSet[]
  auxiliaryDataSet:           Record<number, AuxiliaryData>
  invalidTransactions:        TransactionIndex[]
}

export const createVRFCert    = (
  output:                     Hex,
  proof:                      Hex
): VRFCert => {

  return {
    output,
    proof
  }
}

export const createOperationalCert = (
  hotVKey:                    VKey,
  sequenceNumber:             SequenceNumber,
  kesPeriod:                  KESPeriod,
  sigma:                      Signature
): OperationalCert => {

  return {
    hotVKey,
    sequenceNumber,
    kesPeriod,
    sigma
  }
}

export const createHeaderBody = (
  blockNumber:                BlockNo,
  slot:                       SlotNo,
  issuerVKey:                 VKey,
  vrfVKey:                    VRFVKey,
  vrfResult:                  VRFCert,
  blockBodySize:              UInt4,
  blockBodyHash:              Hash32,
  operationalCert:            OperationalCert,
  protocolVersion:            ProtocolVersion,
  prevHash?:                  Hash32,
  nonceVrf?:                  VRFCert
): HeaderBody => {

  const headerBody: HeaderBody = {
    blockNumber,
    slot,
    issuerVKey,
    vrfVKey,
    vrfResult,
    blockBodySize,
    blockBodyHash,
    operationalCert,
    protocolVersion
  }

  if (prevHash !== undefined) { headerBody.prevHash = prevHash }
  if (nonceVrf !== undefined) { headerBody.nonceVrf = nonceVrf }

  return headerBody
}

export const createHeader     = (
  headerBody:                 HeaderBody,
  bodySignature:              KESSignature
): Header => {

  return {
    headerBody,
    bodySignature
  }
}

export const createBlock      = (
  header:                     Header,
  transactionBodies:          TransactionBody[],
  transactionWitnessSets:     TransactionWitnessSet[],
  auxiliaryDataSet:           Record<number, AuxiliaryData>,
  invalidTransactions:        TransactionIndex[]
): Block => {

  return {
    header,
    transactionBodies,
    transactionWitnessSets,
    auxiliaryDataSet,
    invalidTransactions
  }
}

export interface ByronBlock {
  kind:                       'byron'
  tag:                        0 | 1
  txPayload:                  ByronTxAux[]
}

export interface ByronBlockIngestion {
  kind:                       'byron'
  tag:                        0 | 1
  txPayload:                  ByronTxIngestion[]
}

export interface ShelleyBlock {
  kind:                       'shelley'
  eraTag?:                    number
  block:                      Block
}

export interface ShelleyBlockIngestion {
  kind:                       'shelley'
  eraTag?:                    number
  block:                      ShelleyBlockIngestionBody
}

export interface ShelleyBlockIngestionBody {
  header:                     Header
  txs:                        ShelleyTxIngestion[]
}

export interface ShelleyTxIngestion {
  blockIndex:                 number
  txHash:                     Buffer
  txCbor:                     Buffer
}

export type DecodedBlock      =
  | ByronBlock
  | ShelleyBlock

export type IngestionBlock    =
  | ByronBlockIngestion
  | ShelleyBlockIngestion

// ######################
// # Byron Transactions #
// ######################

// byron txPayload entry = [tx, [* twit]]

export interface ByronTxInUtxo extends BufferState {
  kind:                       'utxo'
  type:                       0
  transactionId:              TransactionHash
  index:                      UInt
}
export interface ByronTxInUnknown extends BufferState {
  kind:                       'unknown'
  type:                       number
  value:                      CborValue
}

export type ByronTxIn         = ByronTxInUtxo | ByronTxInUnknown

export interface ByronBootstrapAddressPayload extends BufferState {
  addressId:                  Hash28
  attributes:                 CborMap<CborValue, CborValue>
  addressType:                UInt
}

export interface ByronBootstrapAddress extends BufferState {
  payload:                    ByronBootstrapAddressPayload
  crc:                        UInt
}

export interface ByronTxOut extends BufferState {
  address:                    ByronBootstrapAddress
  value:                      UInt
}

export interface ByronTx extends BufferState {
  inputs:                     CborArray<ByronTxIn>
  outputs:                    CborArray<ByronTxOut>
  attributes:                 CborMap<CborValue, CborValue>
}

export interface ByronScript extends BufferState {
  version:                    UInt
  script:                     Hex
}

export interface ByronTxWitnessPk extends BufferState {
  kind:                       'pk'
  type:                       0
  publicKey:                  Hex
  signature:                  Hex
}

export interface ByronTxWitnessScript extends BufferState {
  kind:                       'script'
  type:                       1
  scripts:                    [ByronScript, ByronScript]
}

export interface ByronTxWitnessRedeem extends BufferState {
  kind:                       'redeem'
  type:                       2
  publicKey:                  Hex
  signature:                  Hex
}

export interface ByronTxWitnessUnknown extends BufferState {
  kind:                       'unknown'
  type:                       number
  value:                      CborValue
}

export type ByronTxWitness    =
  | ByronTxWitnessPk
  | ByronTxWitnessScript
  | ByronTxWitnessRedeem
  | ByronTxWitnessUnknown

export interface ByronTxAux extends BufferState {
  tx:                         ByronTx
  witnesses:                  CborArray<ByronTxWitness>
}

export interface ByronTxIngestion {
  tx:                         Buffer
  txHash:                     Buffer
}

export const createByronTxInUtxo = (
  transactionId:              TransactionHash,
  index:                      UInt
): ByronTxInUtxo => {

  return {
    kind:                     'utxo',
    type:                     0,
    transactionId,
    index
  }
}

export const createByronTxInUnknown = (
  type:                       number,
  value:                      CborValue
): ByronTxInUnknown => {

  return {
    kind:                     'unknown',
    type,
    value
  }
}

export const createByronBootstrapAddressPayload = (
  addressId:                  Hash28,
  attributes:                 CborMap<CborValue, CborValue>,
  addressType:                UInt
): ByronBootstrapAddressPayload => {

  return {
    addressId,
    attributes,
    addressType
  }
}

export const createByronBootstrapAddress = (
  payload:                    ByronBootstrapAddressPayload,
  crc:                        UInt
): ByronBootstrapAddress => {

  return {
    payload,
    crc
  }
}

export const createByronTxOut = (
  address:                    ByronBootstrapAddress,
  value:                      UInt
): ByronTxOut => {

  return {
    address,
    value
  }
}

export const createByronTx = (
  inputs:                     CborArray<ByronTxIn>,
  outputs:                    CborArray<ByronTxOut>,
  attributes:                 CborMap<CborValue, CborValue>
): ByronTx => {

  return {
    inputs,
    outputs,
    attributes
  }
}

export const createByronScript = (
  version:                    UInt,
  script:                     Hex
): ByronScript => {

  return {
    version,
    script
  }
}

export const createByronTxWitnessPk = (
  publicKey:                  Hex,
  signature:                  Hex
): ByronTxWitnessPk => {

  return {
    kind:                     'pk',
    type:                     0,
    publicKey,
    signature
  }
}

export const createByronTxWitnessScript = (
  scripts:                    [ByronScript, ByronScript]
): ByronTxWitnessScript => {

  return {
    kind:                     'script',
    type:                     1,
    scripts
  }
}

export const createByronTxWitnessRedeem = (
  publicKey:                  Hex,
  signature:                  Hex
): ByronTxWitnessRedeem => {

  return {
    kind:                     'redeem',
    type:                     2,
    publicKey,
    signature
  }
}

export const createByronTxWitnessUnknown = (
  type:                       number,
  value:                      CborValue
): ByronTxWitnessUnknown => {

  return {
    kind:                     'unknown',
    type,
    value
  }
}

export const createByronTxAux = (
  tx:                         ByronTx,
  witnesses:                  CborArray<ByronTxWitness>
): ByronTxAux => {

  return {
    tx,
    witnesses
  }
}

export type ShelleyTransactionIO = {
  inputs:                     TransactionInput[]
  outputs:                    TransactionOutput[]
}

export const encodeByronBootstrapAddressBytes = (
  address:                    ByronBootstrapAddress
): Buffer => {

  const payloadBytes          = encodeCborBuffer([
    address.payload.addressId,
    address.payload.attributes,
    address.payload.addressType
  ])

  const tagged                = createCborTag(payloadBytes, CBOR_TAG.TAG_24)

  return encodeCborBuffer([
    tagged,
    address.crc
  ])
}

export const toShelleyInput   = (
  byronIn:                    ByronTxIn
): TransactionInput | undefined => {

  if (byronIn.kind !== 'utxo') { return undefined }

  return createTransactionInput(byronIn.transactionId, byronIn.index)
}

export const toShelleyOutput  = (
  byronOut:                   ByronTxOut,
  networkId:                  NetworkId
): TransactionOutput => {

  const addressBytes          = encodeByronBootstrapAddressBytes(byronOut.address)
  const addressHex            = addressBytes as Hex
  const address               = createByronAddress(ADDRESS_TYPE.BYRON, networkId, addressHex)

  return createTransactionOutput(
    address,
    createValue(byronOut.value)
  )
}

export const toShelleyTransactionIO = (
  byronTxAux:                 ByronTxAux,
  networkId:                  NetworkId
): ShelleyTransactionIO => {

  const inputs: TransactionInput[] = []
  for (const i of byronTxAux.tx.inputs) {

    const input               = toShelleyInput(i)
    if (input !== undefined)  { inputs.push(input) }
  }

  const outputs               = byronTxAux.tx.outputs.map((o: ByronTxOut) => toShelleyOutput(o, networkId))

  return {
    inputs,
    outputs
  }
}

// ########################
// # BUFFER TYPE ALIASES #
// ########################

export type AccountBalanceIntervalBuffer    = AccountBalanceInterval
export type AccountBalanceIntervalsBuffer   = AccountBalanceIntervals
export type AdditionalBytesBuffer           = AdditionalBytes
export type AddrKeyHashBuffer               = AddrKeyHash
export type AddressBuffer                   = Address
export type AlonzoAuxiliaryDataBuffer       = AlonzoAuxiliaryData
export type AnchorBuffer                    = Anchor
export type AnchorDataHashBuffer            = AnchorDataHash
export type AssetMapBuffer                  = AssetMap
export type AssetNameBuffer                 = AssetName
export type AuxiliaryDataBuffer             = AuxiliaryData
export type AuxiliaryDataHashBuffer         = AuxiliaryDataHash
export type BaseAddressBuffer               = BaseAddress
export type BlockBuffer                     = Block
export type BootstrapWitnessBuffer          = BootstrapWitness
export type BootstrapWitnessSetBuffer       = BootstrapWitnessSet
export type ByronAddressBuffer              = ByronAddress
export type ByronBlockBuffer                = ByronBlock
export type ByronBlockIngestionBuffer       = ByronBlockIngestion
export type ByronBootstrapAddressBuffer     = ByronBootstrapAddress
export type ByronBootstrapAddressPayloadBuffer = ByronBootstrapAddressPayload
export type ByronScriptBuffer               = ByronScript
export type ByronTxAuxBuffer                = ByronTxAux
export type ByronTxBuffer                   = ByronTx
export type ByronTxInBuffer                 = ByronTxIn
export type ByronTxInUnknownBuffer          = ByronTxInUnknown
export type ByronTxInUtxoBuffer             = ByronTxInUtxo
export type ByronTxIngestionBuffer          = ByronTxIngestion
export type ByronTxOutBuffer                = ByronTxOut
export type ByronTxWitnessBuffer            = ByronTxWitness
export type ByronTxWitnessPkBuffer          = ByronTxWitnessPk
export type ByronTxWitnessRedeemBuffer      = ByronTxWitnessRedeem
export type ByronTxWitnessScriptBuffer      = ByronTxWitnessScript
export type ByronTxWitnessUnknownBuffer     = ByronTxWitnessUnknown
export type CborBuffer                      = Cbor
export type CertificateBuffer               = Certificate
export type CertificatesBuffer              = Certificates
export type ChainCodeBuffer                 = ChainCode
export type CoinBuffer                      = Coin
export type CommitteeTermCredentialsBuffer  = CommitteeTermCredentials
export type ConstitutionBuffer              = Constitution
export type CostModelsBuffer                = CostModels
export type CredentialBuffer                = Credential
export type CredentialFlagsBuffer           = CredentialFlags
export type CredentialKeyHashBuffer         = CredentialKeyHash
export type CredentialScriptHashBuffer      = CredentialScriptHash
export type DRepAbstainBuffer               = DRepAbstain
export type DRepBuffer                      = DRep
export type DRepKeyHashBuffer               = DRepKeyHash
export type DRepNoConfidenceBuffer          = DRepNoConfidence
export type DRepScriptHashBuffer            = DRepScriptHash
export type DRepVotingThresholdsBuffer      = DRepVotingThresholds
export type DatumBuffer                     = Datum
export type DatumHashBuffer                 = DatumHash
export type DecodedBlockBuffer              = DecodedBlock
export type EnterpriseAddressBuffer         = EnterpriseAddress
export type ExtraEntropyBuffer              = ExtraEntropy
export type GenesisDelegateHashBuffer       = GenesisDelegateHash
export type GenesisHashBuffer               = GenesisHash
export type GenesisKeyDelegationCertificateBuffer = GenesisKeyDelegationCertificate
export type GovActionBuffer                 = GovAction
export type GovActionIdBuffer               = GovActionId
export type GovActionIdHashBuffer           = GovActionIdHash
export type GovActionIndexBuffer            = GovActionIndex
export type HardForkInitiationActionBuffer  = HardForkInitiationAction
export type Hash28Buffer                    = Hash28
export type Hash29Buffer                    = Hash29
export type Hash32Buffer                    = Hash32
export type Hash64Buffer                    = Hash64
export type HeaderBodyBuffer                = HeaderBody
export type HeaderBuffer                    = Header
export type HexBuffer                       = Hex
export type IAddressBuffer                  = IAddress
export type InfoActionBuffer                = InfoAction
export type IngestionBlockBuffer            = IngestionBlock
export type InlineDatumBuffer               = InlineDatum
export type InvalidBeforeBuffer             = InvalidBefore
export type InvalidHereafterBuffer          = InvalidHereafter
export type KESSignatureBuffer              = KESSignature
export type MetadatumBytesBuffer            = MetadatumBytes
export type MetadatumIntegerBuffer          = MetadatumInteger
export type MetadatumListBuffer             = MetadatumList
export type MetadatumMapBuffer              = MetadatumMap
export type MetadatumTextBuffer             = MetadatumText
export type MoveInstantaneousRewardBuffer   = MoveInstantaneousReward
export type MoveInstantaneousRewardsCertificateBuffer = MoveInstantaneousRewardsCertificate
export type MultiAssetBuffer                = MultiAsset
export type MultiHostNameBuffer             = MultiHostName
export type NativeScriptBuffer              = NativeScript
export type NativeScriptSetBuffer           = NativeScriptSet
export type NativeScriptTypeBuffer          = NativeScriptType
export type NewConstitutionActionBuffer     = NewConstitutionAction
export type NoConfidenceActionBuffer        = NoConfidenceAction
export type NonceBuffer                     = Nonce
export type OperationalCertBuffer           = OperationalCert
export type ParameterChangeActionBuffer     = ParameterChangeAction
export type PlutusBytesBuffer               = PlutusBytes
export type PlutusConstrBuffer              = PlutusConstr
export type PlutusDataBuffer                = PlutusData
export type PlutusDataCborBuffer            = PlutusDataCbor
export type PlutusDataSetBuffer             = PlutusDataSet
export type PlutusIntegerBuffer             = PlutusInteger
export type PlutusListBuffer                = PlutusList
export type PlutusMapBuffer                 = PlutusMap
export type PlutusV1ScriptBuffer            = PlutusV1Script
export type PlutusV1ScriptSetBuffer         = PlutusV1ScriptSet
export type PlutusV2ScriptBuffer            = PlutusV2Script
export type PlutusV2ScriptSetBuffer         = PlutusV2ScriptSet
export type PlutusV3ScriptBuffer            = PlutusV3Script
export type PlutusV3ScriptSetBuffer         = PlutusV3ScriptSet
export type PlutusV4ScriptBuffer            = PlutusV4Script
export type PointerAddressBuffer            = PointerAddress
export type PolicyIdBuffer                  = PolicyId
export type PoolKeyHashBuffer               = PoolKeyHash
export type PoolMetadataBuffer              = PoolMetadata
export type PoolMetadataHashBuffer          = PoolMetadataHash
export type PoolParamsBuffer                = PoolParams
export type PoolRegistrationCertificateBuffer = PoolRegistrationCertificate
export type PoolRetirementCertificateBuffer = PoolRetirementCertificate
export type PoolVotingThresholdsBuffer      = PoolVotingThresholds
export type ProposalProcedureBuffer         = ProposalProcedure
export type ProposalProceduresBuffer        = ProposalProcedures
export type ProposedProtocolParameterUpdatesBuffer = ProposedProtocolParameterUpdates
export type ProtocolParamUpdateBuffer       = ProtocolParamUpdate
export type PublicKeyBuffer                 = PublicKey
export type QuantityBuffer                  = Quantity
export type RedeemerBuffer                  = Redeemer
export type RedeemersBuffer                 = Redeemers
export type AccountRegistrationDepositCertificateBuffer = AccountRegistrationDepositCertificate
export type AccountRegistrationDelegationToDRepCertificateBuffer = AccountRegistrationDelegationToDRepCertificate
export type AccountRegistrationDelegationToStakePoolAndDRepCertificateBuffer = AccountRegistrationDelegationToStakePoolAndDRepCertificate
export type AccountRegistrationDelegationToStakePoolCertificateBuffer = AccountRegistrationDelegationToStakePoolCertificate
export type AccountUnregistrationDepositCertificateBuffer = AccountUnregistrationDepositCertificate
export type CommitteeAuthorizationCertificateBuffer = CommitteeAuthorizationCertificate
export type CommitteeResignationCertificateBuffer = CommitteeResignationCertificate
export type DelegationToDRepCertificateBuffer = DelegationToDRepCertificate
export type DelegationToStakePoolAndDRepCertificateBuffer = DelegationToStakePoolAndDRepCertificate
export type DelegationToStakePoolCertificateBuffer = DelegationToStakePoolCertificate
export type DRepRegistrationCertificateBuffer = DRepRegistrationCertificate
export type DRepUnregistrationCertificateBuffer = DRepUnregistrationCertificate
export type DRepUpdateCertificateBuffer    = DRepUpdateCertificate
export type RelayBuffer                     = Relay
export type RewardAccountBuffer             = RewardAccount
export type RewardAddressBuffer             = RewardAddress
export type ScriptBuffer                    = Script
export type SerializedScriptBuffer          = SerializedScript
export type ScriptNativeBuffer              = ScriptNative
export type ScriptPlutusV1Buffer            = ScriptPlutusV1
export type ScriptPlutusV2Buffer            = ScriptPlutusV2
export type ScriptPlutusV3Buffer            = ScriptPlutusV3
export type ScriptPlutusV4Buffer            = ScriptPlutusV4
export type ScriptAllBuffer                 = ScriptAll
export type ScriptAnyBuffer                 = ScriptAny
export type ScriptCborBuffer                = ScriptCbor
export type ScriptDataHashBuffer            = ScriptDataHash
export type ScriptHashBuffer                = ScriptHash
export type ScriptNOfKBuffer                = ScriptNOfK
export type ScriptPubkeyBuffer              = ScriptPubkey
export type ScriptRefBuffer                 = ScriptRef
export type ScriptRequireGuardBuffer        = ScriptRequireGuard
export type ShelleyAuxiliaryDataBuffer      = ShelleyAuxiliaryData
export type ShelleyBlockBuffer              = ShelleyBlock
export type ShelleyBlockIngestionBodyBuffer = ShelleyBlockIngestionBody
export type ShelleyBlockIngestionBuffer     = ShelleyBlockIngestion
export type ShelleyMaAuxiliaryDataBuffer    = ShelleyMaAuxiliaryData
export type ShelleyTransactionIOBuffer      = ShelleyTransactionIO
export type ShelleyTxIngestionBuffer        = ShelleyTxIngestion
export type SignatureBuffer                 = Signature
export type SingleHostAddrBuffer            = SingleHostAddr
export type SingleHostNameBuffer            = SingleHostName
export type StakeDeregistrationCertificateBuffer = StakeDeregistrationCertificate
export type StakeRegistrationCertificateBuffer = StakeRegistrationCertificate
export type SubTransactionBodyBuffer        = SubTransactionBody
export type SubTransactionBuffer            = SubTransaction
export type TermLimitBuffer                 = TermLimit
export type TransactionBodyBuffer           = TransactionBody
export type TransactionBuffer               = Transaction
export type TransactionHashBuffer           = TransactionHash
export type TransactionIndexBuffer          = TransactionIndex
export type TransactionInputBuffer          = TransactionInput
export type TransactionInputsBuffer         = TransactionInputs
export type TransactionMetadataMapBuffer    = TransactionMetadataMap
export type TransactionMetadataMapKeyBuffer = TransactionMetadataMapKey
export type TransactionMetadatumBuffer      = TransactionMetadatum
export type TransactionOutputBuffer         = TransactionOutput
export type TransactionOutputsBuffer        = TransactionOutputs
export type TransactionWitnessSetBuffer     = TransactionWitnessSet
export type TreasuryWithdrawalsActionBuffer = TreasuryWithdrawalsAction
export type UpdateBuffer                    = Update
export type UpdateCommitteeActionBuffer     = UpdateCommitteeAction
export type VKeyBuffer                      = VKey
export type VKeyWitnessBuffer               = VKeyWitness
export type VKeyWitnessSetBuffer            = VKeyWitnessSet
export type VRFCertBuffer                   = VRFCert
export type VRFKeyHashBuffer                = VRFKeyHash
export type VRFVKeyBuffer                   = VRFVKey
export type ValueBuffer                     = Value
export type VoterBuffer                     = Voter
export type VotingProcedureBuffer           = VotingProcedure
export type VotingProceduresBuffer          = VotingProcedures
export type WithdrawalBuffer                = Withdrawal
export type WithdrawalsBuffer               = Withdrawals
