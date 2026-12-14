import {
  type CborRaw,
  encodeTransactionHashBuffer,
}                             from '../lib'
import {
  decodeDijkstraTransactionFrame,
}                             from './dijkstra-transaction-frames'
import {
  type DijkstraBlockFrames,
  type DijkstraHeader,
}                             from './dijkstra-types'
import {
  dijkstraArray,
  dijkstraBool,
  dijkstraBytes,
  dijkstraIsNull,
  dijkstraRaw,
  dijkstraUInt,
}                             from './dijkstra-wire'

export { decodeDijkstraTransactionFrame } from './dijkstra-transaction-frames'

// The prototype hashed the complete header; w49 hashes the original body and
// raw KES signature. Keep historical fixtures explicitly selectable.
export type DijkstraHeaderFormat = 'leios' | 'leios-w49' | 'praos'

export const hashDijkstraHeader = (headerCbor: Buffer, format: DijkstraHeaderFormat = 'leios'): Buffer => {

  if (format !== 'leios-w49') { return encodeTransactionHashBuffer(headerCbor) }

  const [body, signature]      = dijkstraArray(headerCbor, 2)

  return encodeTransactionHashBuffer(Buffer.concat([body!, dijkstraBytes(signature!, 448)]))
}

export const decodeDijkstraHeader = (headerCbor: Buffer, format: DijkstraHeaderFormat = 'leios'): DijkstraHeader => {

  const [body, signature]      = dijkstraArray(headerCbor, 2)
  const fields                = dijkstraArray(body!, format === 'praos' ? 10 : 12)
  const [output, proof]        = dijkstraArray(fields[5]!, 2)
  const cert                  = dijkstraArray(fields[8]!, 4)
  const version               = dijkstraArray(fields[9]!, 2)
  const announcement          = format === 'praos' || dijkstraIsNull(fields[11]!) ? null : dijkstraArray(fields[11]!, 2)

  return {
    blockNumber:              dijkstraUInt(fields[0]!),
    slot:                     dijkstraUInt(fields[1]!),
    prevHash:                 dijkstraIsNull(fields[2]!) ? null : dijkstraBytes(fields[2]!, 32),
    issuerVKey:               dijkstraBytes(fields[3]!, 32),
    vrfVKey:                  dijkstraBytes(fields[4]!, 32),
    vrfResult:                { output: dijkstraBytes(output!, 64), proof: dijkstraBytes(proof!, 80) },
    blockBodySize:            Number(dijkstraUInt(fields[6]!, 0xffffffffn)),
    blockBodyHash:            dijkstraBytes(fields[7]!, 32),
    operationalCert:          {
      hotVKey:                dijkstraBytes(cert[0]!, 32),
      sequenceNumber:         dijkstraUInt(cert[1]!),
      kesPeriod:              dijkstraUInt(cert[2]!),
      signature:              dijkstraBytes(cert[3]!, 64)
    },
    versionInfo:              { highestSupportedMajorVersion: Number(dijkstraUInt(version[0]!, 0xffffffffn)), softwareTag: Number(dijkstraUInt(version[1]!, 0xffffffffn)) },
    blockBodyContainsLeiosCert: format === 'praos' ? false : dijkstraBool(fields[10]!),
    ebReferencesAnnouncement: announcement === null ? null : { hash: dijkstraBytes(announcement[0]!, 32), size: Number(dijkstraUInt(announcement[1]!, 0xffffffffn)) },
    bodySignature:            dijkstraBytes(signature!, 448)
  }
}

/** Read the era-8 wire envelope or an unwrapped Dijkstra block; retain original Buffer views. */
export const decodeDijkstraBlockFrames = (raw: CborRaw, format: DijkstraHeaderFormat = 'leios'): DijkstraBlockFrames => {

  const blockCbor             = dijkstraRaw(raw)
  let root                    = dijkstraArray(blockCbor, 2)
  let eraTag: 8 | undefined

  if ((root[0]![0]! >>> 5) === 0) {

    if (dijkstraUInt(root[0]!) !== 8n) { throw new Error('Dijkstra: expected block era tag 8') }

    eraTag                    = 8
    root                      = dijkstraArray(root[1]!, 2)
  }

  const [headerCbor, blockBodyCbor] = root as [Buffer, Buffer]
  const header                = decodeDijkstraHeader(headerCbor, format)
  const [transactions, leios, peras] = dijkstraArray(blockBodyCbor, 3) as [Buffer, Buffer, Buffer]
  const cert                  = dijkstraIsNull(leios) ? null : dijkstraArray(leios, 2)
  const leiosCertificate      = cert === null ? null : { signers: dijkstraBytes(cert[0]!), signature: dijkstraBytes(cert[1]!, 48) }

  if (leiosCertificate && leiosCertificate.signers.length > 8192) { throw new Error('Dijkstra: oversized Leios signer bitfield') }
  if (header.blockBodyContainsLeiosCert !== (leiosCertificate !== null)) { throw new Error('Dijkstra: header/certificate presence mismatch') }
  if (header.blockBodySize !== blockBodyCbor.length) { throw new Error('Dijkstra: header/body size mismatch') }

  return {
    kind:                     'dijkstra',
    ...(eraTag === undefined ? {} : { eraTag }),
    blockCbor, headerCbor, blockBodyCbor, header,
    headerHash:               hashDijkstraHeader(headerCbor, format),
    txFrames:                 dijkstraArray(transactions).map((bytes, index) => decodeDijkstraTransactionFrame(bytes, index)),
    leiosCertificate,
    perasCertificate:         dijkstraIsNull(peras) ? null : dijkstraBytes(peras)
  }
}
