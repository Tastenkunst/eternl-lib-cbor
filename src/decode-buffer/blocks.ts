import { decodeArray }        from '../decode/common'
import {
  type BlockNo,
  type EncodedAuxiliaryData,
  type EncodedProtocolVersion,
  type EncodedTransactionBody,
  type EncodedTransactionWitnessSet,
  type KESPeriod,
  type SequenceNumber,
  type SlotNo,
  type UInt4,
  ALONZO_PROTOCOL_MAJOR,
  ERA,
}                             from '../encode'
import {
  type BufferState,
  type CborArray,
  type CborBuffer,
  type CborNumber,
  type CborRaw,
  type CborValue,
  CBOR_ARRAY_3,
  CBOR_ARRAY_4,
  CBOR_FALSE,
  CBOR_NULL,
  CBOR_TRUE,
  decodeCbor,
  encodeTransactionHashBuffer,
  getCborBytes,
  isCborArray,
  isCborMap,
  isCborNumber,
  readCborArrayItems,
  readCborMapUIntToItem,
  readCborUInt,
  updateEncodingInfo,
}                             from '../lib'
import { decodeTuple }        from '../lib/tuple-encoding'
import {
  decodeAuxiliaryData,
  decodeByronTx,
  decodeByronWitness,
  decodeBytesAsBufferNoNull,
  decodeBytesAsHexNoNull,
  decodeHashNoNull,
  decodeProtocolVersion,
  decodeTransactionBody,
  decodeTransactionWitnessSet,
}                             from './index'
import {
  type AuxiliaryData,
  type Block,
  type ByronBlock,
  type ByronBlockIngestion,
  type ByronTxAux,
  type ByronTxIngestion,
  type ByronTxWitness,
  type DecodedBlock,
  type Hash32,
  type Header,
  type HeaderBody,
  type Hex,
  type IngestionBlock,
  type OperationalCert,
  type ShelleyBlockIngestionBody,
  type ShelleyTxIngestion,
  type Signature,
  type TransactionIndex,
  type VKey,
  type VRFCert,
  type VRFVKey,
  createBlock,
  createByronTxAux,
  createHeader,
  createHeaderBody,
  createOperationalCert,
  createVRFCert,
}                             from './types'

export const decodeVRFCertCbor = (
  cert:                       CborValue
): VRFCert => {

  if (!isCborArray(cert) || cert.length !== 2) {
    throw new Error('VRFCert: expected [output, proof]')
  }

  return decodeTuple(createVRFCert(
    decodeBytesAsHexNoNull(cert[0] as CborValue),
    decodeBytesAsHexNoNull(cert[1] as CborValue)
  ), cert)
}

export const decodeOperationalCertCbor = (
  cert:                       CborValue,
  offset:                     number = 0
): OperationalCert => {

  if (!isCborArray(cert)) {
    throw new Error('OperationalCert: expected array')
  }

  if (offset === 0 && cert.length !== 4) {

    throw new Error('OperationalCert: expected [hotVKey, sequenceNumber, kesPeriod, sigma]')
  }

  if (offset > 0 && cert.length < offset + 4) {
    throw new Error('OperationalCert: expected flattened [hotVKey, sequenceNumber, kesPeriod, sigma]')
  }

  const hotVKey               = decodeBytesAsHexNoNull(cert[    offset] as CborValue) as VKey
  const sequenceNumber        = cert[1 + offset] as SequenceNumber
  const kesPeriod             = cert[2 + offset] as KESPeriod
  const sigma                 = decodeBytesAsHexNoNull(cert[3 + offset] as CborValue) as Signature

  const decoded               = createOperationalCert(hotVKey, sequenceNumber, kesPeriod, sigma)

  return offset === 0 ? decodeTuple(decoded, cert) : decoded
}

const decodeOperationalCertCborFast = (
  cert:                       CborValue,
  offset:                     number = 0
): OperationalCert => {

  if (!isCborArray(cert)) {
    throw new Error('OperationalCert: expected array')
  }

  if (offset === 0 && cert.length !== 4) {

    throw new Error('OperationalCert: expected [hotVKey, sequenceNumber, kesPeriod, sigma]')
  }

  if (offset > 0 && cert.length < offset + 4) {
    throw new Error('OperationalCert: expected flattened [hotVKey, sequenceNumber, kesPeriod, sigma]')
  }

  const hotVKey               = decodeBytesAsBufferNoNull(cert[    offset] as CborValue) as unknown as VKey
  const sequenceNumber        = cert[1 + offset] as SequenceNumber
  const kesPeriod             = cert[2 + offset] as KESPeriod
  const sigma                 = decodeBytesAsBufferNoNull(cert[3 + offset] as CborValue) as unknown as Signature

  return createOperationalCert(hotVKey, sequenceNumber, kesPeriod, sigma)
}

const decodeVRFCertCborFast   = (
  cert:                       CborValue
): VRFCert => {

  if (!isCborArray(cert) || cert.length !== 2) {
    throw new Error('VRFCert: expected [output, proof]')
  }

  return createVRFCert(
    decodeBytesAsBufferNoNull(cert[0] as CborValue) as unknown as Hex,
    decodeBytesAsBufferNoNull(cert[1] as CborValue) as unknown as Hex
  )
}

export const decodeHeaderBodyCbor = (headerBody: CborValue): HeaderBody => {

  const body                  = decodeTuple(decodeHeaderBodyFields(headerBody), headerBody)

  if ((headerBody as CborArray).length >= 14) { body.flattened = true }

  return body
}

const decodeHeaderBodyFields  = (
  headerBody:                 CborValue
): HeaderBody => {

  if (!isCborArray(headerBody)) {

    throw new Error('HeaderBody: expected array')
  }

  const blockNumber           = headerBody[0] as BlockNo
  const slot                  = headerBody[1] as SlotNo

  const prevHashMaybe         = headerBody[2] as CborBuffer | null
  const prevHash              = prevHashMaybe === null ? undefined : decodeHashNoNull(prevHashMaybe) as Hash32

  const issuerVKey            = decodeHashNoNull(headerBody[3] as CborBuffer) as VKey
  const vrfVKey               = decodeHashNoNull(headerBody[4] as CborBuffer) as VRFVKey

  if (headerBody.length === 11) {

    // Shelley/Allegra/Mary/Alonzo

    const nonceVrf            = decodeVRFCertCbor(headerBody[5] as CborValue)
    const leaderVrf           = decodeVRFCertCbor(headerBody[6] as CborValue)

    const blockBodySize       = headerBody[7] as UInt4
    const blockBodyHash       = decodeHashNoNull(headerBody[8] as CborBuffer) as Hash32

    const operationalCert     = decodeOperationalCertCbor(headerBody[9] as CborValue)
    const protocolVersion     = decodeProtocolVersion(headerBody[10] as EncodedProtocolVersion)

    return createHeaderBody(
      blockNumber,
      slot,
      issuerVKey,
      vrfVKey,
      leaderVrf,
      blockBodySize,
      blockBodyHash,
      operationalCert,
      protocolVersion,
      prevHash,
      nonceVrf
    )
  } else if (headerBody.length === 15) {

    // Shelley/Allegra/Mary/Alonzo (flattened operational cert + protocol version)
    // [blockNo, slotNo, prevHash, issuerVKey, vrfVKey, nonceVrf, leaderVrf, bodySize, bodyHash, ocert_hot, ocert_seq, ocert_kes, ocert_sigma, pv_major, pv_minor]

    const nonceVrf              = decodeVRFCertCbor(headerBody[5] as CborValue)
    const leaderVrf             = decodeVRFCertCbor(headerBody[6] as CborValue)

    const blockBodySize         = headerBody[7] as UInt4
    const blockBodyHash         = decodeHashNoNull(headerBody[8] as CborBuffer) as Hash32

    const operationalCert       = decodeOperationalCertCbor(headerBody as CborValue, 9)
    const protocolVersion       = decodeProtocolVersion(headerBody as EncodedProtocolVersion, 13)

    return createHeaderBody(
      blockNumber,
      slot,
      issuerVKey,
      vrfVKey,
      leaderVrf,
      blockBodySize,
      blockBodyHash,
      operationalCert,
      protocolVersion,
      prevHash,
      nonceVrf
    )
  } else if (headerBody.length === 10) {

    // Babbage/Conway/Dijkstra

    const vrfResult           = decodeVRFCertCbor(headerBody[5] as CborValue)

    const blockBodySize       = headerBody[6] as UInt4
    const blockBodyHash       = decodeHashNoNull(headerBody[7] as CborBuffer) as Hash32

    const operationalCert     = decodeOperationalCertCbor(headerBody[8] as CborValue)
    const protocolVersion     = decodeProtocolVersion(headerBody[9] as EncodedProtocolVersion)

    return createHeaderBody(
      blockNumber,
      slot,
      issuerVKey,
      vrfVKey,
      vrfResult,
      blockBodySize,
      blockBodyHash,
      operationalCert,
      protocolVersion,
      prevHash
    )
  } else if (headerBody.length === 14) {

    // Babbage/Conway/Dijkstra (flattened operational cert + protocol version)
    // [blockNo, slotNo, prevHash, issuerVKey, vrfVKey, vrfResult, bodySize, bodyHash, ocert_hot, ocert_seq, ocert_kes, ocert_sigma, pv_major, pv_minor]

    const vrfResult           = decodeVRFCertCbor(headerBody[5] as CborValue)

    const blockBodySize       = headerBody[6] as UInt4
    const blockBodyHash       = decodeHashNoNull(headerBody[7] as CborBuffer) as Hash32

    const operationalCert     = decodeOperationalCertCbor(headerBody as CborValue, 8)
    const protocolVersion     = decodeProtocolVersion(headerBody as EncodedProtocolVersion, 12)

    return createHeaderBody(
      blockNumber,
      slot,
      issuerVKey,
      vrfVKey,
      vrfResult,
      blockBodySize,
      blockBodyHash,
      operationalCert,
      protocolVersion,
      prevHash
    )
  }

  throw new Error(`HeaderBody: unsupported array length ${headerBody.length}`)
}

const decodeHeaderBodyCborFast = (
  headerBody:                 CborValue
): HeaderBody => {

  if (!isCborArray(headerBody)) {

    throw new Error('HeaderBody: expected array')
  }

  const blockNumber           = headerBody[0] as BlockNo
  const slot                  = headerBody[1] as SlotNo

  const prevHashMaybe         = headerBody[2] as CborBuffer | null
  const prevHash              = prevHashMaybe === null
    ? undefined
    : decodeBytesAsBufferNoNull(prevHashMaybe) as unknown as Hash32

  const issuerVKey            = decodeBytesAsBufferNoNull(headerBody[3] as CborValue) as unknown as VKey
  const vrfVKey               = decodeBytesAsBufferNoNull(headerBody[4] as CborValue) as unknown as VRFVKey

  if (headerBody.length === 11) {

    const nonceVrf            = decodeVRFCertCborFast(headerBody[5] as CborValue)
    const leaderVrf           = decodeVRFCertCborFast(headerBody[6] as CborValue)

    const blockBodySize       = headerBody[7] as UInt4
    const blockBodyHash       = decodeBytesAsBufferNoNull(headerBody[8] as CborValue) as unknown as Hash32

    const operationalCert     = decodeOperationalCertCborFast(headerBody[9] as CborValue)
    const protocolVersion     = decodeProtocolVersion(headerBody[10] as EncodedProtocolVersion)

    return createHeaderBody(
      blockNumber,
      slot,
      issuerVKey,
      vrfVKey,
      leaderVrf,
      blockBodySize,
      blockBodyHash,
      operationalCert,
      protocolVersion,
      prevHash,
      nonceVrf
    )
  } else if (headerBody.length === 15) {

    const nonceVrf            = decodeVRFCertCborFast(headerBody[5] as CborValue)
    const leaderVrf           = decodeVRFCertCborFast(headerBody[6] as CborValue)

    const blockBodySize       = headerBody[7] as UInt4
    const blockBodyHash       = decodeBytesAsBufferNoNull(headerBody[8] as CborValue) as unknown as Hash32

    const operationalCert     = decodeOperationalCertCborFast(headerBody as CborValue, 9)
    const protocolVersion     = decodeProtocolVersion(headerBody as EncodedProtocolVersion, 13)

    return createHeaderBody(
      blockNumber,
      slot,
      issuerVKey,
      vrfVKey,
      leaderVrf,
      blockBodySize,
      blockBodyHash,
      operationalCert,
      protocolVersion,
      prevHash,
      nonceVrf
    )
  } else if (headerBody.length === 10) {

    const vrfResult           = decodeVRFCertCborFast(headerBody[5] as CborValue)

    const blockBodySize       = headerBody[6] as UInt4
    const blockBodyHash       = decodeBytesAsBufferNoNull(headerBody[7] as CborValue) as unknown as Hash32

    const operationalCert     = decodeOperationalCertCborFast(headerBody[8] as CborValue)
    const protocolVersion     = decodeProtocolVersion(headerBody[9] as EncodedProtocolVersion)

    return createHeaderBody(
      blockNumber,
      slot,
      issuerVKey,
      vrfVKey,
      vrfResult,
      blockBodySize,
      blockBodyHash,
      operationalCert,
      protocolVersion,
      prevHash
    )
  } else if (headerBody.length === 14) {

    const vrfResult           = decodeVRFCertCborFast(headerBody[5] as CborValue)

    const blockBodySize       = headerBody[6] as UInt4
    const blockBodyHash       = decodeBytesAsBufferNoNull(headerBody[7] as CborValue) as unknown as Hash32

    const operationalCert     = decodeOperationalCertCborFast(headerBody as CborValue, 8)
    const protocolVersion     = decodeProtocolVersion(headerBody as EncodedProtocolVersion, 12)

    return createHeaderBody(
      blockNumber,
      slot,
      issuerVKey,
      vrfVKey,
      vrfResult,
      blockBodySize,
      blockBodyHash,
      operationalCert,
      protocolVersion,
      prevHash
    )
  }

  throw new Error(`HeaderBody: unsupported array length ${headerBody.length}`)
}

export const decodeHeaderCbor  = (
  header:                     CborValue
): Header => {

  if (!isCborArray(header) || header.length !== 2) {

    throw new Error('Header: expected [headerBody, bodySignature]')
  }

  const body                  = decodeHeaderBodyCbor(header[0] as CborValue)
  const sig                   = decodeBytesAsHexNoNull(header[1] as CborValue) as Hash32

  return decodeTuple(createHeader(body, sig), header)
}

const decodeHeaderCborFast    = (
  header:                     CborValue
): Header => {

  if (!isCborArray(header) || header.length !== 2) {

    throw new Error('Header: expected [headerBody, bodySignature]')
  }

  const body                  = decodeHeaderBodyCborFast(header[0] as CborValue)
  const sig                   = decodeBytesAsBufferNoNull(header[1] as CborValue) as unknown as Hash32

  return createHeader(body, sig)
}

const decodeShelleyBlockCbor  = (
  blockCbor:                  CborValue
): Block => {

  if (!isCborArray(blockCbor) || (blockCbor.length !== 4 && blockCbor.length !== 5)) {

    throw new Error('Block: expected [header, bodies, wits, aux, ?invalid]')
  }

  const header                = decodeHeaderCbor(blockCbor[0] as CborValue)

  const bodiesMaybe           = blockCbor[1]
  const witsMaybe             = blockCbor[2]
  const auxMaybe              = blockCbor[3]

  if (!isCborArray(bodiesMaybe)) { throw new Error('Block: expected transaction bodies array') }
  if (!isCborArray(witsMaybe))   { throw new Error('Block: expected transaction witness sets array') }
  if (!isCborMap(auxMaybe))      { throw new Error('Block: expected auxiliary data set map') }

  const transactionBodies     = decodeArray(
    bodiesMaybe,
    (b: EncodedTransactionBody) => decodeTransactionBody(b)
  )

  const transactionWitnessSets = decodeArray(
    witsMaybe,
    (w: EncodedTransactionWitnessSet) => decodeTransactionWitnessSet(w)
  )

  const auxiliaryDataSet: Record<number, AuxiliaryData> = {}

  for (const item of auxMaybe) {

    if (!Array.isArray(item) || item.length !== 2) {

      throw new Error('Block: invalid auxiliary data set entry')
    }

    const k                   = item[0] as CborValue
    const v                   = item[1] as EncodedAuxiliaryData

    if (!isCborNumber(k))     { throw new Error('Block: auxiliary data set key must be uint') }

    const idx                 = k.toNumber()
    const decoded             = decodeAuxiliaryData(v)

    if (decoded === null)     { throw new Error('Block: auxiliary data set value must not be null') }

    auxiliaryDataSet[idx]     = decoded
  }

  const invalidTransactions   =
    blockCbor.length === 5
      ? decodeArray(blockCbor[4] as any, (i: TransactionIndex) => i) as unknown as TransactionIndex[]
      : []

  const decoded               = decodeTuple(createBlock(
    header,
    transactionBodies,
    transactionWitnessSets,
    auxiliaryDataSet,
    invalidTransactions
  ), blockCbor)

  decoded.auxiliaryEncoding   = {}
  updateEncodingInfo(decoded.auxiliaryEncoding, auxMaybe)

  if (blockCbor.length === 4) { decoded.invalidTransactionsPresent = false }

  return decoded
}

const decodeShelleyBlockCborForIngestion = (
  blockCbor:                  CborValue
): ShelleyBlockIngestionBody => {

  if (!isCborArray(blockCbor) || (blockCbor.length !== 4 && blockCbor.length !== 5)) {

    throw new Error('Block: expected [header, bodies, wits, aux, ?invalid]')
  }

  const header                = decodeHeaderCbor(blockCbor[0] as CborValue)
  const majorProtocol         = Number(header.headerBody.protocolVersion[0])

  const bodiesMaybe           = blockCbor[1]
  const witsMaybe             = blockCbor[2]
  const auxMaybe              = blockCbor[3]

  if (!isCborArray(bodiesMaybe)) { throw new Error('Block: expected transaction bodies array') }
  if (!isCborArray(witsMaybe))   { throw new Error('Block: expected transaction witness sets array') }
  if (!isCborMap(auxMaybe))      { throw new Error('Block: expected auxiliary data set map') }

  const txBodies              = bodiesMaybe as CborArray<CborValue>
  const txWits                = witsMaybe   as CborArray<CborValue>

  if (txBodies.length !== txWits.length) {

    throw new Error(`Block: tx bodies/wits length mismatch: ${txBodies.length} vs ${txWits.length}`)
  }

  const auxByIndex            = new Map<number, Buffer>()

  for (const item of auxMaybe) {

    if (!Array.isArray(item) || item.length !== 2) {

      throw new Error('Block: invalid auxiliary data set entry')
    }

    const k                   = item[0] as CborValue
    const v                   = item[1] as CborValue

    if (!isCborNumber(k)) {

      throw new Error('Block: auxiliary data set key must be uint')
    }

    const idx                 = k.toNumber()

    if (v === null) {

      auxByIndex.set(idx, CBOR_NULL)
      continue
    }

    auxByIndex.set(idx, getCborBytes(v, 'Block: auxiliary data value'))
  }

  const hasInvalidSet         = blockCbor.length === 5

  if (hasInvalidSet && majorProtocol < ALONZO_PROTOCOL_MAJOR) {
    throw new Error('Block: unexpected invalid transactions set before Alonzo')
  }

  const invalidSet            = new Set<number>()

  if (hasInvalidSet) {

    const invalidMaybe        = blockCbor[4]

    if (!isCborArray(invalidMaybe)) {

      throw new Error('Block: invalid transactions must be an array')
    }

    for (const item of invalidMaybe) {

      if (!isCborNumber(item)) {

        throw new Error('Block: invalid transaction index must be uint')
      }

      const idx               = item.toNumber()

      if (idx >= 0 && idx < txBodies.length) {

        invalidSet.add(idx)
      }
    }
  }

  const txs: ShelleyTxIngestion[] = []

  for (let i = 0; i < txBodies.length; i++) {

    const body                = getCborBytes(txBodies[i] as CborValue, 'Block: transaction body')
    const wit                 = getCborBytes(  txWits[i] as CborValue, 'Block: transaction witness set')
    const aux                 = auxByIndex.get(i) ?? CBOR_NULL

    if (hasInvalidSet) {

      const isValid           = invalidSet.has(i) ? CBOR_FALSE : CBOR_TRUE

      txs.push({
        blockIndex:           i,
        txHash:               encodeTransactionHashBuffer(body),
        txCbor:               Buffer.concat([ CBOR_ARRAY_4, body, wit, isValid, aux ])
      })

      continue
    }

    txs.push({
      blockIndex:             i,
      txHash:                 encodeTransactionHashBuffer(body),
      txCbor:                 Buffer.concat([ CBOR_ARRAY_3, body, wit, aux ])
    })
  }

  return { header, txs }
}

const decodeByronTxAuxValue   = (
  encoded:                    CborValue
): ByronTxAux | undefined => {

  if (!isCborArray(encoded) || encoded.length !== 2) { return undefined }

  const tx                    = decodeByronTx(encoded[0] as CborValue)
  if (tx === undefined)       { return undefined }

  const witnessesMaybe        = encoded[1]
  if (!isCborArray(witnessesMaybe)) { return undefined }

  const witnesses             = decodeArray(witnessesMaybe, (w: CborValue) => decodeByronWitness(w))

  return createByronTxAux(tx, witnesses as CborArray<ByronTxWitness>)
}

const decodeByronTxAuxValueForIngestion = (
  encoded:                    CborValue
): ByronTxIngestion | undefined => {

  if (!isCborArray(encoded) || encoded.length !== 2) { return undefined }

  const txAux                 = encoded[0] as BufferState

  if (txAux === undefined)           { return undefined }
  if (!Buffer.isBuffer(txAux.bytes)) { return undefined }

  return <ByronTxIngestion> {
    tx:                       txAux.bytes,
    txHash:                   encodeTransactionHashBuffer(txAux.bytes)
  }
}

const decodeByronBlockCbor    = (
  tag:                        0 | 1,
  block:                      CborValue
): ByronBlock => {

  // Tag 0 is an Epoch Boundary Block (EBB) and carries no tx payload.
  if (tag === 0)              { return { kind: ERA.BYRON, tag, txPayload: [] } }

  // Tag 1 is a Byron main block.
  if (!isCborArray(block) || block.length < 2)  { throw new Error('Byron block: expected main block array') }

  const body                  = block[1] as CborValue

  if (!isCborArray(body) || body.length < 1)    { throw new Error('Byron block: expected body array') }

  const txPayload             = body[0] as CborValue

  if (!isCborArray(txPayload))                  { throw new Error('Byron block: expected txPayload array') }

  const txs: ByronTxAux[]     = []

  for (const entry of txPayload) {

    const aux                 = decodeByronTxAuxValue(entry as CborValue)

    if (aux === undefined)    { throw new Error('Byron block: invalid tx payload entry') }

    txs.push(aux)
  }

  return { kind: ERA.BYRON, tag, txPayload: txs }
}

const decodeByronBlockCborForIngestion = (
  tag:                        0 | 1,
  block:                      CborValue
): ByronBlockIngestion => {

  // Tag 0 is an Epoch Boundary Block (EBB) and carries no tx payload.
  if (tag === 0)              { return { kind: ERA.BYRON, tag, txPayload: [] } }

  // Tag 1 is a Byron main block.
  if (!isCborArray(block) || block.length < 2)  { throw new Error('Byron block: expected main block array') }

  const body                  = block[1] as CborValue

  if (!isCborArray(body) || body.length < 1)    { throw new Error('Byron block: expected body array') }

  const txPayload             = body[0] as CborValue

  if (!isCborArray(txPayload))                  { throw new Error('Byron block: expected txPayload array') }

  const txs: ByronTxIngestion[] = []

  for (const entry of txPayload) {

    const aux                 = decodeByronTxAuxValueForIngestion(entry as CborValue)

    if (aux === undefined)    { throw new Error('Byron block: invalid tx payload entry') }

    txs.push(aux)
  }

  return { kind: ERA.BYRON, tag, txPayload: txs }
}

export const decodeBlockCbor  = (
  blockCbor:                  CborRaw
): DecodedBlock | undefined => {

  const encoded               = decodeCbor(blockCbor)

  if (!isCborArray(encoded))  { return undefined }

  // cardano-node stores multi-era blocks as: [tag, eraBlock]
  if (encoded.length === 2 && isCborNumber(encoded[0] as any)) {

    const tag                 = (encoded[0] as CborNumber).toNumber()

    // Byron blocks use tags 0 (EBB) and 1 (main block).
    if (tag === 0 || tag === 1) {

      return                  decodeByronBlockCbor(tag, encoded[1] as CborValue)
    }

    // Shelley+ blocks use tags > 1 and the payload is the era-specific block.
    return {
      kind:                   ERA.SHELLEY,
      eraTag:                 tag,
      block:                  decodeShelleyBlockCbor(encoded[1] as CborValue)
    }
  }

  // Inner (unwrapped) Shelley-era block.
  if (encoded.length === 4 || encoded.length === 5) {

    return {
      kind:                   ERA.SHELLEY,
      block:                  decodeShelleyBlockCbor(encoded as unknown as CborValue)
    }
  }

  return undefined
}

const toCborBuffer           = (
  raw:                        CborRaw
): Buffer => (
  typeof raw === 'string'
    ? Buffer.from(raw, 'hex')
    : raw
)

const decodeShelleyBlockCborForIngestionFast = (
  blockCbor:                  Buffer
): ShelleyBlockIngestionBody => {

  const root                 = readCborArrayItems(blockCbor, 0).items

  if (root.length !== 4 && root.length !== 5) {
    throw new Error('Block: expected [header, bodies, wits, aux, ?invalid]')
  }

  const headerValue          = decodeCbor(root[0] as Buffer)
  const header               = decodeHeaderCborFast(headerValue as CborValue)
  const majorProtocol        = Number(header.headerBody.protocolVersion[0])

  const bodies               = readCborArrayItems(root[1] as Buffer, 0).items
  const wits                 = readCborArrayItems(root[2] as Buffer, 0).items

  if (bodies.length !== wits.length) {
    throw new Error(`Block: tx bodies/wits length mismatch: ${bodies.length} vs ${wits.length}`)
  }

  const auxByIndex           = readCborMapUIntToItem(root[3] as Buffer, 0).map

  const hasInvalidSet        = root.length === 5

  if (hasInvalidSet && majorProtocol < ALONZO_PROTOCOL_MAJOR) {
    throw new Error('Block: unexpected invalid transactions set before Alonzo')
  }

  const invalidSet           = new Set<number>()

  if (hasInvalidSet) {
    const invalidItems       = readCborArrayItems(root[4] as Buffer, 0).items
    for (const item of invalidItems) {
      const idx              = readCborUInt(item, 0).value
      if (idx >= 0 && idx < bodies.length) {
        invalidSet.add(idx)
      }
    }
  }

  const txs: ShelleyTxIngestion[] = []

  for (let i = 0; i < bodies.length; i++) {

    const body               = bodies[i] as Buffer
    const wit                = wits[i]   as Buffer
    const aux                = auxByIndex.get(i) ?? CBOR_NULL

    if (hasInvalidSet) {

      const isValid          = invalidSet.has(i) ? CBOR_FALSE : CBOR_TRUE

      txs.push({
        blockIndex:          i,
        txHash:              encodeTransactionHashBuffer(body),
        txCbor:              Buffer.concat([ CBOR_ARRAY_4, body, wit, isValid, aux ])
      })

      continue
    }

    txs.push({
      blockIndex:            i,
      txHash:                encodeTransactionHashBuffer(body),
      txCbor:                Buffer.concat([ CBOR_ARRAY_3, body, wit, aux ])
    })
  }

  return { header, txs }
}

const decodeByronBlockCborForIngestionFast = (
  tag:                        0 | 1,
  block:                      Buffer
): ByronBlockIngestion => {

  if (tag === 0)              { return { kind: ERA.BYRON, tag, txPayload: [] } }

  const blockItems           = readCborArrayItems(block, 0).items

  if (blockItems.length < 2) {
    throw new Error('Byron block: expected main block array')
  }

  const body                 = blockItems[1] as Buffer
  const bodyItems            = readCborArrayItems(body, 0).items

  if (bodyItems.length < 1) {
    throw new Error('Byron block: expected body array')
  }

  const txPayload            = bodyItems[0] as Buffer
  const txPayloadItems       = readCborArrayItems(txPayload, 0).items

  const txs: ByronTxIngestion[] = []

  for (const entry of txPayloadItems) {
    const txBytes            = entry as Buffer
    const txAuxItems         = readCborArrayItems(txBytes, 0).items

    if (txAuxItems.length === 0) {
      throw new Error('Byron tx: expected txAux [tx, witnesses...]')
    }

    const txBody             = txAuxItems[0] as Buffer
    txs.push({
      tx:                    txBytes,
      txHash:                encodeTransactionHashBuffer(txBody)
    })
  }

  return { kind: ERA.BYRON, tag, txPayload: txs }
}

export const decodeBlockCborForIngestionFast = (
  blockCborRaw:               CborRaw
): IngestionBlock | undefined => {

  const blockCbor            = toCborBuffer(blockCborRaw)
  const root                 = readCborArrayItems(blockCbor, 0).items

  if (root.length === 2) {

    const tag                = readCborUInt(root[0] as Buffer, 0).value

    if (tag === 0 || tag === 1) {

      return decodeByronBlockCborForIngestionFast(tag as 0 | 1, root[1] as Buffer)
    }

    return {
      kind:                  ERA.SHELLEY,
      eraTag:                tag,
      block:                 decodeShelleyBlockCborForIngestionFast(root[1] as Buffer)
    }
  }

  if (root.length === 4 || root.length === 5) {

    return {
      kind:                  ERA.SHELLEY,
      block:                 decodeShelleyBlockCborForIngestionFast(blockCbor)
    }
  }

  return undefined
}

export type ShelleyTxIngestionFrame = {
  blockIndex:                 number
  txHash:                     Buffer
  txBodyCbor:                 Buffer
  txWitnessCbor:              Buffer
  txAuxCbor:                  Buffer
  txIsValid:                  boolean | null
}

export type ByronTxIngestionFrame = {
  blockIndex:                 number
  txHash:                     Buffer
  txAuxCbor:                  Buffer
  txBodyCbor:                 Buffer
}

export type ShelleyBlockIngestionFrames = {
  kind:                       typeof ERA.SHELLEY
  eraTag?:                    number
  header:                     Header
  txFrames:                   ShelleyTxIngestionFrame[]
}

export type ByronBlockIngestionFrames = {
  kind:                       typeof ERA.BYRON
  tag:                        0 | 1
  txFrames:                   ByronTxIngestionFrame[]
}

export type IngestionBlockFrames = ByronBlockIngestionFrames | ShelleyBlockIngestionFrames

const decodeShelleyBlockCborForIngestionFramesFast = (
  blockCbor:                  Buffer
): { header: Header, txFrames: ShelleyTxIngestionFrame[] } => {
  const root                  = readCborArrayItems(blockCbor, 0).items

  if (root.length !== 4 && root.length !== 5) {
    throw new Error('Block: expected [header, bodies, wits, aux, ?invalid]')
  }

  const headerValue           = decodeCbor(root[0] as Buffer)
  const header                = decodeHeaderCborFast(headerValue as CborValue)
  const majorProtocol         = Number(header.headerBody.protocolVersion[0])

  const bodies                = readCborArrayItems(root[1] as Buffer, 0).items
  const wits                  = readCborArrayItems(root[2] as Buffer, 0).items

  if (bodies.length !== wits.length) {
    throw new Error(`Block: tx bodies/wits length mismatch: ${bodies.length} vs ${wits.length}`)
  }

  const auxByIndex            = readCborMapUIntToItem(root[3] as Buffer, 0).map
  const hasInvalidSet         = root.length === 5

  if (hasInvalidSet && majorProtocol < ALONZO_PROTOCOL_MAJOR) {
    throw new Error('Block: unexpected invalid transactions set before Alonzo')
  }

  const invalidSet            = new Set<number>()

  if (hasInvalidSet) {
    const invalidItems        = readCborArrayItems(root[4] as Buffer, 0).items
    for (const item of invalidItems) {
      const idx               = readCborUInt(item, 0).value
      if (idx >= 0 && idx < bodies.length) {
        invalidSet.add(idx)
      }
    }
  }

  const txFrames: ShelleyTxIngestionFrame[] = []

  for (let i = 0; i < bodies.length; i++) {

    const body               = bodies[i] as Buffer
    const wit                = wits[i]   as Buffer
    const aux                = auxByIndex.get(i) ?? CBOR_NULL

    txFrames.push({
      blockIndex:            i,
      txHash:                encodeTransactionHashBuffer(body),
      txBodyCbor:            body,
      txWitnessCbor:         wit,
      txAuxCbor:             aux,
      txIsValid:             hasInvalidSet ? !invalidSet.has(i) : null
    })
  }

  return { header, txFrames }
}

const decodeByronBlockCborForIngestionFramesFast = (
  tag:                        0 | 1,
  block:                      Buffer
): ByronBlockIngestionFrames => {
  if (tag === 0) {
    return { kind: ERA.BYRON, tag, txFrames: [] }
  }

  const blockItems            = readCborArrayItems(block, 0).items
  if (blockItems.length < 2) {
    throw new Error('Byron block: expected main block array')
  }

  const body                  = blockItems[1] as Buffer
  const bodyItems             = readCborArrayItems(body, 0).items
  if (bodyItems.length < 1) {
    throw new Error('Byron block: expected body array')
  }

  const txPayload             = bodyItems[0] as Buffer
  const txPayloadItems        = readCborArrayItems(txPayload, 0).items
  const txFrames: ByronTxIngestionFrame[] = []

  for (let i = 0; i < txPayloadItems.length; i++) {
    const txAux               = txPayloadItems[i] as Buffer
    const txAuxItems          = readCborArrayItems(txAux, 0).items
    if (txAuxItems.length === 0) {
      throw new Error('Byron tx: expected txAux [tx, witnesses...]')
    }
    const txBody              = txAuxItems[0] as Buffer
    txFrames.push({
      blockIndex:            i,
      txHash:                encodeTransactionHashBuffer(body),
      txAuxCbor:             txAux,
      txBodyCbor:            txBody
    })
  }

  return { kind: ERA.BYRON, tag, txFrames }
}

export const decodeBlockCborForIngestionFramesFast = (
  blockCborRaw:               CborRaw
): IngestionBlockFrames | undefined => {
  const blockCbor             = toCborBuffer(blockCborRaw)
  const root                  = readCborArrayItems(blockCbor, 0).items

  if (root.length === 2) {
    const tag                 = readCborUInt(root[0] as Buffer, 0).value
    if (tag === 0 || tag === 1) {
      return decodeByronBlockCborForIngestionFramesFast(tag as 0 | 1, root[1] as Buffer)
    }

    const decodedShelley      = decodeShelleyBlockCborForIngestionFramesFast(root[1] as Buffer)
    return {
      kind:                   ERA.SHELLEY,
      eraTag:                 tag,
      header:                 decodedShelley.header,
      txFrames:               decodedShelley.txFrames
    }
  }

  if (root.length === 4 || root.length === 5) {
    const decodedShelley      = decodeShelleyBlockCborForIngestionFramesFast(blockCbor)
    return {
      kind:                   ERA.SHELLEY,
      header:                 decodedShelley.header,
      txFrames:               decodedShelley.txFrames
    }
  }

  return undefined
}

export const decodeBlockCborForIngestion  = (
  blockCborRaw:               CborRaw
): IngestionBlock | undefined => {

  const blockCbor             = decodeCbor(blockCborRaw, { trackPositions: true })

  if (!isCborArray(blockCbor))  { return undefined }

  // cardano-node stores multi-era blocks as: [tag, eraBlock]
  if (blockCbor.length === 2 && isCborNumber(blockCbor[0] as any)) {

    const tag                 = (blockCbor[0] as CborNumber).toNumber()

    // Byron blocks use tags 0 (EBB) and 1 (main block).
    if (tag === 0 || tag === 1) {

      return decodeByronBlockCborForIngestion(tag, blockCbor[1] as CborValue)
    }

    // Shelley+ blocks use tags > 1 and the payload is the era-specific block.
    return {
      kind:                   ERA.SHELLEY,
      eraTag:                 tag,
      block:                  decodeShelleyBlockCborForIngestion(blockCbor[1] as CborValue)
    }
  }

  // Inner (unwrapped) Shelley-era block.
  if (blockCbor.length === 4 || blockCbor.length === 5) {

    return {
      kind:                   ERA.SHELLEY,
      block:                  decodeShelleyBlockCborForIngestion(blockCbor as unknown as CborValue)
    }
  }

  return undefined
}
