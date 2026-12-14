import {
  type CborAdditionalInfo,
  type CborArray,
  type CborBuffer,
  createCborArray,
  updateEncodingInfo,
}                             from '../lib'
import { CBOR_ENCODING }      from '../lib/constants'
import {
  type TupleEncodingInfo,
  decodeTuple,
}                             from '../lib/tuple-encoding'

export interface RedeemerEncodingInfo extends TupleEncodingInfo {
  keyEncoding?:               TupleEncodingInfo
  valueEncoding?:             TupleEncodingInfo
}

export const decodeRedeemerEncoding = <T extends RedeemerEncodingInfo>(target: T, source: [CborArray, CborArray]): T => {

  if (source[0].additionalInfo !== undefined || source[0].encoding === CBOR_ENCODING.INDEFINITE) {

    target.keyEncoding        = decodeTuple({}, source[0])
  }

  if (source[1].additionalInfo !== undefined || source[1].encoding === CBOR_ENCODING.INDEFINITE) {

    target.valueEncoding      = decodeTuple({}, source[1])
  }

  return target
}

// Collect sizes and exceptional heads in the same pass. Ordinary bounded chunks
// use inline/uint8 heads and need no extra annotation array.
export const decodePlutusChunks = <T extends { chunkSizes?: number[], chunkAdditionalInfo?: (CborAdditionalInfo | undefined)[] }>(target: T, chunks: Buffer[]): T => {

  const sizes                 = createCborArray<number>()

  updateEncodingInfo(sizes, chunks as CborArray<Buffer>)

  for (let index = 0; index < chunks.length; index++) {

    const chunk               = chunks[index]! as CborBuffer
    const length              = chunk.length
    const head                = chunk.additionalInfo

    sizes.push(length)

    if (head !== undefined && head >= 24 && (head >= 25 || length < 24)) {

      const minimal           = length < 24 ? length : length <= 0xff ? 24 : length <= 0xffff ? 25 : length <= 0xffffffff ? 26 : 27

      if (head > minimal) { (target.chunkAdditionalInfo ??= [])[index] = head }
    }
  }

  target.chunkSizes           = sizes

  return target
}
