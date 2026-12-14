import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  type IAddress,
  decodeTransactionCbor,
  decodeTransactionOutput,
  stripAttachedBytes,
}                             from './decode'
import {
  decodePlutusData,
  decodeTransactionCbor       as decodeTransactionCborBuffer,
}                             from './decode-buffer'
import {
  type EncodedPlutusData,
  type EncodedTransactionOutput,
}                             from './encode'
import {
  type CborValue,
  cn,
  createCborArray,
  createCborMap,
  decodeCbor,
  encodeCborBuffer,
}                             from './lib'

const getPaymentCredential    = (
  address:                    IAddress | undefined
): { bytes?: unknown } | undefined => {

  if (!address || !('paymentCred' in address)) { return undefined }

  return address.paymentCred as { bytes?: unknown }
}

const createMetadataBytesMap  = () => {

  const metadata             = createCborMap<CborValue, CborValue>()

  metadata.push([ cn(0), Buffer.from('aabb', 'hex') ])

  return metadata
}

const createTxCbor            = (
  auxiliaryData:              CborValue | null = null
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

const createTransactionOutputCbor = () => {

  const output               = createCborArray<CborValue>()

  output.push(Buffer.concat([ Buffer.from([ 0x61 ]), Buffer.alloc(28, 0x02) ]))
  output.push(cn(5))
  output.push(Buffer.alloc(32, 0x03))

  return encodeCborBuffer(output).toString('hex')
}

describe('stripAttachedBytes', () => {

  it('mutates decoded transaction graphs in place and is idempotent', () => {

    const tx                 = decodeTransactionCbor(createTxCbor(createMetadataBytesMap()))

    expect(tx).toBeDefined()
    expect(Buffer.isBuffer(tx?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.witnessSet.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.inputs?.[0]?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.outputs?.[0]?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.outputs?.[0]?.address.bytes)).toBe(true)

    const paymentCred        = getPaymentCredential(tx?.body.outputs?.[0]?.address)
    const metadata           = tx?.auxiliaryData && 'metadata' in tx.auxiliaryData
      ? tx.auxiliaryData.metadata?.[0]?.[1]
      : undefined

    const stripped           = stripAttachedBytes(tx)

    expect(stripped).toBe(tx)
    expect(tx?.bytes).toBeUndefined()
    expect(tx?.body.bytes).toBeUndefined()
    expect(tx?.witnessSet.bytes).toBeUndefined()
    expect(tx?.body.inputs?.[0]?.bytes).toBeUndefined()
    expect(tx?.body.outputs?.[0]?.bytes).toBeUndefined()
    expect(tx?.body.outputs?.[0]?.address.bytes).toBeUndefined()
    expect(paymentCred?.bytes).toBeUndefined()
    expect(tx?.body.certificates?.[0]?.bytes).toBeUndefined()
    expect(tx?.witnessSet.vKeyWitness?.[0]?.bytes).toBeUndefined()
    expect(tx?.auxiliaryData?.bytes).toBeUndefined()
    expect((metadata as { bytes?: { toString(): string } } | undefined)?.bytes?.toString()).toBe('aabb')

    expect(stripAttachedBytes(tx)).toBe(tx)
    expect(tx?.body.outputs?.[0]?.address.bytes).toBeUndefined()
  })

  it('removes attached bytes from output graphs without dropping semantic fields', () => {

    const output             = decodeTransactionOutput(
      decodeCbor(createTransactionOutputCbor(), { trackPositions: true }) as EncodedTransactionOutput
    )

    expect(Buffer.isBuffer(output.bytes)).toBe(true)
    expect(Buffer.isBuffer(output.address.bytes)).toBe(true)
    expect(Buffer.isBuffer(output.datum?.bytes)).toBe(true)

    const stripped           = stripAttachedBytes(output)
    const paymentCred        = getPaymentCredential(output.address)

    expect(stripped).toBe(output)
    expect(output.bytes).toBeUndefined()
    expect(output.address.bytes).toBeUndefined()
    expect(paymentCred?.bytes).toBeUndefined()
    expect(output.datum?.bytes).toBeUndefined()
  })

  it('preserves semantic bytes for decode-buffer plutus data and metadata entries', () => {

    const tx                 = decodeTransactionCborBuffer(createTxCbor(createMetadataBytesMap()))
    const plutusData         = decodePlutusData(
      decodeCbor('42aabb') as EncodedPlutusData
    ) as { bytes: Buffer }
    const metadata           = tx?.auxiliaryData && 'metadata' in tx.auxiliaryData
      ? tx.auxiliaryData.metadata?.[0]?.[1]
      : undefined
    const wrapped            = { tx, plutusData }

    expect(Buffer.isBuffer(tx?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.auxiliaryData?.bytes)).toBe(true)
    expect(Buffer.isBuffer((metadata as { bytes?: Buffer } | undefined)?.bytes)).toBe(true)
    expect(Buffer.isBuffer(plutusData.bytes)).toBe(true)

    stripAttachedBytes(wrapped)

    expect(tx?.bytes).toBeUndefined()
    expect(tx?.auxiliaryData?.bytes).toBeUndefined()
    expect(Buffer.isBuffer((metadata as { bytes?: Buffer } | undefined)?.bytes)).toBe(true)
    expect((metadata as { bytes?: Buffer } | undefined)?.bytes?.toString('hex')).toBe('aabb')
    expect(Buffer.isBuffer(plutusData.bytes)).toBe(true)
    expect(plutusData.bytes.toString('hex')).toBe('aabb')
  })
})

it('strips deep shared and cyclic graphs in place while retaining semantic byte values', () => {

  const leaf                  = { type: 'bytes', bytes: Buffer.from('aabb', 'hex') }
  const root                  = { bytes: Buffer.alloc(1), children: [] as unknown[] }
  let current                 = root

  for (let n = 0; n < 20_000; n++) {

    const next                = { bytes: Buffer.alloc(1), children: [] as unknown[] }

    current.children.push(next)
    current                   = next
  }

  current.children.push(root, leaf, leaf)
  expect(stripAttachedBytes(root)).toBe(root)

  let node                    = root

  for (let n = 0; n < 20_000; n++) {

    if (node.bytes !== undefined) throw new Error(`Attached bytes retained at ${n}`)

    node                      = node.children[0] as typeof root
  }

  expect(node.bytes).toBeUndefined()
  expect(node.children[0]).toBe(root)
  expect(leaf.bytes.toString('hex')).toBe('aabb')
  expect(stripAttachedBytes(root)).toBe(root)
})
