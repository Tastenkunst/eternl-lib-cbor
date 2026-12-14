import { CBOR_ENCODING }      from './constants'
import {
  type BufferState,
  type CborAdditionalInfo,
  type CborArray,
  type CborBuffer,
  type CborNumber,
  type EncodingInfo,
}                             from './values'

export interface TupleEncodingInfo extends BufferState {
  tupleEncoding?:             Pick<EncodingInfo, 'encoding' | 'additionalInfo'>
}

// Only exceptional tuple framing needs storage. Scalar/payload headers belong
// to the values themselves (notably InlineDatum.additionalInfo is a byte head).
export const decodeTuple      = <T>(target: T, source: unknown): T => {

  const tuple                 = source as EncodingInfo | undefined

  if (target && Array.isArray(source) && tuple && (tuple.additionalInfo !== undefined || tuple.encoding === CBOR_ENCODING.INDEFINITE)) {

    (target as TupleEncodingInfo).tupleEncoding = {
      additionalInfo:          tuple.additionalInfo,
      encoding:                tuple.encoding,
    }
  }

  return target
}

export const decodeTypedTuple = <T>(target: T, source: unknown): T => {

  if (target) { (target as unknown as { type: CborNumber }).type = (source as CborNumber[])[0]! }

  return decodeTuple(target, source)
}

export const encodeTuple      = <T>(target: T, source: TupleEncodingInfo): T => {

  if (Array.isArray(target) && source.tupleEncoding) {

    const tuple               = target as EncodingInfo

    tuple.additionalInfo      = source.tupleEncoding.additionalInfo
    tuple.encoding            = source.tupleEncoding.encoding
  }

  return target
}

export const encodeTypedTuple = <T>(target: T, source: TupleEncodingInfo & { type: CborNumber }): T => {

  if (target) { (target as CborNumber[])[0] = source.type }

  return encodeTuple(target, source)
}

export interface GovActionIdEncoding extends TupleEncodingInfo {
  transactionIdAdditionalInfo?: CborAdditionalInfo | undefined
  indexAdditionalInfo?:       CborAdditionalInfo | undefined
}

// Voting-map keys have a primitive string/Buffer API. Preserve only their
// representation metadata; their current transaction ID and index are encoded.
export const decodeGovActionIdEncoding = (source: unknown): GovActionIdEncoding | undefined => {

  const tuple                 = source as CborArray
  const hashHead              = (tuple[0] as CborBuffer).additionalInfo
  const index                 = tuple[1] as CborNumber
  const indexValue            = index.toNumber()
  const minimalIndexHead      = indexValue < 24 ? indexValue : indexValue <= 0xff ? 24 : indexValue <= 0xffff ? 25 : 26
  const transactionIdAdditionalInfo = hashHead !== undefined && hashHead > 24 ? hashHead : undefined
  const indexAdditionalInfo   = index.additionalInfo !== undefined && index.additionalInfo > minimalIndexHead ? index.additionalInfo : undefined

  if (transactionIdAdditionalInfo === undefined && indexAdditionalInfo === undefined
    && tuple.additionalInfo === undefined && tuple.encoding !== CBOR_ENCODING.INDEFINITE) { return undefined }

  return decodeTuple({ transactionIdAdditionalInfo, indexAdditionalInfo }, tuple)
}
