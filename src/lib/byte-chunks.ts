import {
  type CborAdditionalInfo,
  type CborBuffer,
}                             from './values'

// Payloads stay ordinary hex strings/Buffers. Only the shape of an authored
// indefinite byte string is retained; encoding always reads the current bytes.
export interface ByteChunkEncoding {
  byteChunks?:                ReadonlyArray<{ length: number, additionalInfo?: CborAdditionalInfo | undefined }> | undefined
}

export const decodeByteChunks = (chunks: readonly CborBuffer[]): NonNullable<ByteChunkEncoding['byteChunks']> =>
  chunks.map(chunk => ({ length: chunk.length, additionalInfo: chunk.additionalInfo }))

export const flattenByteChunks = (chunks: readonly CborBuffer[]): CborBuffer => {

  const bytes                 = (chunks.length === 1 ? chunks[0]!.subarray(0) : Buffer.concat(chunks)) as CborBuffer

  bytes.byteChunks            = decodeByteChunks(chunks)

  return bytes
}
