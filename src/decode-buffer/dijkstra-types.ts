export interface DijkstraDecodeOptions {

  /** Opt-in full structural checks on the already parsed transaction trees.
   * Does not execute scripts or validate signatures/ledger state.
   */
  validate?:                  boolean
}

/** Pinned Dijkstra development header; versionInfo is not the old protocolVersion. */
export interface DijkstraHeader<T = Buffer> {
  blockNumber:                bigint
  slot:                       bigint
  prevHash:                   T | null
  issuerVKey:                 T
  vrfVKey:                    T
  vrfResult:                  { output: T, proof: T }
  blockBodySize:              number
  blockBodyHash:              T
  operationalCert:            { hotVKey: T, sequenceNumber: bigint, kesPeriod: bigint, signature: T }
  versionInfo:                { highestSupportedMajorVersion: number, softwareTag: number }
  blockBodyContainsLeiosCert:  boolean
  ebReferencesAnnouncement:   { hash: T, size: number } | null
  bodySignature:              T
}

export interface DijkstraTransactionComponents {
  txHash:                     Buffer
  /** Original tuple, in the wire format selected by the decoding API. */
  txCbor:                     Buffer
  txBodyCbor:                 Buffer
  txWitnessCbor:              Buffer
  txAuxCbor:                  Buffer
}

export interface DijkstraSubTransactionFrame extends DijkstraTransactionComponents {
  subIndex:                   number
  parentTxHash:               Buffer
}

export interface DijkstraParentTransactionFrame extends DijkstraTransactionComponents {
  subTransactions:            DijkstraSubTransactionFrame[]
}

export interface DijkstraTransactionFrame extends DijkstraParentTransactionFrame {
  blockIndex:                 number
  /** Producer-supplied flag at the end of the original block tuple. */
  txIsValid:                  boolean
}

export interface DijkstraSubmissionFrame extends DijkstraParentTransactionFrame {
  kind:                       'dijkstra-submission'
  /** The compatibility true flag is not a producer or ledger-validation result. */
  submissionFormat:           'flagless' | 'legacy-true'
}

export interface DijkstraBlockFrames {
  kind:                       'dijkstra'
  eraTag?:                    8
  blockCbor:                  Buffer
  headerCbor:                 Buffer
  blockBodyCbor:              Buffer
  headerHash:                 Buffer
  header:                     DijkstraHeader
  txFrames:                   DijkstraTransactionFrame[]
  leiosCertificate:           { signers: Buffer, signature: Buffer } | null
  perasCertificate:           Buffer | null
}
