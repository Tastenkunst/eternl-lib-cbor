import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  type CborValue,
  cn,
  createCborArray,
  createCborByteString,
  createCborMap,
  createCborTag,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import {
  decodeBlockCborForIngestionFast,
  decodeBlockCborForIngestionFramesFast,
}                             from './blocks'
import {
  decodeBytesAsBuffer,
  decodeBytesAsBufferNoNull,
  decodeBytesAsHexNoNull,
  decodeHash,
  decodeHashAsEncodedString,
  decodeHashNoNull,
  decodeTransactionCbor,
}                             from './index'

const createMetadataMap       = () => {

  const metadata             = createCborMap<CborValue, CborValue>()

  metadata.push([ cn(0), cn(1) ])

  return metadata
}

const createNativeScripts     = () => {

  const scripts              = createCborArray<CborValue>()
  const scriptPubkey         = createCborArray<CborValue>()

  scriptPubkey.push(cn(0))
  scriptPubkey.push(Buffer.alloc(28, 0x99))
  scripts.push(scriptPubkey)

  return scripts
}

const createTxCbor            = (
  auxiliaryData:              CborValue | null
) => {

  const txBody               = createCborMap<CborValue, CborValue>()
  const inputs               = createCborArray<CborValue>()
  const input                = createCborArray<CborValue>()
  const outputs              = createCborArray<CborValue>()
  const output               = createCborArray<CborValue>()
  const certificates         = createCborArray<CborValue>()
  const certificate          = createCborArray<CborValue>()
  const stakeCredential      = createCborArray<CborValue>()
  const witnessSet           = createCborMap<CborValue, CborValue>()
  const vKeyWitnesses        = createCborArray<CborValue>()
  const vKeyWitness          = createCborArray<CborValue>()
  const tx                   = createCborArray<CborValue>()

  input.push(Buffer.alloc(32, 0x01))
  input.push(cn(0))
  inputs.push(input)

  output.push(Buffer.concat([ Buffer.from([ 0x61 ]), Buffer.alloc(28, 0x02) ]))
  output.push(cn(5))
  output.push(Buffer.alloc(32, 0x03))
  outputs.push(output)

  stakeCredential.push(cn(0))
  stakeCredential.push(Buffer.alloc(28, 0x04))
  certificate.push(cn(0))
  certificate.push(stakeCredential)
  certificates.push(certificate)

  txBody.push([ cn(0), inputs ])
  txBody.push([ cn(1), outputs ])
  txBody.push([ cn(2), cn(2) ])
  txBody.push([ cn(4), certificates ])

  vKeyWitness.push(Buffer.alloc(32, 0xaa))
  vKeyWitness.push(Buffer.alloc(64, 0xbb))
  vKeyWitnesses.push(vKeyWitness)
  witnessSet.push([ cn(0), vKeyWitnesses ])

  tx.push(txBody)
  tx.push(witnessSet)
  tx.push(auxiliaryData)

  return encodeCborBuffer(tx).toString('hex')
}

const createShelleyAux        = () => createMetadataMap()
const createShelleyMaAux      = () => {

  const aux                  = createCborArray<CborValue>()

  aux.push(createMetadataMap())
  aux.push(createNativeScripts())

  return aux
}
const createAlonzoAux         = () => {

  const aux                  = createCborMap<CborValue, CborValue>()

  aux.push([ cn(0), createMetadataMap() ])
  aux.push([ cn(1), createNativeScripts() ])

  return createCborTag(aux, cn(259))
}

describe('decode-buffer', () => {

  it('keeps hash helpers buffer-native', () => {

    const hash                = Buffer.from('a1b2c3', 'hex')

    expect(decodeHash(hash)).toBe(hash)
    expect(decodeHashNoNull(hash)).toBe(hash)
    expect(decodeHashAsEncodedString(hash)).toBe(hash)
  })

  it('handles definite and indefinite bytes with buffer helpers', () => {

    const definite            = decodeCbor('42aabb')
    const singleChunk         = createCborByteString([ Buffer.from('aabb', 'hex') ])
    const multiChunk          = createCborByteString([
      Buffer.from('aabb', 'hex'),
      Buffer.from('ccdd', 'hex')
    ])

    expect(decodeBytesAsBuffer(definite)?.toString('hex')).toBe('aabb')
    expect(decodeBytesAsBufferNoNull(singleChunk)).toBe(singleChunk.chunks[0])
    expect(decodeBytesAsBufferNoNull(multiChunk).toString('hex')).toBe('aabbccdd')
    expect(decodeBytesAsHexNoNull(multiChunk).toString('hex')).toBe('aabbccdd')
  })

  it('decodes byron ebb with fast ingestion and frame decoders', () => {

    const ebbWrapped          = Buffer.from('820000', 'hex') // [0, 0]

    expect(decodeBlockCborForIngestionFast(ebbWrapped)).toEqual({
      kind:                   'byron',
      tag:                    0,
      txPayload:              []
    })
    expect(decodeBlockCborForIngestionFramesFast(ebbWrapped)).toEqual({
      kind:                   'byron',
      tag:                    0,
      txFrames:               []
    })
  })

  it('tracks transaction bytes through nested tx wrappers by default', () => {

    const txCbor             = createTxCbor(createShelleyAux())
    const tx                 = decodeTransactionCbor(txCbor)

    expect(Buffer.isBuffer(tx?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.witnessSet.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.inputs?.[0]?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.outputs?.[0]?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.outputs?.[0]?.address.bytes)).toBe(true)

    const outputAddress      = tx?.body.outputs?.[0]?.address
    const paymentCred        = outputAddress && 'paymentCred' in outputAddress
      ? outputAddress.paymentCred
      : undefined

    expect(Buffer.isBuffer(paymentCred?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.certificates?.[0]?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.witnessSet.vKeyWitness?.[0]?.bytes)).toBe(true)

    expect((tx?.body.bytes as Buffer).buffer).toBe((tx?.bytes as Buffer).buffer)
    expect((tx?.witnessSet.bytes as Buffer).buffer).toBe((tx?.bytes as Buffer).buffer)
    expect((tx?.body.outputs?.[0]?.address.bytes as Buffer).buffer).toBe((tx?.bytes as Buffer).buffer)

    const metadataMap        = tx?.auxiliaryData && 'metadata' in tx.auxiliaryData && tx.auxiliaryData.metadata
      ? tx.auxiliaryData.metadata
      : undefined
    const metadata           = metadataMap
      ? metadataMap[0]?.[1]
      : undefined

    expect(Buffer.isBuffer(tx?.auxiliaryData?.bytes)).toBe(true)
    expect(Buffer.isBuffer((metadata as { bytes?: Buffer } | undefined)?.bytes)).toBe(true)
  })

  it('tracks bytes for shelley, shelley-ma and alonzo auxiliary data formats', () => {

    const txWithShelleyAux   = decodeTransactionCbor(createTxCbor(createShelleyAux()))
    const txWithShelleyMaAux = decodeTransactionCbor(createTxCbor(createShelleyMaAux()))
    const txWithAlonzoAux    = decodeTransactionCbor(createTxCbor(createAlonzoAux()))

    expect(Buffer.isBuffer(txWithShelleyAux?.auxiliaryData?.bytes)).toBe(true)
    expect(Buffer.isBuffer(txWithShelleyMaAux?.auxiliaryData?.bytes)).toBe(true)
    expect(Buffer.isBuffer(txWithAlonzoAux?.auxiliaryData?.bytes)).toBe(true)
    expect((txWithAlonzoAux?.auxiliaryData?.bytes as Buffer).buffer).toBe((txWithAlonzoAux?.bytes as Buffer).buffer)
  })

  it('supports explicit trackPositions opt-out', () => {

    const txCbor             = createTxCbor(createShelleyAux())
    const tx                 = decodeTransactionCbor(txCbor, { trackPositions: false })

    expect(tx?.bytes).toBeUndefined()
    expect(tx?.body.bytes).toBeUndefined()
    expect(tx?.witnessSet.bytes).toBeUndefined()
    expect(tx?.auxiliaryData?.bytes).toBeUndefined()
  })
})
