import {
  type BlockBuffer,
  type HeaderBodyBuffer,
  type HeaderBuffer,
  type OperationalCertBuffer,
  type VRFCertBuffer,
}                             from '../decode-buffer/types'
import {
  type Block,
  type Header,
  type HeaderBody,
  type OperationalCert,
  type VRFCert,
}                             from '../decode/types'
import {
  type CborArray,
  type CborNumber,
  type CborValue,
  cn,
  createCborMap,
}                             from '../codec'
import { encodeTuple }        from '../lib/tuple-encoding'
import {
  restoreNumericMapEncoding,
}                             from './encoding-info'
import {
  type TransactionEncodeOptions,
  encodeArray,
  encodeAuxiliaryData,
  encodeHash,
  encodeHashNoNull,
  encodeProtocolVersion,
  encodeTransactionBody,
  encodeTransactionWitnessSet,
}                             from './index'
import { ERA }                from './types'

export const encodeVRFCert    = (cert: VRFCert | VRFCertBuffer): CborArray =>
  encodeTuple([encodeHashNoNull(cert.output), encodeHashNoNull(cert.proof)], cert)

export const encodeOperationalCert = (cert: OperationalCert | OperationalCertBuffer): CborArray =>
  encodeTuple([encodeHashNoNull(cert.hotVKey), cert.sequenceNumber, cert.kesPeriod, encodeHashNoNull(cert.sigma)], cert)

/** Praos header body, including legacy two-VRF and flattened certificate forms. */
export const encodePraosHeaderBody = (body: HeaderBody | HeaderBodyBuffer): CborArray => {

  const fields                = [body.blockNumber, body.slot, encodeHash(body.prevHash), encodeHashNoNull(body.issuerVKey), encodeHashNoNull(body.vrfVKey)] as CborArray

  if (body.nonceVrf) { fields.push(encodeVRFCert(body.nonceVrf)) }

  fields.push(encodeVRFCert(body.vrfResult), body.blockBodySize, encodeHashNoNull(body.blockBodyHash))

  const certificate           = encodeOperationalCert(body.operationalCert)
  const version               = encodeProtocolVersion(body.protocolVersion)

  if (body.flattened) { fields.push(...certificate, ...version) }
  else                { fields.push(certificate, version) }

  return encodeTuple(fields, body)
}

export const encodePraosHeader = (header: Header | HeaderBuffer): CborArray =>
  encodeTuple([encodePraosHeaderBody(header.headerBody), encodeHashNoNull(header.bodySignature)], header)

/** Inner legacy 4/5-field Shelley-through-Conway block; no multi-era envelope. */
export const encodeShelleyBlock = (block: Block | BlockBuffer, options?: TransactionEncodeOptions): CborArray => {

  if (options?.targetEra === ERA.DIJKSTRA) { throw new Error('Dijkstra blocks require their explicit framing profile') }

  const auxiliary             = createCborMap<CborNumber, CborValue>()

  for (const [index, value] of Object.entries(block.auxiliaryDataSet)) {

    auxiliary.push([cn(index), encodeAuxiliaryData(value)])
  }

  if (block.auxiliaryEncoding) { restoreNumericMapEncoding(auxiliary, block.auxiliaryEncoding) }

  const fields                = [
    encodePraosHeader(block.header),
    encodeArray(block.transactionBodies, (body: Parameters<typeof encodeTransactionBody>[0]) => encodeTransactionBody(body, options)),
    encodeArray(block.transactionWitnessSets, (witnesses: Parameters<typeof encodeTransactionWitnessSet>[0]) => encodeTransactionWitnessSet(witnesses, options?.targetEra)),
    auxiliary,
  ] as CborArray

  if (block.invalidTransactionsPresent !== false || block.invalidTransactions.length) {

    fields.push(encodeArray(block.invalidTransactions, index => index))
  }

  return encodeTuple(fields, block)
}
