import {
  type CborArray,
  type CborBuffer,
  type CborByteString,
  type CborMap,
  type CborNumber,
  type CborString,
  type CborTag,
  type CborTextString,
  type EncodingInfo,
  cn,
}                             from '../codec'

export declare const CborNumberLiteralType: unique symbol
export type CborNumberLiteral<T extends number | bigint> =
  CborNumber
  & { [CborNumberLiteralType]?: T }

const cborNumber              = <T extends number | bigint>(value: T): CborNumberLiteral<T> => cn(value) as CborNumberLiteral<T>

export const CN0              = cborNumber(0)
export const CN1              = cborNumber(1)
export const CN2              = cborNumber(2)
export const CN3              = cborNumber(3)
export const CN4              = cborNumber(4)
export const CN5              = cborNumber(5)
export const CN6              = cborNumber(6)
export const CN7              = cborNumber(7)
export const CN8              = cborNumber(8)
export const CN9              = cborNumber(9)
export const CN10             = cborNumber(10)
export const CN11             = cborNumber(11)
export const CN12             = cborNumber(12)
export const CN13             = cborNumber(13)
export const CN14             = cborNumber(14)
export const CN15             = cborNumber(15)
export const CN16             = cborNumber(16)
export const CN17             = cborNumber(17)
export const CN18             = cborNumber(18)
export const CN19             = cborNumber(19)
export const CN20             = cborNumber(20)
export const CN21             = cborNumber(21)
export const CN22             = cborNumber(22)
export const CN23             = cborNumber(23)
export const CN24             = cborNumber(24)
export const CN25             = cborNumber(25)
export const CN26             = cborNumber(26)
export const CN27             = cborNumber(27)
export const CN28             = cborNumber(28)
export const CN29             = cborNumber(29)
export const CN30             = cborNumber(30)
export const CN31             = cborNumber(31)
export const CN32             = cborNumber(32)
export const CN33             = cborNumber(33)
export const CN34             = cborNumber(34)
export const CN35             = cborNumber(35)
export const CN36             = cborNumber(36)
export const CN37             = cborNumber(37)
export const CN38             = cborNumber(38)
export const CN39             = cborNumber(39)
export const CN40             = cborNumber(40)
export const CN41             = cborNumber(41)
export const CN42             = cborNumber(42)
export const CN43             = cborNumber(43)
export const CN44             = cborNumber(44)
export const CN45             = cborNumber(45)
export const CN46             = cborNumber(46)
export const CN47             = cborNumber(47)
export const CN48             = cborNumber(48)
export const CN49             = cborNumber(49)
export const CN50             = cborNumber(50)
export const CN51             = cborNumber(51)
export const CN52             = cborNumber(52)
export const CN53             = cborNumber(53)
export const CN54             = cborNumber(54)
export const CN55             = cborNumber(55)
export const CN56             = cborNumber(56)

export const CN102            = cborNumber(102)
export const CN121            = cborNumber(121)
export const CN122            = cborNumber(122)
export const CN123            = cborNumber(123)
export const CN124            = cborNumber(124)
export const CN125            = cborNumber(125)
export const CN126            = cborNumber(126)
export const CN127            = cborNumber(127)

export const CN258            = cborNumber(258)
export const CN259            = cborNumber(259)

export const CN1280           = cborNumber(1280)
export const CN1400           = cborNumber(1400)

export const CN1854           = cborNumber(1854)

export const CBOR_TYPE        = {
  ARRAY:                      'array',
  MAP:                        'map',
  LIST:                       'list',
  INTEGER:                    'integer',
  BYTES:                      'bytes',
  TEXT:                       'text'
} as const

// CBOR tags used in Cardano
export const CBOR_TAG         = {
  // big_uint                 = #6.2(bounded_bytes)
  TAG_BIG_UINT:               CN2,

  // big_nint                 = #6.3(bounded_bytes)
  TAG_BIG_NINT:               CN3,

  // NOTE: Tag 24 is not decoded, but kept as encoded cbor bytes (output datum, script ref)
  // data                     = #6.24(bytes .cbor plutus_data)
  // script_ref               = #6.24(bytes .cbor script)
  TAG_24:                     CN24,

  // unit_interval            = #6.30([1, 2])
  // nonnegative_interval     = #6.30([uint, positive_int])
  TAG_30:                     CN30,    // Embedded CBOR

  // constr<a0> =
  //     #6.121([* a0])
  //   / #6.122([* a0])
  //   / #6.123([* a0])
  //   / #6.124([* a0])
  //   / #6.125([* a0])
  //   / #6.126([* a0])
  //   / #6.127([* a0])
  //   / #6.102([uint, [* a0]])
  TAG_121:                    CN121,   // PlutusData constructor 0
  TAG_122:                    CN122,   // PlutusData constructor 1
  TAG_123:                    CN123,   // PlutusData constructor 2
  TAG_124:                    CN124,   // PlutusData constructor 3
  TAG_125:                    CN125,   // PlutusData constructor 4
  TAG_126:                    CN126,   // PlutusData constructor 5
  TAG_127:                    CN127,   // PlutusData constructor 6
  TAG_102:                    CN102,   // PlutusData constructor 7-1279

  // set<a0>                  = #6.258([* a0])/ [* a0]
  // nonempty_oset<a0>        = #6.258([+ a0])/ [+ a0]
  // nonempty_set<a0>         = #6.258([+ a0])/ [+ a0]
  TAG_258:                    CN258,   // Nonempty set (Conway)

  // alonzo_auxiliary_data =
  //   #6.259(
  //     { ? 0 : metadata
  //     , ? 1 : [* native_script]
  //     , ? 2 : [* plutus_v1_script]
  //     , ? 3 : [* plutus_v2_script]
  //     , ? 4 : [* plutus_v3_script]
  //     , ? 5 : [* plutus_v4_script]
  //     }
  //   )
  TAG_259:                    CN259,

  TAG_1280:                   CN1280,  // PlutusData constructor 1280 (range until 1400)
  TAG_1400:                   CN1400   // PlutusData constructor 1400
} as const

// network_id = 0/ 1
export const NETWORK_ID       = {
  TESTNET:                    CN0,
  MAINNET:                    CN1
} as const

// network_id = 0/ 1
export type EncodedNetworkId  = typeof NETWORK_ID.TESTNET | typeof NETWORK_ID.MAINNET
export type NetworkId         = 0 | 1 // typeof NETWORK_ID.TESTNET  | typeof NETWORK_ID.MAINNET

export const NONCE_TYPE       = {
  NONE:                       CN0,
  NONCE:                      CN1
} as const

export type NonceType         = typeof NONCE_TYPE.NONE     | typeof NONCE_TYPE.NONCE

export const ERA              = {
  BYRON:                      'byron',
  SHELLEY:                    'shelley',
  ALLEGRA:                    'allegra',
  MARY:                       'mary',
  ALONZO:                     'alonzo',
  BABBAGE:                    'babbage',
  CONWAY:                     'conway',
  DIJKSTRA:                   'dijkstra'
} as const

export type Era               = typeof ERA[ keyof typeof ERA ]

export const ERA_ORDER        = [
  ERA.BYRON,
  ERA.SHELLEY,
  ERA.ALLEGRA,
  ERA.MARY,
  ERA.ALONZO,
  ERA.BABBAGE,
  ERA.CONWAY,
  ERA.DIJKSTRA
] as const

export const METADATUM_TYPE   = {
  MAP:                        CBOR_TYPE.MAP,
  LIST:                       CBOR_TYPE.LIST,
  INTEGER:                    CBOR_TYPE.INTEGER,
  BYTES:                      CBOR_TYPE.BYTES,
  TEXT:                       CBOR_TYPE.TEXT
} as const

export const PLUTUS_DATA_TYPE = {
  CONSTR:                     'constr',
  MAP:                        CBOR_TYPE.MAP,
  LIST:                       CBOR_TYPE.LIST,
  INTEGER:                    CBOR_TYPE.INTEGER,
  BYTES:                      CBOR_TYPE.BYTES
} as const

export const AUXILIARY_DATA_FORMAT = {
  SHELLEY:                    ERA.SHELLEY,
  ALLEGRA:                    ERA.ALLEGRA,
  ALONZO:                     ERA.ALONZO
} as const

// ; The real bounded_bytes does not have this limit. it instead has
// ; a different limit which cannot be expressed in CDDL.
// ;
// ; The limit is as follows:
// ;  - bytes with a definite-length encoding are limited to size 0..64
// ;  - for bytes with an indefinite-length CBOR encoding, each chunk is
// ;    limited to size 0..64
// ;  ( reminder: in CBOR, the indefinite-length encoding of
// ;  bytestrings consists of a token #2.31 followed by a sequence
// ;  of definite-length encoded bytestrings and a stop code )
// bounded_bytes              = bytes .size (0 .. 64)
export type EncodedBytes                = CborBuffer | CborByteString
export type EncodedBoundedBytes         = EncodedBytes
export type EncodedAttributes           = EncodedBytes

export type EncodedHash28               = EncodedBytes
export type EncodedPublicKeyHash        = EncodedHash28
export type EncodedAddrKeyHash          = EncodedPublicKeyHash
export type EncodedPoolKeyHash          = EncodedPublicKeyHash
export type EncodedGenesisHash          = EncodedPublicKeyHash
export type EncodedGenesisDelegateHash  = EncodedPublicKeyHash

// ; To compute a script hash, note that you must prepend
// ; a tag to the bytes of the script before hashing.
// ; The tag is determined by the language.
// ; The tags are:
// ;   "\x00" for multisig/native scripts
// ;   "\x01" for Plutus V1 scripts
// ;   "\x02" for Plutus V2 scripts
// ;   "\x03" for Plutus V3 scripts
// ;   "\x04" for Plutus V4 scripts
// script_hash                = hash28
// policy_id                  = script_hash
// policy_hash                = script_hash
export type EncodedScriptHash           = EncodedPublicKeyHash
export type EncodedPolicyId             = EncodedScriptHash
export type EncodedPolicyHash           = EncodedScriptHash
export type EncodedGuardrailsScriptHash = EncodedPolicyHash

export type EncodedHash32               = EncodedBytes
export type EncodedHash48               = EncodedBytes // e.g. bls_possession_proof
export type EncodedHash96               = EncodedBytes // e.g. bls_pubkey
export type Ed25519PublicKey            = EncodedHash32
export type EncodedPublicKey            = Ed25519PublicKey
export type EncodedDatumHash            = EncodedHash32
export type EncodedAuxDataHash          = EncodedHash32
export type EncodedScriptDataHash       = EncodedHash32
export type EncodedTransactionId        = EncodedHash32
export type EncodedBlockBodyHash        = EncodedHash32
export type EncodedVRFKeyHash           = EncodedHash32
export type EncodedBLSKey               = [ EncodedHash96, EncodedHash48 ]

export type EncodedPoolMetadataHash     = EncodedHash32
export type EncodedAnchorDataHash       = EncodedHash32

export type EncodedHash64               = EncodedBytes
export type Ed25519Signature            = EncodedHash64

// big_uint                   = #6.2(bounded_bytes)
// big_nint                   = #6.3(bounded_bytes)
// big_int                    = int/ big_uint/ big_nint
export type EncodedUInt       = CborNumber
export type EncodedInt        = CborNumber
export type EncodedNInt       = CborNumber
export type EncodedBigUInt    = CborTag<EncodedBoundedBytes, typeof CBOR_TAG.TAG_BIG_UINT>
export type EncodedBigNInt    = CborTag<EncodedBoundedBytes, typeof CBOR_TAG.TAG_BIG_NINT>
export type EncodedBigInt     = EncodedInt | EncodedBigUInt | EncodedBigNInt

export type UInt              = EncodedUInt       // uint - can be any size with any additionalInfo uint size
export type Int               = EncodedInt        // int  - can be any size with any additionalInfo int size
export type UInt2             = CborNumber        // uint .size 2
export type UInt4             = CborNumber        // uint .size 4
export type UInt8             = CborNumber        // uint .size 8
export type TagType           = CborNumber        // Don't allow Big here, tags are always small - TODO: verify if this is true
export type Port              = UInt4

// epoch_interval             = uint .size 4
export type EpochInterval     = UInt4

// epoch                      = uint .size 8
// block_no                   = uint .size 8
// slot_no                    = uint .size 8
// sequence_number            = uint .size 8
// kes_period                 = uint .size 8
export type EpochNo           = UInt8
export type BlockNo           = UInt8
export type SlotNo            = UInt8
export type SequenceNumber    = UInt8
export type KESPeriod         = UInt8

export type EncodedText64     = CborString | CborTextString
export type EncodedText128    = CborString | CborTextString

// dns_name                   = text .size (0 .. 64)
// url                        = text .size (0 .. 64)
// CONWAY: increased from 64 to 128
// dns_name                   = text .size (0 .. 128)
// url                        = text .size (0 .. 128)
export type URL               = string            // e.g. anchor URL
export type EncodedDNSName    = EncodedText64 | EncodedText128
export type EncodedURL        = URL | EncodedText64 | EncodedText128

// pool_metadata              = [url, bytes]
export type EncodedPoolMetadata         = [ EncodedURL, EncodedPoolMetadataHash ]

// anchor                     = [anchor_url : url, anchor_data_hash : hash32]
export type EncodedAnchor               = [ EncodedURL, EncodedAnchorDataHash ]

// hash32                     = bytes .size 32
// vkey                       = bytes .size 32
export type EncodedVKey                 = EncodedPublicKey
// vrf_vkey                   = bytes .size 32
export type EncodedVRFVKey              = EncodedPublicKey
// vrf_cert                   = [bytes, bytes .size 80]
export type EncodedVRFCert              = [ Buffer, Buffer ]
// chain_code                 = bytes .size 32
export type EncodedChainCode            = EncodedHash32
export type EncodedBlockBodySize        = UInt

// kes_vkey                   = bytes .size 32
// signature                  = bytes .size 64
// operational_cert           =
//   [ hot_vkey               : kes_vkey
//   , sequence_number        : uint .size 8
//   , kes_period             : uint .size 8
//   , sigma                  : signature
//   ]
export type EncodedKESVKey              = EncodedBytes
export type EncodedSignature            = Ed25519Signature
export type EncodedOperationalCert      = [
  EncodedKESVKey,             // hot_vkey
  SequenceNumber,             // sequence_number
  KESPeriod,                  // kes_period
  EncodedSignature            // sigma
]
// kes_signature              = bytes .size 448
export type EncodedKESSignature         = EncodedBytes

// https://cips.cardano.org/cip/cip-0059/annex/feature-table
// Shelley:  major_protocol_version = 0 .. 3
// Allegra:  major_protocol_version = 0 .. 4
// Mary:     major_protocol_version = 0 .. 5
// Alonzo:   major_protocol_version = 0 .. 7
// Babbage:  major_protocol_version = 0 .. 9
// Conway:   major_protocol_version = 0 .. 12
// Dijkstra: major_protocol_version = 0 .. 13
//
// protocol_version           = [major_protocol_version, uint] - non tagged - changed in each era
// Alonzo begins at protocol 5; protocol 6 is also within the Alonzo era.
export const ALONZO_PROTOCOL_MAJOR      = 5
export type MajorProtocolVersion        = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13
export type MinorProtocolVersion        = EncodedUInt
export type EncodedProtocolVersion      = [
  MajorProtocolVersion,
  MinorProtocolVersion
] & EncodingInfo

export type ProtocolVersion             = EncodedProtocolVersion

// coin                       = uint, 2^64-1 = 18_446_744_073_709_551_615
export type EncodedCoin                 = EncodedUInt

// ; This too has been introduced in Shelley as a backport from Alonzo.
// delta_coin                 = int
export type EncodedDeltaCoin            = EncodedInt

// max_word64                 = 18_446_744_073_709_551_615
// positive_coin              = 1 .. max_word64 (excludes 0)
export type EncodedPositiveCoin         = EncodedUInt

// positive_int               = 1 .. max_word64
export type EncodedPositiveInt          = EncodedUInt

// min_int64                  = -9223372036854775808
// max_int64                  = 9223372036854775807
// int64                      = min_int64 .. max_int64
export type EncodedInt64                = EncodedInt
export type Int64                       = EncodedInt64

// positive_int64             = 1 .. max_int64
export type EncodedPositiveInt64        = EncodedUInt

// negative_int64             = min_int64 .. -1
export type EncodedNegativeInt64        = EncodedNInt

// nonzero_int64              = negative_int64/ positive_int64 - excludes 0
export type EncodedNonzeroInt64         = EncodedNegativeInt64 | EncodedPositiveInt64

// max_word32                 = 4294967295
// positive_word32            = 1 .. max_word32
export type EncodedPositiveWord32       = CborNumber
export type PositiveWord32              = UInt8

// ; The real unit_interval is: #6.30([uint, uint])
// ;
// ; A unit interval is a number in the range between 0 and 1, which
// ; means there are two extra constraints:
// ;   1. numerator <= denominator
// ;   2. denominator > 0
// ;
// ; The relation between numerator and denominator can be
// ; expressed in CDDL, but we have a limitation currently
// ; (see: https://github.com/input-output-hk/cuddle/issues/30)
// ; which poses a problem for testing. We need to be able to
// ; generate random valid data for testing implementation of
// ; our encoders/decoders. Which means we cannot use the actual
// ; definition here and we hard code the value to 1/2
// unit_interval = #6.30([1, 2])
export type UnitInterval                = [ EncodedUInt, EncodedUInt ] & EncodingInfo
export type EncodedUnitIntervalTag      = CborTag<UnitInterval, typeof CBOR_TAG.TAG_30>

// nonnegative_interval       = #6.30([uint, positive_int]) - including zero for first value
export type NonnegativeInterval         = [ EncodedUInt, EncodedPositiveInt ] & EncodingInfo
export type EncodedNonnegativeIntervalTag = CborTag<NonnegativeInterval, typeof CBOR_TAG.TAG_30>

// positive_int               = 1 .. max_word64
// positive_coin              = 1 .. max_word64
// positive_interval          = #6.30([positive_int, positive_int]) - exluding zero
export type PositiveInterval            = [ EncodedPositiveInt, EncodedPositiveInt ] & EncodingInfo
export type EncodedPositiveIntervalTag  = CborTag<PositiveInterval, typeof CBOR_TAG.TAG_30>

// ex_unit_prices             = [mem_price, step_price]
export type ExUnitPrices      = [ NonnegativeInterval, NonnegativeInterval ]

// ex_units                   = [mem, steps] - non tagged
export type ExUnits           = EncodedExUnits

export const CREDENTIAL_TYPE  = {
  KEY:                        CN0,
  SCRIPT:                     CN1
} as const

export type CredentialType    = typeof CREDENTIAL_TYPE.KEY | typeof CREDENTIAL_TYPE.SCRIPT

// credential                 = [0, addr_keyhash// 1, script_hash]
export type EncodedCredential =
    [ typeof CREDENTIAL_TYPE.KEY,    EncodedAddrKeyHash ]
  | [ typeof CREDENTIAL_TYPE.SCRIPT, EncodedScriptHash ]

// nonempty_set<a0>           = #6.258([+ a0])/ [+ a0]
// vkeywitness                = [vkey, signature]
export type EncodedVKeyWitness          = [ EncodedVKey, EncodedSignature ]
export type EncodedVKeyWitnessSet       =
            [ EncodedVKeyWitness ]
  | CborTag<[ EncodedVKeyWitness ], typeof CBOR_TAG.TAG_258>

// ; Dijkstra native scripts extend Allegra's 6-variant format
// ; with a 7th variant for guard scripts.
// native_script =
//   [  script_pubkey
//   // script_all
//   // script_any
//   // script_n_of_k
//   // invalid_before
//   // invalid_hereafter
//   // script_require_guard
//   ]
export const NATIVE_SCRIPT_TYPE = {
  SCRIPT_PUBKEY:              CN0,
  SCRIPT_ALL:                 CN1,
  SCRIPT_ANY:                 CN2,
  SCRIPT_N_OF_K:              CN3,
  INVALID_BEFORE:             CN4,
  INVALID_HEREAFTER:          CN5,
  SCRIPT_REQUIRE_GUARD:       CN6
} as const

export type EncodedScriptPubkey         = [ typeof NATIVE_SCRIPT_TYPE.SCRIPT_PUBKEY,        EncodedAddrKeyHash ] & EncodingInfo
export type EncodedScriptAll            = [ typeof NATIVE_SCRIPT_TYPE.SCRIPT_ALL,           EncodedNativeScript[] ] & EncodingInfo
export type EncodedScriptAny            = [ typeof NATIVE_SCRIPT_TYPE.SCRIPT_ANY,           EncodedNativeScript[] ] & EncodingInfo
export type EncodedScriptNofK           = [ typeof NATIVE_SCRIPT_TYPE.SCRIPT_N_OF_K,        EncodedInt64, EncodedNativeScript[] ] & EncodingInfo
export type EncodedInvalidBefore        = [ typeof NATIVE_SCRIPT_TYPE.INVALID_BEFORE,       SlotNo ] & EncodingInfo
export type EncodedInvalidHereafter     = [ typeof NATIVE_SCRIPT_TYPE.INVALID_HEREAFTER,    SlotNo ] & EncodingInfo
export type EncodedScriptRequireGuard   = [ typeof NATIVE_SCRIPT_TYPE.SCRIPT_REQUIRE_GUARD, EncodedCredential ] & EncodingInfo

export type EncodedNativeScript         =
    EncodedScriptPubkey
  | EncodedScriptAll
  | EncodedScriptAny
  | EncodedScriptNofK
  | EncodedInvalidBefore
  | EncodedInvalidHereafter
  | EncodedScriptRequireGuard

// nonempty_set<a0>           = #6.258([+ a0])/ [+ a0]
export type EncodedNativeScriptSet      =
           [ EncodedNativeScript ]
 | CborTag<[ EncodedNativeScript ], typeof CBOR_TAG.TAG_258>

// metadatum =
//   {* metadatum => metadatum}
//   / [* metadatum]
//   / int
//   / bytes .size (0 .. 64)
//   / text .size (0 .. 64)
export type EncodedMetadatum            =
    CborMap<EncodedMetadatum, EncodedMetadatum>
  | CborArray<EncodedMetadatum>
  | EncodedInt
  | EncodedBoundedBytes
  | EncodedText64

// metadata                   = {* metadatum_label => metadatum}
export type EncodedMetadataLabel        = EncodedUInt
export type EncodedMetadata             = CborMap<EncodedMetadataLabel, EncodedMetadatum>

// auxiliary_scripts          = [* native_script]
// auxiliary_data_array       = [transaction_metadata : metadata, auxiliary_scripts : auxiliary_scripts]
export type EncodedAuxiliaryScripts     = CborArray<EncodedNativeScript>
export type EncodedAuxiliaryArray       = [ EncodedMetadata, EncodedAuxiliaryScripts ] & EncodingInfo

export const AUXILIARY_DATA_MAP_KEY     = {
  METADATA:                   CN0,
  NATIVE_SCRIPTS:             CN1,
  PLUTUS_V1_SCRIPTS:          CN2,
  PLUTUS_V2_SCRIPTS:          CN3,
  PLUTUS_V3_SCRIPTS:          CN4,
  PLUTUS_V4_SCRIPTS:          CN5
} as const

export type AuxiliaryDataMapKey   = typeof AUXILIARY_DATA_MAP_KEY[keyof typeof AUXILIARY_DATA_MAP_KEY]

// auxiliary_data_map =
//   #6.259(
//     { ? 0 : metadata
//     , ? 1 : [* native_script]
//     , ? 2 : [* plutus_v1_script]
//     , ? 3 : [* plutus_v2_script]
//     , ? 4 : [* plutus_v3_script]
//     , ? 5 : [* plutus_v4_script]
//     }
//   )
export type EncodedAuxiliaryDataMap     = [
  [ typeof AUXILIARY_DATA_MAP_KEY.METADATA,          EncodedMetadata ]?,
  [ typeof AUXILIARY_DATA_MAP_KEY.NATIVE_SCRIPTS,    CborArray<EncodedNativeScript> ]?,
  [ typeof AUXILIARY_DATA_MAP_KEY.PLUTUS_V1_SCRIPTS, CborArray<EncodedPlutusV1Script> ]?,
  [ typeof AUXILIARY_DATA_MAP_KEY.PLUTUS_V2_SCRIPTS, CborArray<EncodedPlutusV2Script> ]?,
  [ typeof AUXILIARY_DATA_MAP_KEY.PLUTUS_V3_SCRIPTS, CborArray<EncodedPlutusV3Script> ]?,
  [ typeof AUXILIARY_DATA_MAP_KEY.PLUTUS_V4_SCRIPTS, CborArray<EncodedPlutusV4Script> ]?
]

export type EncodedAuxiliaryDataMapTag  = CborTag<EncodedAuxiliaryDataMap, typeof CBOR_TAG.TAG_259>

// ; auxiliary_data supports three serialization formats:
// ;   1. metadata (raw)       - Supported since Shelley
// ;   2. auxiliary_data_array - Array format, introduced in Allegra
// ;   3. auxiliary_data_map   - Tagged map format, introduced in Alonzo
// ;      Dijkstra adds plutus_v4_script support at index 5
// auxiliary_data             = metadata/ auxiliary_data_array/ auxiliary_data_map
export type EncodedAuxiliaryData        =
  | EncodedMetadata
  | EncodedAuxiliaryArray
  | EncodedAuxiliaryDataMapTag

// bootstrap_witness =
//   [ public_key : vkey
//   , signature  : signature
//   , chain_code : bytes .size 32
//   , attributes : bytes
//   ]
export type EncodedBootstrapWitness    = [
  EncodedVKey,                 // public_key
  EncodedSignature,            // signature
  EncodedChainCode,            // chain_code
  EncodedAttributes            // attributes
]

// nonempty_set<a0>           = #6.258([+ a0])/ [+ a0]
export type EncodedBootstrapWitnessSet   =
  |         [ EncodedBootstrapWitness ]
  | CborTag<[ EncodedBootstrapWitness ], typeof CBOR_TAG.TAG_258>

// ; A type for distinct values.
// ; The type parameter must support .size, for example: bytes or uint
// distinct_bytes =
//   bytes .size 8
//   / bytes .size 16
//   / bytes .size 20
//   / bytes .size 24
//   / bytes .size 30
//   / bytes .size 32
//
// ; Alonzo introduces Plutus smart contracts.
// ; Plutus V1 scripts are opaque bytestrings.
// plutus_v1_script           = distinct_bytes
//
// ; Babbage introduces Plutus V2 with improved cost model
// ; and additional builtins.
// plutus_v2_script           = distinct_bytes
//
// ; Conway introduces Plutus V3 with support for new governance features.
// ;
// ; Note: distinct VBytes ensures uniqueness in test generation.
// ; The cddl tool we use for roundtrip testing doesn't generate
// ; distinct collections, so we use sized variants to ensure uniqueness.
// plutus_v3_script           = distinct_bytes
//
// ; Dijkstra introduces Plutus V4.
// ;
// ; Note: distinct VBytes ensures uniqueness in test generation.
// plutus_v4_script           = distinct_bytes
export type EncodedDistinctBytes        = EncodedBytes
export type EncodedPlutusV1Script       = EncodedDistinctBytes
export type EncodedPlutusV2Script       = EncodedDistinctBytes
export type EncodedPlutusV3Script       = EncodedDistinctBytes
export type EncodedPlutusV4Script       = EncodedDistinctBytes
export type EncodedPlutusScript         = EncodedPlutusV1Script | EncodedPlutusV2Script | EncodedPlutusV3Script | EncodedPlutusV4Script

export const SCRIPT_TYPE      = {
  NATIVE_SCRIPT:              CN0,
  PLUTUS_V1_SCRIPT:           CN1,
  PLUTUS_V2_SCRIPT:           CN2,
  PLUTUS_V3_SCRIPT:           CN3,
  PLUTUS_V4_SCRIPT:           CN4
}

// script =
//   [  0, native_script      ; Native scripts with guard support (7 variants)
//   // 1, plutus_v1_script
//   // 2, plutus_v2_script
//   // 3, plutus_v3_script
//   // 4, plutus_v4_script   ; (NEW)
//   ]
export type EncodedScript     =
    [ typeof SCRIPT_TYPE.NATIVE_SCRIPT,    EncodedNativeScript ]
  | [ typeof SCRIPT_TYPE.PLUTUS_V1_SCRIPT, EncodedPlutusV1Script ]
  | [ typeof SCRIPT_TYPE.PLUTUS_V2_SCRIPT, EncodedPlutusV2Script ]
  | [ typeof SCRIPT_TYPE.PLUTUS_V3_SCRIPT, EncodedPlutusV3Script ]
  | [ typeof SCRIPT_TYPE.PLUTUS_V4_SCRIPT, EncodedPlutusV4Script ]

export type EncodedPlutusV1ScriptSet    =
            [ EncodedPlutusV1Script ]
  | CborTag<[ EncodedPlutusV1Script ], typeof CBOR_TAG.TAG_258>

export type EncodedPlutusV2ScriptSet    =
            [ EncodedPlutusV2Script ]
  | CborTag<[ EncodedPlutusV2Script ], typeof CBOR_TAG.TAG_258>

export type EncodedPlutusV3ScriptSet    =
            [ EncodedPlutusV3Script ]
  | CborTag<[ EncodedPlutusV3Script ], typeof CBOR_TAG.TAG_258>

export type EncodedPlutusV4ScriptSet    =
            [ EncodedPlutusV4Script ]
  | CborTag<[ EncodedPlutusV4Script ], typeof CBOR_TAG.TAG_258>

// constr<a0>                 =
//     #6.121([* a0])
//   / #6.122([* a0])
//   / #6.123([* a0])
//   / #6.124([* a0])
//   / #6.125([* a0])
//   / #6.126([* a0])
//   / #6.127([* a0])
//   / #6.102([uint, [* a0]])
export type EncodedPlutusDataConstr0        = CborTag<CborArray<EncodedPlutusData>, typeof CBOR_TAG.TAG_121>
export type EncodedPlutusDataConstr1        = CborTag<CborArray<EncodedPlutusData>, typeof CBOR_TAG.TAG_122>
export type EncodedPlutusDataConstr2        = CborTag<CborArray<EncodedPlutusData>, typeof CBOR_TAG.TAG_123>
export type EncodedPlutusDataConstr3        = CborTag<CborArray<EncodedPlutusData>, typeof CBOR_TAG.TAG_124>
export type EncodedPlutusDataConstr4        = CborTag<CborArray<EncodedPlutusData>, typeof CBOR_TAG.TAG_125>
export type EncodedPlutusDataConstr5        = CborTag<CborArray<EncodedPlutusData>, typeof CBOR_TAG.TAG_126>
export type EncodedPlutusDataConstr6        = CborTag<CborArray<EncodedPlutusData>, typeof CBOR_TAG.TAG_127>
export type EncodedPlutusDataConstr7to1279  = CborTag<
  [ EncodedUInt, CborArray<EncodedPlutusData> ],
  typeof CBOR_TAG.TAG_102
>
export type EncodedPlutusDataConstrFrom1280 = CborTag<CborArray<EncodedPlutusData>>

export type EncodedPlutusDataConstr     =
    EncodedPlutusDataConstr0
  | EncodedPlutusDataConstr1
  | EncodedPlutusDataConstr2
  | EncodedPlutusDataConstr3
  | EncodedPlutusDataConstr4
  | EncodedPlutusDataConstr5
  | EncodedPlutusDataConstr6
  | EncodedPlutusDataConstr7to1279
  | EncodedPlutusDataConstrFrom1280

// plutus_data                =
//     constr<plutus_data>
//   / {* plutus_data => plutus_data}
//   / [* plutus_data]
//   / big_int
//   / bounded_bytes
//
// plutus_data =
//     #6.121([* plutus_data])
//   / #6.122([* plutus_data])
//   / #6.123([* plutus_data])
//   / #6.124([* plutus_data])
//   / #6.125([* plutus_data])
//   / #6.126([* plutus_data])
//   / #6.127([* plutus_data])
//   / #6.102([uint, [* plutus_data]])
//   / #6.2(bounded_bytes)
//   / #6.3(bounded_bytes)
//   / int
//   / bounded_bytes
//   / {* plutus_data => plutus_data}
//   / [* plutus_data]
export type EncodedPlutusData           =
    EncodedPlutusDataConstr
  | EncodedBigInt
  | EncodedBoundedBytes
  | CborMap<EncodedPlutusData, EncodedPlutusData>
  | CborArray<EncodedPlutusData>

export type EncodedPlutusDataSet        =
  |         [ EncodedPlutusData ]
  | CborTag<[ EncodedPlutusData ], typeof CBOR_TAG.TAG_258>

// ex_units                   = [mem : uint, steps : uint]
export type EncodedExUnits              = [ EncodedUInt, EncodedUInt ]

// redeemer_tag =
//   0 ; spend
// / 1 ; mint
// / 2 ; cert
// / 3 ; reward
// / 4 ; voting
// / 5 ; proposing
// / 6 ; guarding
export const REDEEMER_TAG               = {
  SPEND:                      CN0,
  MINT:                       CN1,
  CERT:                       CN2,
  REWARD:                     CN3,
  VOTING:                     CN4,
  PROPOSING:                  CN5,
  GUARDING:                   CN6,
} as const

export type RedeemerTag                 = typeof REDEEMER_TAG[ keyof typeof REDEEMER_TAG ]

//  redeemer_array            = [+
//    [ tag         : redeemer_tag
//    , index       : uint .size 4
//    , data        : plutus_data
//    , ex_units    : ex_units ]
//  ]
export type EncodedRedeemerFlat         = [ RedeemerTag, UInt4, EncodedPlutusData, EncodedExUnits ]
export type EncodedRedeemerArray        = CborArray<EncodedRedeemerFlat>

// redeemer_map               =
// {+
//   [ tag          : redeemer_tag
//   , index        : uint .size 4 ]
//   =>
//   [ data         : plutus_data
//   , ex_units     : ex_units ]
// }
export type EncodedRedeemerKey          = [ RedeemerTag, UInt4 ]
export type EncodedRedeemerValue        = [ EncodedPlutusData, EncodedExUnits ]
export type EncodedRedeemerMap          = CborMap<EncodedRedeemerKey, EncodedRedeemerValue>

// ; Flat Array support is included for backwards compatibility and
// ; will be removed in the next era. It is recommended for tools to
// ; adopt using a Map instead of Array going forward.
// redeemers                  = redeemer_array/ redeemer_map
//
// DIJKSTRA removes flat array support.
// redeemers                  = redeemer_map
export type EncodedRedeemers            = EncodedRedeemerArray | EncodedRedeemerMap

export const WITNESS_SET_MAP_KEY        = {
  VKEY_WITNESS:               CN0,
  NATIVE_SCRIPTS:             CN1,
  BOOTSTRAP_WITNESS:          CN2,
  PLUTUS_V1_SCRIPT:           CN3,
  PLUTUS_DATA:                CN4,
  REDEEMERS:                  CN5,
  PLUTUS_V2_SCRIPT:           CN6,
  PLUTUS_V3_SCRIPT:           CN7,
  PLUTUS_V4_SCRIPT:           CN8
} as const

export type WitnessSetMapKey  = typeof WITNESS_SET_MAP_KEY[keyof typeof WITNESS_SET_MAP_KEY]

export const WITNESS_SET_MAP_KEY_ORDER  = [
  WITNESS_SET_MAP_KEY.VKEY_WITNESS,
  WITNESS_SET_MAP_KEY.NATIVE_SCRIPTS,
  WITNESS_SET_MAP_KEY.BOOTSTRAP_WITNESS,
  WITNESS_SET_MAP_KEY.PLUTUS_V1_SCRIPT,
  WITNESS_SET_MAP_KEY.PLUTUS_DATA,
  WITNESS_SET_MAP_KEY.REDEEMERS,
  WITNESS_SET_MAP_KEY.PLUTUS_V2_SCRIPT,
  WITNESS_SET_MAP_KEY.PLUTUS_V3_SCRIPT,
  WITNESS_SET_MAP_KEY.PLUTUS_V4_SCRIPT
]

// transaction_witness_set =
//   { ? 0 : nonempty_set<vkeywitness>
//   , ? 1 : nonempty_set<native_script>
//   , ? 2 : nonempty_set<bootstrap_witness>
//   , ? 3 : nonempty_set<plutus_v1_script>
//   , ? 4 : nonempty_set<plutus_data>
//   , ? 5 : redeemers
//   , ? 6 : nonempty_set<plutus_v2_script>
//   , ? 7 : nonempty_set<plutus_v3_script>
// TODO: IMPORTANT: !!! NOT IN LATEST dijkstra.cddl yet.
//   , ? 8 : nonempty_set<plutus_v4_script>
//   }
export type EncodedTransactionWitnessSet = [
  [ typeof WITNESS_SET_MAP_KEY.VKEY_WITNESS,      EncodedVKeyWitnessSet ]?,
  [ typeof WITNESS_SET_MAP_KEY.NATIVE_SCRIPTS,    EncodedNativeScriptSet ]?,
  [ typeof WITNESS_SET_MAP_KEY.BOOTSTRAP_WITNESS, EncodedBootstrapWitnessSet ]?,
  [ typeof WITNESS_SET_MAP_KEY.PLUTUS_V1_SCRIPT,  EncodedPlutusV1ScriptSet ]?,
  [ typeof WITNESS_SET_MAP_KEY.PLUTUS_DATA,       EncodedPlutusDataSet ]?,
  [ typeof WITNESS_SET_MAP_KEY.REDEEMERS,         EncodedRedeemers ]?,
  [ typeof WITNESS_SET_MAP_KEY.PLUTUS_V2_SCRIPT,  EncodedPlutusV2ScriptSet ]?,
  [ typeof WITNESS_SET_MAP_KEY.PLUTUS_V3_SCRIPT,  EncodedPlutusV3ScriptSet ]?,
  [ typeof WITNESS_SET_MAP_KEY.PLUTUS_V4_SCRIPT,  EncodedPlutusV4ScriptSet ]?
]

// ##############################
// # Transaction Body Encodings #
// ##############################

export const TRANSACTION_BODY_MAP_KEY = {
  INPUTS:                     CN0,
  OUTPUTS:                    CN1,
  FEE:                        CN2,
  TTL:                        CN3,
  CERTIFICATES:               CN4,
  WITHDRAWALS:                CN5,
  UPDATE:                     CN6,
  AUXILIARY_DATA_HASH:        CN7,
  VALIDITY_INTERVAL_START:    CN8,
  MINT:                       CN9,
  SCRIPT_DATA_HASH:           CN11,
  COLLATERAL_INPUTS:          CN13,
  GUARDS:                     CN14,
  NETWORK_ID:                 CN15,
  COLLATERAL_OUTPUT:          CN16,
  TOTAL_COLLATERAL:           CN17,
  REFERENCE_INPUTS:           CN18,
  VOTING_PROCEDURES:          CN19,
  PROPOSAL_PROCEDURES:        CN20,
  CURRENT_TREASURY_VALUE:     CN21,
  TREASURY_DONATION:          CN22,
  SUB_TRANSACTIONS:           CN23,
  REQUIRED_TOP_LEVEL_GUARDS:  CN24,
  DIRECT_DEPOSITS:            CN25,
  ACCOUNT_BALANCE_INTERVALS:  CN26,
  STARTING_ACCOUNT_BALANCE_INTERVALS: CN27
} as const

export const TRANSACTION_BODY_MAP_KEY_ORDER = [
  TRANSACTION_BODY_MAP_KEY.INPUTS,
  TRANSACTION_BODY_MAP_KEY.OUTPUTS,
  TRANSACTION_BODY_MAP_KEY.FEE,
  TRANSACTION_BODY_MAP_KEY.TTL,
  TRANSACTION_BODY_MAP_KEY.CERTIFICATES,
  TRANSACTION_BODY_MAP_KEY.WITHDRAWALS,
  TRANSACTION_BODY_MAP_KEY.UPDATE,
  TRANSACTION_BODY_MAP_KEY.AUXILIARY_DATA_HASH,
  TRANSACTION_BODY_MAP_KEY.VALIDITY_INTERVAL_START,
  TRANSACTION_BODY_MAP_KEY.MINT,
  // 10, // skipped key in alonzo.cddl
  TRANSACTION_BODY_MAP_KEY.SCRIPT_DATA_HASH,
  // 12, // skipped key in alonzo.cddl
  TRANSACTION_BODY_MAP_KEY.COLLATERAL_INPUTS,
  TRANSACTION_BODY_MAP_KEY.GUARDS,
  TRANSACTION_BODY_MAP_KEY.NETWORK_ID,
  TRANSACTION_BODY_MAP_KEY.COLLATERAL_OUTPUT,
  TRANSACTION_BODY_MAP_KEY.TOTAL_COLLATERAL,
  TRANSACTION_BODY_MAP_KEY.REFERENCE_INPUTS,
  TRANSACTION_BODY_MAP_KEY.VOTING_PROCEDURES,
  TRANSACTION_BODY_MAP_KEY.PROPOSAL_PROCEDURES,
  TRANSACTION_BODY_MAP_KEY.CURRENT_TREASURY_VALUE,
  TRANSACTION_BODY_MAP_KEY.TREASURY_DONATION,
  TRANSACTION_BODY_MAP_KEY.SUB_TRANSACTIONS,
  TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS,
  TRANSACTION_BODY_MAP_KEY.DIRECT_DEPOSITS,
  TRANSACTION_BODY_MAP_KEY.ACCOUNT_BALANCE_INTERVALS,
  TRANSACTION_BODY_MAP_KEY.STARTING_ACCOUNT_BALANCE_INTERVALS
]

export type TransactionBodyMapKey    = typeof TRANSACTION_BODY_MAP_KEY[keyof typeof TRANSACTION_BODY_MAP_KEY]

export const SUB_TRANSACTION_BODY_MAP_KEY = {
  INPUTS:                     CN0,
  OUTPUTS:                    CN1,
  // FEE:                     CN2,
  TTL:                        CN3,
  CERTIFICATES:               CN4,
  WITHDRAWALS:                CN5,
  // UPDATE:                  CN6,
  AUXILIARY_DATA_HASH:        CN7,
  VALIDITY_INTERVAL_START:    CN8,
  MINT:                       CN9,
  SCRIPT_DATA_HASH:           CN11,
  // COLLATERAL_INPUTS:       CN13,
  GUARDS:                     CN14,
  NETWORK_ID:                 CN15,
  // COLLATERAL_OUTPUT:       CN16,
  // TOTAL_COLLATERAL:        CN17,
  REFERENCE_INPUTS:           CN18,
  VOTING_PROCEDURES:          CN19,
  PROPOSAL_PROCEDURES:        CN20,
  CURRENT_TREASURY_VALUE:     CN21,
  TREASURY_DONATION:          CN22,
  REQUIRED_TOP_LEVEL_GUARDS:  CN24,
  DIRECT_DEPOSITS:            CN25,
  ACCOUNT_BALANCE_INTERVALS:  CN26
} as const

export const SUB_TRANSACTION_BODY_MAP_KEY_ORDER = [
  SUB_TRANSACTION_BODY_MAP_KEY.INPUTS,
  SUB_TRANSACTION_BODY_MAP_KEY.OUTPUTS,
  // No fee field in sub-transaction body
  SUB_TRANSACTION_BODY_MAP_KEY.TTL,
  SUB_TRANSACTION_BODY_MAP_KEY.CERTIFICATES,
  SUB_TRANSACTION_BODY_MAP_KEY.WITHDRAWALS,
  // No update field in sub-transaction body
  SUB_TRANSACTION_BODY_MAP_KEY.AUXILIARY_DATA_HASH,
  SUB_TRANSACTION_BODY_MAP_KEY.VALIDITY_INTERVAL_START,
  SUB_TRANSACTION_BODY_MAP_KEY.MINT,
  // 10 skipped key in alonzo.cddl
  SUB_TRANSACTION_BODY_MAP_KEY.SCRIPT_DATA_HASH,
  // 12 skipped key in alonzo.cddl
  // No collateral_inputs field in sub-transaction body
  SUB_TRANSACTION_BODY_MAP_KEY.GUARDS,
  SUB_TRANSACTION_BODY_MAP_KEY.NETWORK_ID,
  // No collateral_output field in sub-transaction body
  // No total_collateral field in sub-transaction body
  SUB_TRANSACTION_BODY_MAP_KEY.REFERENCE_INPUTS,
  SUB_TRANSACTION_BODY_MAP_KEY.VOTING_PROCEDURES,
  SUB_TRANSACTION_BODY_MAP_KEY.PROPOSAL_PROCEDURES,
  SUB_TRANSACTION_BODY_MAP_KEY.CURRENT_TREASURY_VALUE,
  SUB_TRANSACTION_BODY_MAP_KEY.TREASURY_DONATION,
  SUB_TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS,
  SUB_TRANSACTION_BODY_MAP_KEY.DIRECT_DEPOSITS,
  SUB_TRANSACTION_BODY_MAP_KEY.ACCOUNT_BALANCE_INTERVALS
]

export type SubTransactionBodyMapKey    = typeof SUB_TRANSACTION_BODY_MAP_KEY[keyof typeof SUB_TRANSACTION_BODY_MAP_KEY]

// transaction_id             = hash32
// transaction_input          = [transaction_id : transaction_id, index : uint .size 2]
export type EncodedTransactionInput     = [ EncodedTransactionId, UInt2 ] & EncodingInfo
export type EncodedTransactionInputSet  =
            [ EncodedTransactionInput ]
  | CborTag<[ EncodedTransactionInput ], typeof CBOR_TAG.TAG_258>

export const ADDRESS_TYPE               = {
  BASE_PAYMENT_KEY_STAKE_KEY:           0b0000,  // 0
  BASE_PAYMENT_SCRIPT_STAKE_KEY:        0b0001,  // 1
  BASE_PAYMENT_KEY_STAKE_SCRIPT:        0b0010,  // 2
  BASE_PAYMENT_SCRIPT_STAKE_SCRIPT:     0b0011,  // 3
  POINTER_KEY:                          0b0100,  // 4
  POINTER_SCRIPT:                       0b0101,  // 5
  ENTERPRISE_KEY:                       0b0110,  // 6
  ENTERPRISE_SCRIPT:                    0b0111,  // 7
  BYRON:                                0b1000,  // 8
  REWARD_KEY:                           0b1110,  // 14
  REWARD_SCRIPT:                        0b1111   // 15
} as const

export type AddressType                 = typeof ADDRESS_TYPE[keyof typeof ADDRESS_TYPE]

export const ADDRESS_KIND               = {
  BASE:                       'base',
  ENTERPRISE:                 'enterprise',
  REWARD:                     'reward',
  POINTER:                    'pointer',
  BYRON:                      'byron'
} as const

export type AddressKind                 = typeof ADDRESS_KIND[keyof typeof ADDRESS_KIND]

// ; address = bytes
// ;
// ; address format:
// ;   [ 8 bit header | payload ];
// ;
// ; shelley payment addresses:
// ;      bit 7: 0
// ;      bit 6: base/other
// ;      bit 5: pointer/enterprise [for base: stake cred is keyhash/scripthash]
// ;      bit 4: payment cred is keyhash/scripthash
// ;   bits 3-0: network id
// ;
// ; reward addresses:
// ;   bits 7-5: 111
// ;      bit 4: credential is keyhash/scripthash
// ;   bits 3-0: network id
// ;
// ; byron addresses:
// ;   bits 7-4: 1000
// ;
// ;      0000: base address: keyhash28,keyhash28
// ;      0001: base address: scripthash28,keyhash28
// ;      0010: base address: keyhash28,scripthash28
// ;      0011: base address: scripthash28,scripthash28
// ;      0100: pointer address: keyhash28, 3 variable length uint
// ;      0101: pointer address: scripthash28, 3 variable length uint
// ;      0110: enterprise address: keyhash28
// ;      0111: enterprise address: scripthash28
// ;      1000: byron address
// ;      1110: reward account: keyhash28
// ;      1111: reward account: scripthash28
// ; 1001-1101: future formats
export type EncodedAddress              = EncodedBytes
export type EncodedRewardAccount        = EncodedBytes

// asset_name                 = bytes .size (0 .. 32)
export type EncodedAssetName            = EncodedBytes

// Only two fields use tagged raw CBOR encoding:
// script_ref                 = #6.24(bytes .cbor script)
// data                       = #6.24(bytes .cbor plutus_data)
export type EncodedCborHex              = EncodedBytes
export type EncodedCborHexTag           = CborTag<EncodedCborHex, typeof CBOR_TAG.TAG_24>

// script_ref = #6.24(bytes .cbor script)
export type EncodedScriptCbor           = EncodedBytes
export type EncodedScriptCborTag        = CborTag<EncodedScriptCbor, typeof CBOR_TAG.TAG_24>

export type EncodedPlutusDataCbor       = EncodedBytes
export type EncodedPlutusDataCborTag    = CborTag<EncodedPlutusDataCbor, typeof CBOR_TAG.TAG_24>

// Until BABBAGE with uint:
// value                      = coin/ [coin, multiasset<uint>]
// From CONWAY with positive_coin:
// value                      = coin/ [coin, multiasset<positive_coin>]
// multiasset<a0>             = {* policy_id => {+ asset_name => a0}}
export type EncodedQuantity             = EncodedCoin | EncodedPositiveCoin | EncodedNonzeroInt64
export type EncodedAssetNameMap         = CborMap<EncodedAssetName, EncodedQuantity>
export type EncodedMultiasset           = CborMap<EncodedPolicyId, EncodedAssetNameMap>

// MARY, ALONZO, BABBAGE:
// mint = multiasset<int64> - including 0
// CONWAY:
// mint = {+ policy_id => {+ asset_name => nonzero_int64}} - (excludes 0, non-empty)
export type EncodedMint                 = CborMap<EncodedPolicyId, EncodedAssetNameMap>

// value                      = coin/ [coin, multiasset<positive_coin>]
export type EncodedValue                = EncodedCoin | [
  EncodedCoin,
  EncodedMultiasset
]

// Naming differs from CDDL for clarity:
// shelley_transaction_output = [address, amount : coin ]
// alonzo_transaction_output  = [address, amount : value, ? datum_hash: hash32]
export type EncodedTransactionOutputAlonzo = [
  EncodedAddress,
  EncodedValue,
  EncodedDatumHash?
]

export const DATUM            = {
  HASH:                       CN0,
  INLINE:                     CN1
} as const

// data                       = #6.24(bytes .cbor plutus_data)
// datum_option               = [0, hash32// 1, data]
export type EncodedDatumHashOption      = [ typeof DATUM.HASH,   EncodedDatumHash ]
export type EncodedDatumInlineOption    = [ typeof DATUM.INLINE, EncodedPlutusDataCborTag ]

export type EncodedDatum                =
    EncodedDatumHashOption
  | EncodedDatumInlineOption

export const OUTPUT_MAP_KEY    = {
  ADDRESS:                     CN0,
  VALUE:                       CN1,
  DATUM:                       CN2,
  SCRIPT_REF:                  CN3
} as const

// babbage_transaction_output =
// {   0 : address
// ,   1 : value
// , ? 2 : datum_option
// , ? 3 : script_ref
// }
export type EncodedTransactionOutputBabbage = [
  [ typeof OUTPUT_MAP_KEY.ADDRESS,    EncodedAddress ],
  [ typeof OUTPUT_MAP_KEY.VALUE,      EncodedValue ],
  [ typeof OUTPUT_MAP_KEY.DATUM,      EncodedDatum ]?,
  [ typeof OUTPUT_MAP_KEY.SCRIPT_REF, EncodedScriptCborTag ]?
]

// ; Both of the Alonzo and Babbage style TxOut formats are equally valid
// ; and can be used interchangeably
// transaction_output = alonzo_transaction_output/ babbage_transaction_output
export type EncodedTransactionOutput    =
    EncodedTransactionOutputAlonzo
  | EncodedTransactionOutputBabbage
export type EncodedTransactionOutputs   = CborArray<EncodedTransactionOutput>

export const CERTIFICATE_TYPE = {
  STAKE_REGISTRATION:                                          CN0,
  STAKE_DEREGISTRATION:                                        CN1,
  DELEGATION_TO_STAKE_POOL_CERT:                               CN2,
  POOL_REGISTRATION:                                           CN3,
  POOL_RETIREMENT:                                             CN4,
  GENESIS_KEY_DELEGATION:                                      CN5,
  MIR_CERT:                                                    CN6,
  ACCOUNT_REGISTRATION_DEPOSIT_CERT:                           CN7,
  ACCOUNT_UNREGISTRATION_DEPOSIT_CERT:                         CN8,
  DELEGATION_TO_DREP_CERT:                                     CN9,
  DELEGATION_TO_STAKE_POOL_AND_DREP_CERT:                      CN10,
  ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT:          CN11,
  ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT:                CN12,
  ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT: CN13,
  COMMITTEE_AUTHORIZATION_CERT:                                CN14,
  COMMITTEE_RESIGNATION_CERT:                                  CN15,
  DREP_REGISTRATION_CERT:                                      CN16,
  DREP_UNREGISTRATION_CERT:                                    CN17,
  DREP_UPDATE_CERT:                                            CN18
} as const

export type CertificateType                 = typeof CERTIFICATE_TYPE[keyof typeof CERTIFICATE_TYPE]

// stake_credential           = credential
// ; This certificate will be deprecated in a future era
// account_registration_cert  = (0, stake_credential)
export type EncodedStakeCredential          = EncodedCredential
export type EncodedStakeRegistrationCert    = [ typeof CERTIFICATE_TYPE.STAKE_REGISTRATION, EncodedCredential ]

// ; This certificate will be deprecated in a future era
// account_unregistration_cert = (1, stake_credential)
export type EncodedStakeDeregistrationCert  = [ typeof CERTIFICATE_TYPE.STAKE_DEREGISTRATION, EncodedCredential ]

// delegation_to_stake_pool_cert = (2, stake_credential, pool_keyhash)
export type EncodedDelegationToStakePoolCert = [
  typeof CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_CERT,
  EncodedStakeCredential,
  EncodedPoolKeyHash
]

export const RELAY_TYPE       = {
  SINGLE_HOST_ADDR:           CN0,
  SINGLE_HOST_NAME:           CN1,
  MULTI_HOST_NAME:            CN2
} as const

// port                       = uint .le 65535
// ipv4                       = bytes .size 4
// ipv6                       = bytes .size 16
// single_host_addr           = (0, port/ nil, ipv4/ nil, ipv6/ nil)
export type EncodedPort                 = UInt4
export type EncodedIPv4                 = EncodedBytes
export type EncodedIPv6                 = EncodedBytes
export type EncodedSingleHostAddr       = [
  typeof RELAY_TYPE.SINGLE_HOST_ADDR,
  EncodedPort | null,
  EncodedIPv4 | null,
  EncodedIPv6 | null
]

// ; dns_name: An A or AAAA DNS record
// single_host_name           = (1, port/ nil, dns_name)
export type EncodedSingleHostName       = [
  typeof RELAY_TYPE.SINGLE_HOST_NAME,
  EncodedPort | null,
  EncodedDNSName
]

// ; dns_name: An SRV DNS record
// multi_host_name            = (2, dns_name)
export type EncodedMultiHostName        = [
  typeof RELAY_TYPE.MULTI_HOST_NAME,
  EncodedDNSName
]

// relay                      = [single_host_addr// single_host_name// multi_host_name]
export type EncodedRelay                =
    EncodedSingleHostAddr
  | EncodedSingleHostName
  | EncodedMultiHostName

// pool_params =
//   ( operator       : pool_keyhash
//   , vrf_keyhash    : vrf_keyhash
//   , pledge         : coin
//   , cost           : coin
//   , margin         : unit_interval
//   , reward_account : reward_account
//   , pool_owners    : set<addr_keyhash>
//   , relays         : [* relay]
//   , pool_metadata  : pool_metadata/ nil
//   )
// pool_registration_cert     = (3, pool_params)
export type EncodedPoolOwnersSet        =
            [ EncodedAddrKeyHash ]
  | CborTag<[ EncodedAddrKeyHash ], typeof CBOR_TAG.TAG_258>

export type EncodedLegacyPoolRegistrationCert = [
  typeof CERTIFICATE_TYPE.POOL_REGISTRATION,
  EncodedPoolKeyHash,                   // operator
  EncodedVRFKeyHash,                    // vrf_keyhash
  EncodedCoin,                          // pledge
  EncodedCoin,                          // cost
  EncodedUnitIntervalTag,               // margin
  EncodedRewardAccount,                 // reward_account
  EncodedPoolOwnersSet,                 // pool_owners
  CborArray<EncodedRelay>,              // relays
  EncodedPoolMetadata | null            // pool_metadata
]

export type EncodedPoolRegistrationCert = EncodedLegacyPoolRegistrationCert | [
  typeof CERTIFICATE_TYPE.POOL_REGISTRATION,
  EncodedPoolKeyHash,                   // operator
  EncodedVRFKeyHash,                    // vrf_keyhash
  EncodedBLSKey | null,                 // bls_key / nil
  EncodedCoin,                          // pledge
  EncodedCoin,                          // cost
  EncodedUnitIntervalTag,               // margin
  EncodedRewardAccount,                 // reward_account
  EncodedPoolOwnersSet,                 // pool_owners
  CborArray<EncodedRelay>,              // relays
  EncodedPoolMetadata | null            // pool_metadata
]

// pool_retirement_cert       = (4, pool_keyhash, epoch)
export type EncodedPoolRetirementCert       = [ typeof CERTIFICATE_TYPE.POOL_RETIREMENT, EncodedPoolKeyHash, EpochNo ]

// genesis_key_delegation     = (5, genesis_hash, genesis_delegate_hash, vrf_keyhash)
export type EncodedGenesisKeyDelegationCert = [ typeof CERTIFICATE_TYPE.GENESIS_KEY_DELEGATION, EncodedGenesisHash, EncodedGenesisDelegateHash, EncodedVRFKeyHash ]

export const MIR_POT_TYPE     = {
  RESERVES:                   CN0,
  TREASURY:                   CN1
} as const

export type MIRPotType        = typeof MIR_POT_TYPE[ keyof typeof MIR_POT_TYPE ]

// ; The first field determines where the funds are drawn from.
// ;   0 denotes the reserves,
// ;   1 denotes the treasury.
// ; If the second field is a map, funds are moved to stake credentials.
// ; Otherwise, the funds are given to the other accounting pot.
// ; NOTE:
// ;   This has been safely backported to Shelley from Alonzo.
// move_instantaneous_reward = [0/ 1, {* stake_credential => delta_coin}/ coin]
export type EncodedMIRWithdrawalMap     = CborMap<EncodedStakeCredential, EncodedDeltaCoin>
export type EncodedMIR                  =
    [ MIRPotType, EncodedCoin ]             // move from one pot to the other
  | [ MIRPotType, EncodedMIRWithdrawalMap ] // move from either pot to stake credentials or the other way around

// move_instantaneous_rewards_cert = (6, move_instantaneous_reward)
export type EncodedMIRCert              = [ typeof CERTIFICATE_TYPE.MIR_CERT, EncodedMIR ]

// account_registration_deposit_cert = (7, stake_credential, coin)
export type EncodedAccountRegistrationDepositCert = [
  typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DEPOSIT_CERT,
  EncodedStakeCredential,
  EncodedCoin
]

// account_unregistration_deposit_cert = (8, stake_credential, coin)
export type EncodedAccountUnregistrationDepositCert = [
  typeof CERTIFICATE_TYPE.ACCOUNT_UNREGISTRATION_DEPOSIT_CERT,
  EncodedStakeCredential,
  EncodedCoin
]

export const DREP_TYPE        = {
  KEY_HASH:                   CN0,
  SCRIPT_HASH:                CN1,
  ABSTAIN:                    CN2,
  NO_CONFIDENCE:              CN3
} as const

export type DRepHashType      = typeof DREP_TYPE.KEY_HASH | typeof DREP_TYPE.SCRIPT_HASH
export type DRepDefaultOption = typeof DREP_TYPE.ABSTAIN  | typeof DREP_TYPE.NO_CONFIDENCE
export type DRepType          = DRepHashType | DRepDefaultOption

// drep = [0, addr_keyhash// 1, script_hash// 2// 3]
export type EncodedDrep                 =
  | [ typeof DREP_TYPE.KEY_HASH,    EncodedAddrKeyHash ]
  | [ typeof DREP_TYPE.SCRIPT_HASH, EncodedScriptHash ]
  | [ typeof DREP_TYPE.ABSTAIN ]
  | [ typeof DREP_TYPE.NO_CONFIDENCE ]

// delegation_to_drep_cert =
//   (9, stake_credential, drep)
export type EncodedDelegationToDRepCert = [
  typeof CERTIFICATE_TYPE.DELEGATION_TO_DREP_CERT,
  EncodedStakeCredential,
  EncodedDrep
]

// delegation_to_stake_pool_and_drep_cert =
//   (10, stake_credential, pool_keyhash, drep)
export type EncodedDelegationToStakePoolAndDRepCert = [
  typeof CERTIFICATE_TYPE.DELEGATION_TO_STAKE_POOL_AND_DREP_CERT,
  EncodedStakeCredential,
  EncodedPoolKeyHash,
  EncodedDrep
]

// account_registration_delegation_to_stake_pool_cert =
//   (11, stake_credential, pool_keyhash, coin)
export type EncodedAccountRegistrationDelegationToStakePoolCert = [
  typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_CERT,
  EncodedStakeCredential,
  EncodedPoolKeyHash,
  EncodedCoin
]

// account_registration_delegation_to_drep_cert =
//   (12, stake_credential, drep, coin)
export type EncodedAccountRegistrationDelegationToDRepCert = [
  typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_DREP_CERT,
  EncodedStakeCredential,
  EncodedDrep,
  EncodedCoin
]

// account_registration_delegation_to_stake_pool_and_drep_cert =
//   (13, stake_credential, pool_keyhash, drep, coin)
export type EncodedAccountRegistrationDelegationToStakePoolAndDRepCert = [
  typeof CERTIFICATE_TYPE.ACCOUNT_REGISTRATION_DELEGATION_TO_STAKE_POOL_AND_DREP_CERT,
  EncodedStakeCredential,
  EncodedPoolKeyHash,
  EncodedDrep,
  EncodedCoin
]

// ; Authorize committee hot key for cold key
// committee_authorization_cert =
//   (14, committee_cold_credential, committee_hot_credential)
export type EncodedCommitteeColdCredential    = EncodedCredential
export type EncodedCommitteeHotCredential     = EncodedCredential
export type EncodedCommitteeAuthorizationCert = [
  typeof CERTIFICATE_TYPE.COMMITTEE_AUTHORIZATION_CERT,
  EncodedCommitteeColdCredential,
  EncodedCommitteeHotCredential
]

// ; Resign from committee with cold key
// committee_resignation_cert = (15, committee_cold_credential, anchor/ nil)
export type EncodedCommitteeResignationCert = [
  typeof CERTIFICATE_TYPE.COMMITTEE_RESIGNATION_CERT,
  EncodedCommitteeColdCredential,
  EncodedAnchor | null
]

// drep_registration_cert = (16, drep_credential, coin, anchor/ nil)
export type EncodedDrepCredential       = EncodedCredential
export type EncodedDrepRegistrationCert = [
  typeof CERTIFICATE_TYPE.DREP_REGISTRATION_CERT,
  EncodedDrepCredential,
  EncodedCoin,
  EncodedAnchor | null
]

// drep_unregistration_cert = (17, drep_credential, coin)
export type EncodedDrepUnregistrationCert = [
  typeof CERTIFICATE_TYPE.DREP_UNREGISTRATION_CERT,
  EncodedDrepCredential,
  EncodedCoin
]

// drep_update_cert = (18, drep_credential, anchor/ nil)
export type EncodedDrepUpdateCert       = [
  typeof CERTIFICATE_TYPE.DREP_UPDATE_CERT,
  EncodedDrepCredential,
  EncodedAnchor | null
]

// certificate =
//   [  account_registration_cert
//   // account_unregistration_cert
//   // delegation_to_stake_pool_cert
//   // pool_registration_cert
//   // pool_retirement_cert
//   // account_registration_deposit_cert
//   // account_unregistration_deposit_cert
//   // delegation_to_drep_cert
//   // delegation_to_stake_pool_and_drep_cert
//   // account_registration_delegation_to_stake_pool_cert
//   // account_registration_delegation_to_drep_cert
//   // account_registration_delegation_to_stake_pool_and_drep_cert
//   // committee_authorization_cert
//   // committee_resignation_cert
//   // drep_registration_cert
//   // drep_unregistration_cert
//   // drep_update_cert
//   ]
export type EncodedCertificate          =
    EncodedStakeRegistrationCert
  | EncodedStakeDeregistrationCert
  | EncodedDelegationToStakePoolCert
  | EncodedPoolRegistrationCert
  | EncodedPoolRetirementCert
  | EncodedGenesisKeyDelegationCert
  | EncodedMIRCert
  | EncodedAccountRegistrationDepositCert
  | EncodedAccountUnregistrationDepositCert
  | EncodedDelegationToDRepCert
  | EncodedDelegationToStakePoolAndDRepCert
  | EncodedAccountRegistrationDelegationToStakePoolCert
  | EncodedAccountRegistrationDelegationToDRepCert
  | EncodedAccountRegistrationDelegationToStakePoolAndDRepCert
  | EncodedCommitteeAuthorizationCert
  | EncodedCommitteeResignationCert
  | EncodedDrepRegistrationCert
  | EncodedDrepUnregistrationCert
  | EncodedDrepUpdateCert

// certificates = nonempty_oset<certificate>
export type EncodedCertificateSet       =
  |         [ EncodedCertificate ]
  | CborTag<[ EncodedCertificate ], typeof CBOR_TAG.TAG_258>

// withdrawals                = {* reward_account => coin}
// CONWAY changes to non-empty map:
// withdrawals                = {+ reward_account => coin}
export type EncodedWithdrawals          = CborMap<EncodedRewardAccount, EncodedCoin>

// direct_deposits = {+ reward_account => coin}
export type EncodedDirectDeposits       = EncodedWithdrawals

// required_top_level_guards = {+ credential => plutus_data/ nil}
export type EncodedRequiredTopLevelGuards = CborMap<EncodedCredential, EncodedPlutusData | null>

// account_balance_interval =
//     [ inclusive_lower_bound : coin,       exclusive_upper_bound : coin / nil ]
//   / [ inclusive_lower_bound : coin / nil, exclusive_upper_bound : coin       ]
//   / coin
export type EncodedAccountBalanceInterval =
    [ EncodedCoin, EncodedCoin | null ]
  | [ null, EncodedCoin ]
  | EncodedCoin

// account_balance_intervals = {+ reward_account => account_balance_interval}
// starting_account_balance_intervals = {+ reward_account => account_balance_interval}
export type EncodedAccountBalanceIntervals = CborMap<EncodedRewardAccount, EncodedAccountBalanceInterval>

// proposed_protocol_parameter_updates = {* genesis_hash => protocol_param_update}
export type EncodedProposedProtocolParameterUpdates = CborMap<EncodedGenesisHash, EncodedProtocolParamUpdate >

// update                     = [proposed_protocol_parameter_updates, epoch]
export type EncodedUpdate               = [ EncodedProposedProtocolParameterUpdates, EpochNo ]

// nonempty_set<a0>           = #6.258([+ a0])/ [+ a0]
// nonempty_oset<a0>          = #6.258([+ a0])/ [+ a0]
// required_signers           = [* addr_keyhash]
// required_signers           = nonempty_set<addr_keyhash>
// guards                     = nonempty_set<addr_keyhash>/ nonempty_oset<credential>
export type EncodedGuards               =
            [ EncodedAddrKeyHash ]
  | CborTag<[ EncodedAddrKeyHash ], typeof CBOR_TAG.TAG_258>
  |         [ EncodedCredential  ]
  | CborTag<[ EncodedCredential  ], typeof CBOR_TAG.TAG_258>

// voter =
//   [  0, addr_keyhash (cc hot)
//   // 1, script_hash  (cc hot)
//   // 2, addr_keyhash (drep)
//   // 3, script_hash  (drep)
//   // 4, pool_keyhash (staking pool)
//   ]
export const VOTER_TYPE      = {
  CONSTITUTIONAL_COMMITTEE_HOT_KEY_HASH:    CN0,
  CONSTITUTIONAL_COMMITTEE_HOT_SCRIPT_HASH: CN1,
  DREP_KEY_HASH:                            CN2,
  DREP_SCRIPT_HASH:                         CN3,
  STAKING_POOL_KEY_HASH:                    CN4
} as const

export type VoterType         = typeof VOTER_TYPE[keyof typeof VOTER_TYPE]

export type EncodedVoter      =
    [ typeof VOTER_TYPE.CONSTITUTIONAL_COMMITTEE_HOT_KEY_HASH,    EncodedAddrKeyHash ]
  | [ typeof VOTER_TYPE.CONSTITUTIONAL_COMMITTEE_HOT_SCRIPT_HASH, EncodedScriptHash  ]
  | [ typeof VOTER_TYPE.DREP_KEY_HASH,                            EncodedAddrKeyHash ]
  | [ typeof VOTER_TYPE.DREP_SCRIPT_HASH,                         EncodedScriptHash  ]
  | [ typeof VOTER_TYPE.STAKING_POOL_KEY_HASH,                    EncodedPoolKeyHash ]

// gov_action_id =
//   [transaction_id : transaction_id, gov_action_index : uint .size 2]
export type EncodedGovActionId = [ EncodedTransactionId, UInt2 ]

// vote = 0 .. 2
export const VOTE_TYPE        = {
  NO:                         CN0,
  YES:                        CN1,
  ABSTAIN:                    CN2
} as const

export type VoteType          = typeof VOTE_TYPE[keyof typeof VOTE_TYPE]

// voting_procedure           = [vote, anchor/ nil]
export type EncodedVotingProcedure    = [ typeof VOTE_TYPE[keyof typeof VOTE_TYPE], EncodedAnchor | null ]

// voting_procedures          = {+ voter => {+ gov_action_id => voting_procedure}}
export type EncodedVotingProcedures    = CborMap<
  EncodedVoter,
  CborMap<EncodedGovActionId, EncodedVotingProcedure>
>

export const PROTOCOL_PARAM_UPDATE_MAP_KEY = {
  MIN_FEE_A:                          CN0,
  MIN_FEE_B:                          CN1,
  MAX_BLOCK_BODY_SIZE:                CN2,
  MAX_TRANSACTION_SIZE:               CN3,
  MAX_BLOCK_HEADER_SIZE:              CN4,
  KEY_DEPOSIT:                        CN5,
  POOL_DEPOSIT:                       CN6,
  EPOCH_INTERVAL:                     CN7,
  N_OPT:                              CN8,
  POOL_PLEDGE_INFLUENCE:              CN9,
  EXPANSION_RATE:                     CN10,
  TREASURY_GROWTH_RATE:               CN11,
  DECENTRALIZATION_CONSTANT:          CN12,
  EXTRA_ENTROPY:                      CN13,
  PROTOCOL_VERSION:                   CN14,
  MIN_UTXO_VALUE:                     CN15,
  MIN_POOL_COST:                      CN16,
  COIN_PER_UTXO_BYTE:                 CN17,
  COST_MODELS:                        CN18,
  EX_UNIT_PRICES:                     CN19,
  MAX_TX_EX_UNITS:                    CN20,
  MAX_BLOCK_EX_UNITS:                 CN21,
  MAX_VALUE_SIZE:                     CN22,
  COLLATERAL_PERCENTAGE:              CN23,
  MAX_COLLATERAL_INPUTS:              CN24,
  POOL_VOTING_THRESHOLDS:             CN25,
  DREP_VOTING_THRESHOLDS:             CN26,
  MIN_COMMITTEE_SIZE:                 CN27,
  COMMITTEE_TERM_LIMIT:               CN28,
  GOVERNANCE_ACTION_VALIDITY_PERIOD:  CN29,
  GOVERNANCE_ACTION_DEPOSIT:          CN30,
  DREP_DEPOSIT:                       CN31,
  DREP_INACTIVITY_PERIOD:             CN32,
  MIN_FEE_REF_SCRIPT_COST_PER_BYTE:   CN33,
  MAX_REF_SCRIPT_SIZE_PER_BLOCK:      CN34,
  MAX_REF_SCRIPT_SIZE_PER_TX:         CN35,
  REF_SCRIPT_COST_STRIDE:             CN36,
  REF_SCRIPT_COST_MULTIPLIER:         CN37,
  MAX_PLEDGE_LEVERAGE:                CN38,
  MIN_POOL_MARGIN:                    CN39,
  LEIOS_ANNOUNCEMENT_PERIOD_LENGTH:   CN40,
  LEIOS_VOTE_PERIOD_LENGTH:           CN41,
  LEIOS_DIFFUSION_PERIOD_LENGTH:      CN42,
  LEIOS_COMMITTEE_SIZE:               CN43,
  LEIOS_QUORUM_STAKE_THRESHOLD:       CN44,
  MAX_ENDORSER_BLOCK_REFERENCES_SIZE: CN45,
  MAX_ENDORSER_BLOCK_TXS_SIZE:        CN46,
  MAX_ENDORSER_BLOCK_EX_UNITS:        CN47,
  MAX_REF_SCRIPT_SIZE_PER_ENDORSER_BLOCK: CN48,
  PERAS_MIN_CANDIDATE_BLOCK_AGE:      CN49,
  PERAS_HEALING_FACTOR:               CN50,
  PERAS_CERT_BOOST:                   CN51,
  PERAS_TARGET_COMMITTEE_SIZE:        CN52,
  PERAS_BOOTSTRAP_ROUND:              CN53,
  PERAS_QUORUM_THRESHOLD_SAFETY_MARGIN: CN54,
  REF_INPUTS_COST_PER_MULTI_ASSET_BYTE: CN55,
  REF_INPUTS_COST_PER_DATUM_BYTE:     CN56
} as const

export type ProtocolParamUpdateMapKey = typeof PROTOCOL_PARAM_UPDATE_MAP_KEY[keyof typeof PROTOCOL_PARAM_UPDATE_MAP_KEY]

// nonce                      = [0// 1, bytes .size 32]
export type EncodedNonce                = [ typeof NONCE_TYPE.NONE ] | [ typeof NONCE_TYPE.NONCE, EncodedHash32 ]

export const COST_MODEL_LANGUAGE = {
  PLUTUS_V1:                    CN0,
  PLUTUS_V2:                    CN1,
  PLUTUS_V3:                    CN2
} as const

// ALONZO:
// ; NOTE: NEW
// ;   The keys to the cost model map are not present in the serialization.
// ;   The values in the serialization are assumed to be ordered
// ;   lexicographically by their correpsonding key value.
// ;   See Plutus' `ParamName` for parameter ordering
// cost_models = {* language => [166*166 int64]}
export type EncodedCostModelsAlonzo     = CborMap<typeof COST_MODEL_LANGUAGE.PLUTUS_V1, CborArray<EncodedInt64>>

// BABBAGE:
// ; 0: Plutus v1
// ; 1: Plutus v2
// cost_models = {? 0 : [166*166 int64], ? 1 : [175*175 int64]}
export type EncodedCostModelsBabbage    = [
  [ typeof COST_MODEL_LANGUAGE.PLUTUS_V1, CborArray<EncodedInt64> ]?,
  [ typeof COST_MODEL_LANGUAGE.PLUTUS_V2, CborArray<EncodedInt64> ]?
]

// ; The format for cost_models is flexible enough to allow adding
// ; Plutus built-ins and language versions in the future.
// ;
// ; Plutus v1: only 166 integers are used, but more are accepted (and ignored)
// ; Plutus v2: only 175 integers are used, but more are accepted (and ignored)
// ; Plutus v3: only 223 integers are used, but more are accepted (and ignored)
// ;
// ; Any 8-bit unsigned number can be used as a key.
// cost_models = {* 0 => [166*166 int64]}
// cost_models = {? 0 : [166*166 int64], ? 1 : [175*175 int64]}
// cost_models = {? 0 : [* int64], ? 1 : [* int64], ? 2 : [* int64], * 3 .. 255 => [* int64]}
export type EncodedCostModels           =
    EncodedCostModelsAlonzo
  | EncodedCostModelsBabbage
  | [
      [ typeof COST_MODEL_LANGUAGE.PLUTUS_V1, CborArray<EncodedInt64> ]?,
      [ typeof COST_MODEL_LANGUAGE.PLUTUS_V2, CborArray<EncodedInt64> ]?,
      [ typeof COST_MODEL_LANGUAGE.PLUTUS_V3, CborArray<EncodedInt64> ]?,
      ...Array<[ EncodedUInt, CborArray<EncodedInt64> ]>
    ]


// ex_unit_prices =
//   [mem_price : nonnegative_interval, step_price : nonnegative_interval]
export type EncodedExUnitPrices         = [
  EncodedNonnegativeIntervalTag,
  EncodedNonnegativeIntervalTag
]

// pool_voting_thresholds =
//   [ unit_interval ; motion no confidence
//   , unit_interval ; committee normal
//   , unit_interval ; committee no confidence
//   , unit_interval ; hard fork initiation
//   , unit_interval ; security relevant parameter voting threshold
//   ]
export type EncodedPoolVotingThresholds = [
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag
]

// drep_voting_thresholds =
//   [ unit_interval ; motion no confidence
//   , unit_interval ; committee normal
//   , unit_interval ; committee no confidence
//   , unit_interval ; update constitution
//   , unit_interval ; hard fork initiation
//   , unit_interval ; PP network group
//   , unit_interval ; PP economic group
//   , unit_interval ; PP technical group
//   , unit_interval ; PP governance group
//   , unit_interval ; treasury withdrawal
//   ]
export type EncodedDrepVotingThresholds = [
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag,
  EncodedUnitIntervalTag
]

// protocol_param_update =
//   { ? 0  : coin                   ; minfeeA
//   , ? 1  : coin                   ; minfeeB
//   , ? 2  : uint .size 4           ; max block body size
//   , ? 3  : uint .size 4           ; max transaction size
//   , ? 4  : uint .size 2           ; max block header size
//   , ? 5  : coin                   ; key deposit
//   , ? 6  : coin                   ; pool deposit
//   , ? 7  : epoch_interval         ; maximum epoch
//   , ? 8  : uint .size 2           ; n_opt: desired number of stake pools
//   , ? 9  : nonnegative_interval   ; pool pledge influence
//   , ? 10 : unit_interval          ; expansion rate
//   , ? 11 : unit_interval          ; treasury growth rate
//   , ? 12 : unit_interval          ; decentralization constant  // Removed in BABBAGE
//   , ? 13 : nonce                  ; extra entropy              // Removed in BABBAGE
//   , ? 14 : [protocol_version]     ; protocol version           // Removed in CONWAY
//   , ? 15 : coin                   ; min utxo value             // Removed in ALONZO
//   , ? 16 : coin                   ; min pool cost
//   , ? 17 : coin                   ; coin per utxo byte
//   , ? 18 : cost_models            ; cost models for script languages
//   , ? 19 : ex_unit_prices         ; execution costs
//   , ? 20 : ex_units               ; max tx ex units
//   , ? 21 : ex_units               ; max block ex units
//   , ? 22 : uint .size 4           ; max value size
//   , ? 23 : uint .size 2           ; collateral percentage
//   , ? 24 : uint .size 2           ; max collateral inputs
//   , ? 25 : pool_voting_thresholds ; pool voting thresholds
//   , ? 26 : drep_voting_thresholds ; drep voting thresholds
//   , ? 27 : uint .size 2           ; min committee size
//   , ? 28 : epoch_interval         ; committee term limit
//   , ? 29 : epoch_interval         ; goveranance action validity period
//   , ? 30 : coin                   ; governance action deposit
//   , ? 31 : coin                   ; drep deposit
//   , ? 32 : epoch_interval         ; drep inactivity period
//   , ? 33 : nonnegative_interval   ; minfee refscriptcoinperbyte
//   , ? 34 : uint .size 4           ; max refScript size per block
//   , ? 35 : uint .size 4           ; max refScript size per tx
//   , ? 36 : positive_word32        ; refScript cost stride
//   , ? 37 : positive_interval      ; refScript cost multiplier
//   , ? 38 : max_pledge_leverage    ; max pledge leverage
//   , ? 39 : unit_interval          ; min pool margin
//   , ? 40 : uint .size 4           ; leios announcement period length in ms
//   , ? 41 : uint .size 4           ; leios vote period length in ms
//   , ? 42 : uint .size 4           ; leios diffusion period length in ms
//   , ? 43 : uint .size 2           ; leios committee size
//   , ? 44 : unit_interval          ; leios quorum stake threshold
//   , ? 45 : uint .size 4           ; max endorser block references size
//   , ? 46 : uint .size 4           ; max endorser block txs size
//   , ? 47 : ex_units               ; max endorser block ex units
//   , ? 48 : uint .size 4           ; max ref script size per endorser block
//   , ? 49 : slot_interval          ; peras minimum candidate block age in slots
//   , ? 50 : positive_interval      ; peras healing factor
//   , ? 51 : uint .size 2           ; peras certificate boost
//   , ? 52 : uint .size 2           ; peras target committee size
//   , ? 53 : nil/ uint .size 4      ; peras bootstrap round
//   , ? 54 : unit_interval          ; peras quorum threshold safety margin
//   , ? 55 : coin                   ; minfee per multi-asset policy id in reference inputs
//   , ? 56 : coin                   ; minfee per datum byte in reference inputs
// }
export type EncodedProtocolParamUpdate = [
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_FEE_A,                               EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_FEE_B,                               EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_BLOCK_BODY_SIZE,                     UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_TRANSACTION_SIZE,                    UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_BLOCK_HEADER_SIZE,                   UInt2 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.KEY_DEPOSIT,                             EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.POOL_DEPOSIT,                            EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.EPOCH_INTERVAL,                          EpochInterval ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.N_OPT,                                   UInt2 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.POOL_PLEDGE_INFLUENCE,                   EncodedNonnegativeIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.EXPANSION_RATE,                          EncodedUnitIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.TREASURY_GROWTH_RATE,                    EncodedUnitIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.DECENTRALIZATION_CONSTANT,               EncodedUnitIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.EXTRA_ENTROPY,                           EncodedNonce ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.PROTOCOL_VERSION,                        EncodedProtocolVersion ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_UTXO_VALUE,                          EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_POOL_COST,                           EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.COIN_PER_UTXO_BYTE,                      EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.COST_MODELS,                             EncodedCostModels ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.EX_UNIT_PRICES,                          EncodedExUnitPrices ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_TX_EX_UNITS,                         EncodedExUnits ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_BLOCK_EX_UNITS,                      EncodedExUnits ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_VALUE_SIZE,                          UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.COLLATERAL_PERCENTAGE,                   UInt2 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_COLLATERAL_INPUTS,                   UInt2 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.POOL_VOTING_THRESHOLDS,                  EncodedPoolVotingThresholds ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.DREP_VOTING_THRESHOLDS,                  EncodedDrepVotingThresholds ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_COMMITTEE_SIZE,                      UInt2 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.COMMITTEE_TERM_LIMIT,                    EpochInterval ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.GOVERNANCE_ACTION_VALIDITY_PERIOD,       EpochInterval ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.GOVERNANCE_ACTION_DEPOSIT,               EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.DREP_DEPOSIT,                            EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.DREP_INACTIVITY_PERIOD,                  EpochInterval ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_FEE_REF_SCRIPT_COST_PER_BYTE,        EncodedNonnegativeIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_REF_SCRIPT_SIZE_PER_BLOCK,           UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_REF_SCRIPT_SIZE_PER_TX,              UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_SCRIPT_COST_STRIDE,                  EncodedPositiveWord32 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_SCRIPT_COST_MULTIPLIER,              EncodedPositiveIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_PLEDGE_LEVERAGE,                     EncodedNonnegativeIntervalTag | null ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MIN_POOL_MARGIN,                         EncodedUnitIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_ANNOUNCEMENT_PERIOD_LENGTH,        UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_VOTE_PERIOD_LENGTH,                UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_DIFFUSION_PERIOD_LENGTH,           UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_COMMITTEE_SIZE,                    UInt2 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.LEIOS_QUORUM_STAKE_THRESHOLD,            EncodedUnitIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_ENDORSER_BLOCK_REFERENCES_SIZE,      UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_ENDORSER_BLOCK_TXS_SIZE,             UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_ENDORSER_BLOCK_EX_UNITS,             EncodedExUnits ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.MAX_REF_SCRIPT_SIZE_PER_ENDORSER_BLOCK,  UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_MIN_CANDIDATE_BLOCK_AGE,           UInt4 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_HEALING_FACTOR,                    EncodedPositiveIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_CERT_BOOST,                        UInt2 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_TARGET_COMMITTEE_SIZE,             UInt2 ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_BOOTSTRAP_ROUND,                   UInt4 | null ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.PERAS_QUORUM_THRESHOLD_SAFETY_MARGIN,    EncodedUnitIntervalTag ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_INPUTS_COST_PER_MULTI_ASSET_BYTE,    EncodedCoin ]?,
  [ typeof PROTOCOL_PARAM_UPDATE_MAP_KEY.REF_INPUTS_COST_PER_DATUM_BYTE,          EncodedCoin ]?
]

export const GOV_ACTION_TYPE  = {
  PARAMETER_CHANGE:           CN0,
  HARD_FORK_INITIATION:       CN1,
  TREASURY_WITHDRAWALS:       CN2,
  NO_CONFIDENCE:              CN3,
  UPDATE_COMMITTEE:           CN4,
  NEW_CONSTITUTION:           CN5,
  INFO_ACTION:                CN6
} as const

export type GovActionType     = typeof GOV_ACTION_TYPE[ keyof typeof GOV_ACTION_TYPE ]

// parameter_change_action    = (0, gov_action_id/ nil, protocol_param_update, guardrails_script_hash/ nil)
export type EncodedParameterChangeAction = [
  typeof GOV_ACTION_TYPE.PARAMETER_CHANGE,
  EncodedGovActionId | null,
  EncodedProtocolParamUpdate,
  EncodedGuardrailsScriptHash | null
]

// hard_fork_initiation_action = (1, gov_action_id/ nil, protocol_version)
export type EncodedHardForkInitiationAction = [
  typeof GOV_ACTION_TYPE.HARD_FORK_INITIATION,
  EncodedGovActionId | null,
  EncodedProtocolVersion
]

// treasury_withdrawals_action = (2, {* reward_account => coin}, guardrails_script_hash/ nil)
export type EncodedTreasuryWithdrawalsAction = [
  typeof GOV_ACTION_TYPE.TREASURY_WITHDRAWALS,
  EncodedWithdrawals,
  EncodedGuardrailsScriptHash | null
]

// no_confidence              = (3, gov_action_id/ nil)
export type EncodedNoConfidenceAction = [
  typeof GOV_ACTION_TYPE.NO_CONFIDENCE,
  EncodedGovActionId | null
]

// update_committee =
//   ( 4
//   , gov_action_id/ nil
//   , set<committee_cold_credential>
//   , {* committee_cold_credential => epoch}
//   , unit_interval
//   )
export type EncodedMembersToRemoveSet   =
            CborArray<EncodedCommitteeColdCredential>
  | CborTag<CborArray<EncodedCommitteeColdCredential>, typeof CBOR_TAG.TAG_258>

export type EncodedMembersToAdd         = CborMap<EncodedCommitteeColdCredential, EpochNo>
export type EncodedUpdateCommitteeAction = [
  typeof GOV_ACTION_TYPE.UPDATE_COMMITTEE,
  EncodedGovActionId | null,
  EncodedMembersToRemoveSet,
  EncodedMembersToAdd,
  EncodedUnitIntervalTag
]

// constitution               = [anchor, script_hash/ nil]
// new_constitution           = (5, gov_action_id/ nil, constitution)
export type EncodedConstitution            = [ EncodedAnchor, EncodedScriptHash | null ]
export type EncodedNewConstitutionAction   = [
  typeof GOV_ACTION_TYPE.NEW_CONSTITUTION,
  EncodedGovActionId | null,
  EncodedConstitution
]

// info_action                = 6
export type EncodedInfoAction              = [ typeof GOV_ACTION_TYPE.INFO_ACTION ]

// gov_action =
//   [  parameter_change_action
//   // hard_fork_initiation_action
//   // treasury_withdrawals_action
//   // no_confidence
//   // update_committee
//   // new_constitution
//   // info_action
//   ]
export type EncodedGovAction            =
    EncodedParameterChangeAction
  | EncodedHardForkInitiationAction
  | EncodedTreasuryWithdrawalsAction
  | EncodedNoConfidenceAction
  | EncodedUpdateCommitteeAction
  | EncodedNewConstitutionAction
  | EncodedInfoAction

//proposal_procedure =
//  [deposit : coin, reward_account, gov_action, anchor]
export type EncodedProposalProcedure   = [ EncodedCoin, EncodedRewardAccount, EncodedGovAction, EncodedAnchor ]

// proposal_procedures        = nonempty_oset<proposal_procedure>
export type EncodedProposalProcedures  =
  |         [ EncodedProposalProcedure ]
  | CborTag<[ EncodedProposalProcedure ], typeof CBOR_TAG.TAG_258>

// sub_transaction_body =
//   {   0  : set<transaction_input>
//   ,   1  : [* transaction_output]
//          - no field  3: fee field in sub-transaction body
//   , ? 3  : slot
//   , ? 4  : certificates
//   , ? 5  : withdrawals
//          - no field  6: update field in sub-transaction body
//   , ? 7  : auxiliary_data_hash
//   , ? 8  : slot
//   , ? 9  : mint
//          -          10: skipped key in alonzo.cddl
//   , ? 11 : script_data_hash
//          -          12: skipped key in alonzo.cddl
//          - no field 13: collateral_inputs field in sub-transaction body
//   , ? 14 : guards
//   , ? 15 : network_id
//          - no field 16: collateral_output field in sub-transaction body
//          - no field 17: total_collateral field in sub-transaction body
//   , ? 18 : nonempty_set<transaction_input>
//   , ? 19 : voting_procedures
//   , ? 20 : proposal_procedures
//   , ? 21 : coin
//   , ? 22 : positive_coin
//          - no field 23: sub_transactions field in sub-transaction body
//   , ? 24 : required_top_level_guards
//   , ? 25 : direct_deposits
//   , ? 26 : account_balance_intervals
//   }
export type EncodedSubTransactionBody   = [
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.INPUTS,                    EncodedTransactionInputSet ],
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.OUTPUTS,                   EncodedTransactionOutputs ],
  // No fee field in sub-transaction body
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.TTL,                       SlotNo ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.CERTIFICATES,              EncodedCertificateSet ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.WITHDRAWALS,               EncodedWithdrawals ]?,
  // No update field in sub-transaction body
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.AUXILIARY_DATA_HASH,       EncodedAuxDataHash ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.VALIDITY_INTERVAL_START,   SlotNo ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.MINT,                      EncodedMint ]?,
  // 10 skipped key in alonzo.cddl
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.SCRIPT_DATA_HASH,          EncodedScriptDataHash ]?,
  // 12 skipped key in alonzo.cddl
  // No collateral_inputs field in sub-transaction body
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.GUARDS,                    EncodedGuards ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.NETWORK_ID,                EncodedNetworkId ]?,
  // No collateral_output field in sub-transaction body
  // No total_collateral field in sub-transaction body
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.REFERENCE_INPUTS,          EncodedTransactionInputSet ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.VOTING_PROCEDURES,         EncodedVotingProcedures ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.PROPOSAL_PROCEDURES,       EncodedProposalProcedures ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.CURRENT_TREASURY_VALUE,    EncodedCoin ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.TREASURY_DONATION,         EncodedPositiveCoin ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS, EncodedRequiredTopLevelGuards ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.DIRECT_DEPOSITS,           EncodedDirectDeposits ]?,
  [ typeof SUB_TRANSACTION_BODY_MAP_KEY.ACCOUNT_BALANCE_INTERVALS, EncodedAccountBalanceIntervals ]?
]

// sub_transaction =
//   [sub_transaction_body, transaction_witness_set, auxiliary_data/ nil]
export type EncodedSubTransaction    = [
  EncodedSubTransactionBody,
  EncodedTransactionWitnessSet,
  EncodedAuxiliaryData | null
]

// sub_transactions = nonempty_oset<sub_transaction>
export type EncodedSubTransactions   =
  |         [ EncodedSubTransaction ]
  | CborTag<[ EncodedSubTransaction ], typeof CBOR_TAG.TAG_258>

// transaction_body           =
//   {   0  : set<transaction_input>
//   ,   1  : [* transaction_output]
//   ,   2  : coin
//   , ? 3  : slot
//   , ? 4  : certificates
//   , ? 5  : withdrawals
//   , ? 6  : update
//   , ? 7  : auxiliary_data_hash
//   , ? 8  : slot
//   , ? 9  : mint
//   , ? 11 : script_data_hash
//   , ? 13 : nonempty_set<transaction_input>
//   , ? 14 : guards
//   , ? 15 : network_id
//   , ? 16 : transaction_output
//   , ? 17 : coin
//   , ? 18 : nonempty_set<transaction_input>
//   , ? 19 : voting_procedures
//   , ? 20 : proposal_procedures
//   , ? 21 : coin
//   , ? 22 : positive_coin
//   , ? 23 : sub_transactions
//   , ? 24 : required_top_level_guards
//   , ? 25 : direct_deposits
//   , ? 26 : account_balance_intervals
//   , ? 27 : starting_account_balance_intervals
//   }
export type EncodedTransactionBody      = [
  [ typeof TRANSACTION_BODY_MAP_KEY.INPUTS,                   EncodedTransactionInputSet ],
  [ typeof TRANSACTION_BODY_MAP_KEY.OUTPUTS,                  EncodedTransactionOutputs ],
  [ typeof TRANSACTION_BODY_MAP_KEY.FEE,                      EncodedCoin ],
  [ typeof TRANSACTION_BODY_MAP_KEY.TTL,                      SlotNo ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.CERTIFICATES,             EncodedCertificateSet ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.WITHDRAWALS,              EncodedWithdrawals ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.UPDATE,                   EncodedUpdate ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.AUXILIARY_DATA_HASH,      EncodedAuxDataHash ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.VALIDITY_INTERVAL_START,  SlotNo ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.MINT,                     EncodedMint ]?,
  // 10 skipped key in alonzo.cddl
  [ typeof TRANSACTION_BODY_MAP_KEY.SCRIPT_DATA_HASH,         EncodedScriptDataHash ]?,
  // 12 skipped key in alonzo.cddl
  [ typeof TRANSACTION_BODY_MAP_KEY.COLLATERAL_INPUTS,        EncodedTransactionInputSet ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.GUARDS,                   EncodedGuards ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.NETWORK_ID,               EncodedNetworkId ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.COLLATERAL_OUTPUT,        EncodedTransactionOutput ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.TOTAL_COLLATERAL,         EncodedCoin ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.REFERENCE_INPUTS,         EncodedTransactionInputSet ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.VOTING_PROCEDURES,        EncodedVotingProcedures ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.PROPOSAL_PROCEDURES,      EncodedProposalProcedures ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.CURRENT_TREASURY_VALUE,   EncodedCoin ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.TREASURY_DONATION,        EncodedPositiveCoin ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.SUB_TRANSACTIONS,         EncodedSubTransactions ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.REQUIRED_TOP_LEVEL_GUARDS, EncodedRequiredTopLevelGuards ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.DIRECT_DEPOSITS,          EncodedDirectDeposits ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.ACCOUNT_BALANCE_INTERVALS, EncodedAccountBalanceIntervals ]?,
  [ typeof TRANSACTION_BODY_MAP_KEY.STARTING_ACCOUNT_BALANCE_INTERVALS, EncodedAccountBalanceIntervals ]?
]

// ##############################
// # Transaction Encodings      #
// ##############################

// SHELLEY:
// transaction                = [transaction_body, transaction_witness_set, metadata/ nil]
export type EncodedTransactionShelley   = [
  EncodedTransactionBody,
  EncodedTransactionWitnessSet,
  EncodedMetadata | null
]

// ALLEGRA, MARY:
// transaction                = [transaction_body, transaction_witness_set, auxiliary_data/ nil]
export type EncodedTransactionAllegra = [
  EncodedTransactionBody,
  EncodedTransactionWitnessSet,
  EncodedAuxiliaryData | null
]

// ALONZO, BABBAGE, CONWAY, DIJKSTRA:
// transaction                = [transaction_body, transaction_witness_set, bool, auxiliary_data/ nil]
export type EncodedTransactionAlonzo = [
  EncodedTransactionBody,
  EncodedTransactionWitnessSet,
  boolean,
  EncodedAuxiliaryData | null
]

// DIJKSTRA:
// transaction = [transaction_body, transaction_witness_set, true, auxiliary_data / nil]
//             / [transaction_body, transaction_witness_set, auxiliary_data / nil]
export type EncodedTransactionDijkstraValid = [
  EncodedTransactionBody,
  EncodedTransactionWitnessSet,
  true,
  EncodedAuxiliaryData | null
]
export type EncodedTransactionDijkstra = [
  EncodedTransactionBody,
  EncodedTransactionWitnessSet,
  EncodedAuxiliaryData | null
]

// General transaction type covering all eras
export type EncodedTransaction =
  | EncodedTransactionShelley
  | EncodedTransactionAllegra
  | EncodedTransactionAlonzo
  | EncodedTransactionDijkstra
  | EncodedTransactionDijkstraValid

// ##############################
// # Block Encodings            #
// ##############################

// SHELLEY, ALLEGRA, MARY, ALONZO
// header_body =
//   [ block_number      : uint
//   , slot              : uint
//   , prev_hash         : hash32/ nil
//   , issuer_vkey       : vkey
//   , vrf_vkey          : vrf_vkey
//   , nonce_vrf         : vrf_cert
//   , leader_vrf        : vrf_cert
//   , block_body_size   : uint .size 4
//   , block_body_hash   : hash32
//   , operational_cert
//   , protocol_version
//   ]
export type EncodedBlockHeaderBodyShelley = [
  BlockNo,                            // block_number
  SlotNo,                             // slot
  EncodedBlockBodyHash | null,        // prev_hash
  EncodedVKey,                        // issuer_vkey
  EncodedVRFVKey,                     // vrf_vkey
  EncodedVRFCert,                     // nonce_vrf
  EncodedVRFCert,                     // leader_vrf
  EncodedBlockBodySize,               // block_body_size
  EncodedBlockBodyHash,               // block_body_hash
  EncodedOperationalCert,             // operational_cert
  EncodedProtocolVersion              // protocol_version
]

// BABBAGE, CONWAY, DIJKSTRA
// header_body =
//   [ block_number      : block_no
//   , slot              : slot_no
//   , prev_hash         : hash32/ nil
//   , issuer_vkey       : vkey
//   , vrf_vkey          : vrf_vkey
//   , vrf_result        : vrf_cert
//   , block_body_size   : uint .size 4
//   , block_body_hash   : hash32
//   , operational_cert
//   , protocol_version
//   ]
export type EncodedBlockHeaderBodyBabbage = [
  BlockNo,                            // block_number
  SlotNo,                             // slot
  EncodedBlockBodyHash | null,        // prev_hash
  EncodedVKey,                        // issuer_vkey
  EncodedVRFVKey,                     // vrf_vkey
  EncodedVRFCert,                     // vrf_result
  EncodedBlockBodySize,               // block_body_size
  EncodedBlockBodyHash,               // block_body_hash
  EncodedOperationalCert,             // operational_cert
  EncodedProtocolVersion              // protocol_version
]

// header                     = [header_body, body_signature : kes_signature]
export type EncodedBlockHeader          = [
  EncodedBlockHeaderBodyShelley | EncodedBlockHeaderBodyBabbage,
  EncodedKESSignature                   // body_signature
]

export type EncodedBlockTransactionIndex        = UInt2
export type EncodedBlockTransactionBodies       = CborArray<EncodedTransactionBody>
export type EncodedBlockTransactionWitnessSets  = CborArray<EncodedTransactionWitnessSet>
export type EncodedBlockAuxiliaryDataSets       =   CborMap<EncodedBlockTransactionIndex, EncodedAuxiliaryData>
export type EncodedBlockInvalidTransactions     = CborArray<EncodedBlockTransactionIndex>

// ; Valid blocks must also satisfy the following two constraints:
// ; 1. the length of transaction_bodies and transaction_witness_sets
// ;    must be the same
// ; 2. every transaction_index must be strictly smaller than the
// ;    length of transaction_bodies
// block =
//   [ header
//   , transaction_bodies       : [* transaction_body]
//   , transaction_witness_sets : [* transaction_witness_set]
//   , auxiliary_data_set       : {* transaction_index => auxiliary_data}
//   , invalid_transactions     : [* transaction_index]
//   ]
export type EncodedBlock                = [
  EncodedBlockHeader,
  EncodedBlockTransactionBodies,
  EncodedBlockTransactionWitnessSets,
  EncodedBlockAuxiliaryDataSets,
  EncodedBlockInvalidTransactions
]
