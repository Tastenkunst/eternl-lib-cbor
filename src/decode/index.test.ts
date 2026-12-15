import {
  describe,
  expect,
  it,
}                             from 'vitest'

import { decodeTransactionOutput as decodeBufferOutput } from '../decode-buffer'
import { type EncodedTransactionOutput } from '../encode/types'
import {
  type CborValue,
  cn,
  createCborArray,
  createCborMap,
  decodeCbor,
  encodeCborBuffer,
  isCborByteString,
}                             from '../lib'
import {
  decodeTransactionCbor,
  decodeTransactionOutput,
}                             from './index'

const createTxCbor            = () => {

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
  tx.push(null)

  return encodeCborBuffer(tx).toString('hex')
}

describe('decode', () => {

  it('rejects non-numeric transaction output keys in both decoders', () => {

    const output              = decodeCbor('a1613001') as EncodedTransactionOutput

    expect(() => decodeTransactionOutput(output)).toThrow('Invalid transaction output key')
    expect(() => decodeBufferOutput(output)).toThrow('Invalid transaction output key')
  })

  it('decodes chunkless indefinite byte strings in legacy Plutus data', () => {

    const decoded             = decodeCbor('5f000102ff')

    expect(isCborByteString(decoded)).toBe(true)
    expect(isCborByteString(decoded) && decoded.chunks[0]?.toString('hex')).toBe('000102')
  })

  it('tracks bytes through nested tx wrappers by default', () => {

    const tx                 = decodeTransactionCbor(createTxCbor())

    expect(Buffer.isBuffer(tx?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.witnessSet.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.inputs?.[0]?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.outputs?.[0]?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.outputs?.[0]?.address.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.body.certificates?.[0]?.bytes)).toBe(true)
    expect(Buffer.isBuffer(tx?.witnessSet.vKeyWitness?.[0]?.bytes)).toBe(true)

    expect((tx?.body.bytes as Buffer).buffer).toBe((tx?.bytes as Buffer).buffer)
    expect((tx?.witnessSet.bytes as Buffer).buffer).toBe((tx?.bytes as Buffer).buffer)
    expect((tx?.body.outputs?.[0]?.address.bytes as Buffer).buffer).toBe((tx?.bytes as Buffer).buffer)
  })

  it('supports explicit trackPositions opt-out', () => {

    const tx                 = decodeTransactionCbor(createTxCbor(), { trackPositions: false })

    expect(tx?.bytes).toBeUndefined()
    expect(tx?.body.bytes).toBeUndefined()
    expect(tx?.witnessSet.bytes).toBeUndefined()
  })
})
