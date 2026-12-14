import { crc32 }              from '../lib/crc32'
import {
  readCborArrayItems,
  readCborHeader,
  readCborMapUIntToItem,
  readCborUInt,
}                             from '../lib/reader'

const MAINNET_PROTOCOL_MAGIC  = 764824073

const readByteString          = (bytes: Buffer): Buffer => {

  const header                = readCborHeader(bytes, 0)

  if (header.major !== 2 || header.isIndefinite ||
      Number(header.length) !== bytes.length - header.headerLength) {

    throw new Error('Invalid Byron address byte string')
  }

  return bytes.subarray(header.headerLength)
}

const readUInt32              = (bytes: Buffer): number => {

  const { value, nextOffset }  = readCborUInt(bytes, 0)

  if (nextOffset !== bytes.length || value > 0xffffffff) {

    throw new Error('Invalid Byron address uint32')
  }

  return value
}

export const decodeByronAddressNetwork = (
  bytes:                      Buffer
): { networkId: 0 | 1, protocolMagic: number } => {

  // The leading 0x82 is a CBOR array marker, not a Shelley network header.
  const envelope              = readCborArrayItems(bytes, 0)

  if (envelope.items.length !== 2 || envelope.nextOffset !== bytes.length) {

    throw new Error('Invalid Byron address envelope')
  }

  const taggedPayload         = envelope.items[0]!
  const tag                   = readCborHeader(taggedPayload, 0)

  if (tag.major !== 6 || tag.value !== 24) {

    throw new Error('Invalid Byron address payload tag')
  }

  const payloadBytes          = readByteString(taggedPayload.subarray(tag.headerLength))
  const checksum              = readUInt32(envelope.items[1]!)

  if (crc32(payloadBytes) !== checksum) {

    throw new Error('Invalid Byron address checksum')
  }

  const payload               = readCborArrayItems(payloadBytes, 0)

  if (payload.items.length !== 3 || payload.nextOffset !== payloadBytes.length ||
      readByteString(payload.items[0]!).length !== 28 || readUInt32(payload.items[2]!) > 2) {

    throw new Error('Invalid Byron address payload')
  }

  const attributesBytes       = payload.items[1]!
  const attributes            = readCborMapUIntToItem(attributesBytes, 0)

  if (attributes.nextOffset !== attributesBytes.length) {

    throw new Error('Invalid Byron address attributes')
  }

  const magicBytes            = attributes.map.get(2)

  // Attribute 2 contains a CBOR-encoded testnet protocol magic. Its absence is mainnet.
  return magicBytes === undefined
    ? { networkId: 1, protocolMagic: MAINNET_PROTOCOL_MAGIC }
    : { networkId: 0, protocolMagic: readUInt32(readByteString(magicBytes)) }
}
