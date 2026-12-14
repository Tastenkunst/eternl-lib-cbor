import {
  type CborArray,
  type CborMap,
  type CborNumber,
  type CborTag,
  type CborValue,
  cn,
  createCborMap,
  createCborTag,
  decodeCbor,
  encodeCborBuffer,
}                             from '../codec'
import { crc32 }              from '../lib/crc32'
import { ledgerBytes }        from './ledger-field-bytes'

// Standalone ledger Addr serialization reconstructs Byron's envelope and CRC.
// This is deliberately separate from preserving address and body encoders.
export const conwayLedgerAddress = (value: CborValue): CborValue => {

  const bytes                 = ledgerBytes(value)

  if (bytes[0]! >>> 4 !== 8) { return value }

  const envelope              = decodeCbor(bytes) as CborArray
  const payload               = decodeCbor(ledgerBytes((envelope[0] as CborTag).value)) as CborArray
  const attributes            = createCborMap<CborNumber, Buffer>()

  for (const [key, item] of payload[1] as CborMap<CborNumber, Buffer>) {

    attributes.push([cn(key.toNumber()), item.subarray(0)])
  }

  const encoded               = encodeCborBuffer([(payload[0] as Buffer).subarray(0), attributes, cn((payload[2] as CborNumber).toNumber())])

  return encodeCborBuffer([createCborTag(encoded, cn(24)), cn(crc32(encoded))])
}

export const conwayLedgerScriptRef = (value: CborValue): CborValue => {

  const tag                   = value as CborTag
  const script                = decodeCbor(ledgerBytes(tag.value)) as CborArray
  const language              = (script[0] as CborNumber).toNumber()
  // Native scripts are memoized; the surrounding language tuple and opaque
  // Plutus byte wrapper are serialized anew by the ledger.
  const payload               = language === 0 ? script[1] : ledgerBytes(script[1]).subarray(0)

  return createCborTag(encodeCborBuffer([cn(language), payload]), tag.tag)
}
