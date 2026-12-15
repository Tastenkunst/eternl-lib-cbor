import assert                 from 'node:assert/strict'
import { createHash }         from 'node:crypto'

import { readFileSync }       from 'node:fs'

import { expect, it }         from 'vitest'

import manifest               from '../../test-fixtures/preview/deep-metadata.json'
import * as buffers           from '../decode-buffer'
import {
  type EncodedPlutusData,
}                             from '../encode/types'
import {
  extractTransactionFacts,
}                             from '../facts'
import {
  type CborArray,
  decodeCbor,
  encodeCborBuffer,
  encodeTransactionHash,
}                             from '../lib'
import { readCborArrayItems } from '../lib/reader'
import {
  mergeTransactionWitnessSetIntoTransactionCbor,
}                             from '../lib/witness'
import { decodeMetadataHex }  from '../metadata/metadatum'
import * as strings           from './index'
import { stripAttachedBytes } from './stripAttachedBytes'

const raw                     = readFileSync(new URL('../../test-fixtures/preview/deep-metadata.cbor', import.meta.url))
const depth                   = 8_000
const keyHash                 = 'ab'.repeat(28)
const leafBytes               = `581c${keyHash}`

// Construct raw bytes directly: the authoring encoder is deliberately not part
// of these accepted-chain decoding tests.
const shapes                  = [
  { name: 'list', prefix: '81', suffix: '', field: 'list', index: 0 },
  { name: 'indefinite list', prefix: '9f', suffix: 'ff', field: 'list', index: 0 },
  { name: 'map key', prefix: 'a1', suffix: '00', field: 'map', index: 0 },
  { name: 'map value', prefix: 'a100', suffix: '', field: 'map', index: 1 },
] as const

type NestedData               = strings.TransactionMetadatum | buffers.TransactionMetadatum
                              | strings.PlutusData | buffers.PlutusData

// Iterative assertions avoid making the test runner recurse through the tree.
const descend                 = (root: NestedData, field: 'map' | 'list', index: 0 | 1, count: number) => {

  let value                   = root

  for (let n = 0; n < count; n++) {

    if (field === 'map') {

      assert(value.type === 'map' && value.map.length === 1, `Incorrect map at depth ${n}`)
      value                   = value.map[0]![index]
    }

    else {

      assert(value.type === 'list' && value.list.length === 1, `Incorrect list at depth ${n}`)
      value                   = value.list[0]!
    }
  }

  return value
}

const integerValue            = (datum: NestedData) => {

  assert(datum.type === 'integer')

  return datum.value.toNumber()
}

for (const [name, codec] of [['buffer', buffers], ['string', strings]] as const) {

  it(`${name}: preserves the real preview transaction and all 16,053 metadata lists`, () => {

    expect(createHash('sha256').update(raw).digest('hex')).toBe(manifest.sha256)

    for (const trackPositions of [true, false]) {

      const tx                = codec.decodeTransactionCbor(raw, { trackPositions })!
      const metadata          = tx.auxiliaryData!.metadata!

      expect(metadata).toHaveLength(1)
      expect(metadata[0]![0].toNumber()).toBe(manifest.metadataLabel)
      expect(integerValue(descend(metadata[0]![1], 'list', 0, manifest.listDepth))).toBe(manifest.leafInteger)

      if (trackPositions) {

        expect(tx.body.bytes!.equals(readCborArrayItems(raw, 0).items[0]!)).toBe(true)
        expect(tx.auxiliaryData!.bytes!.equals(readCborArrayItems(raw, 0).items.at(-1)!)).toBe(true)
        expect(encodeTransactionHash(tx.body)).toBe(manifest.transactionHash)
      }

      expect(stripAttachedBytes(tx)).toBe(tx)
      expect(tx.body.bytes).toBeUndefined()
      expect(integerValue(descend(metadata[0]![1], 'list', 0, manifest.listDepth))).toBe(0)
    }
  })

  for (const shape of shapes) {

    const hex                 = shape.prefix.repeat(depth) + leafBytes + shape.suffix.repeat(depth)

    it(`${name}: decodes deeply nested metadata and Plutus ${shape.name} without losing the leaf`, () => {

      for (const trackPositions of [true, false]) {

        const value           = codec.decodePlutusData(decodeCbor(hex, { trackPositions }) as EncodedPlutusData)
        const leaf            = descend(value, shape.field, shape.index, depth)
        const metadata        = codec.decodeTransactionCbor(`84a3008001800200a0f5a101${hex}`, { trackPositions })!.auxiliaryData!.metadata![0]![1]

        assert(leaf.type === 'bytes')
        expect(Buffer.isBuffer(leaf.bytes) ? leaf.bytes.toString('hex') : leaf.bytes.toString()).toBe(keyHash)
        expect(descend(metadata, shape.field, shape.index, depth).type).toBe('bytes')
        if (trackPositions) expect((value as { bytes: Buffer }).bytes.equals(Buffer.from(hex, 'hex'))).toBe(true)
      }
    })
  }

  for (const [tag, prefix, constructor] of [[121, 'd87981', 0], [1280, 'd9050081', 1280], [102, 'd866820081', 7]] as const) {

    it(`${name}: walks constructor ${tag} fields and preserves the existing constructor model`, () => {

      const hex               = prefix.repeat(depth) + 'c35f41aa41bbff'
      const value             = codec.decodePlutusData(decodeCbor(hex, { trackPositions: true }) as EncodedPlutusData)
      let current             = value

      for (let n = 0; n < depth; n++) {

        assert(current.type === 'constr' && current.tag.toNumber() === tag && current.constructor.toNumber() === constructor,
          `Incorrect constructor at depth ${n}`)

        current               = current.fields[0]!
      }

      assert(current.type === 'bytes')
      expect(current.tag?.toNumber()).toBe(3)
      expect(current.chunkSizes).toEqual([1, 1])
      expect(Buffer.isBuffer(current.bytes) ? current.bytes.toString('hex') : current.bytes.toString()).toBe('aabb')
      expect((value as { bytes: Buffer }).bytes.equals(Buffer.from(hex, 'hex'))).toBe(true)
    })
  }

  it(`${name}: preserves duplicate map keys, order and non-minimal encodings`, () => {

    const hex                 = 'bf18019f1818ff180142aabbff'
    const value               = codec.decodePlutusData(decodeCbor(hex, { trackPositions: true }) as EncodedPlutusData)
    const metadata            = codec.decodeTransactionCbor(`84a3008001800200a0f5a101${hex}`)!.auxiliaryData!.metadata![0]![1]

    for (const result of [value, metadata]) {

      assert(result.type === 'map')

      const map: CborArray<[NestedData, NestedData]> = result.map
      const [key, item]       = map[0]!

      assert(key.type === 'integer' && item.type === 'list')

      const list: CborArray<NestedData> = item.list

      assert(list[0]?.type === 'integer')
      expect(map.map(([k]) => integerValue(k))).toEqual([1, 1])
      expect(key.bytes?.toString('hex')).toBe('1801')
      expect(list[0].bytes?.toString('hex')).toBe('1818')
      expect(list.encoding).toBe('indefinite')
      expect(map.encoding).toBe('indefinite')
      expect(result.bytes?.toString('hex')).toBe(hex)
    }
  })

  it(`${name}: rejects unsupported leaves and truncated deep values without a stack overflow`, () => {

    expect(() => codec.decodePlutusData(decodeCbor('81'.repeat(depth) + 'f5') as EncodedPlutusData)).toThrow('Unknown PlutusData')
    expect(() => codec.decodeTransactionCbor('84a3008001800200a0f5a101' + '81'.repeat(depth) + 'f5')).toThrow('Unknown Metadatum')
    expect(() => decodeCbor('81'.repeat(depth))).toThrow(/Unexpected end|end of|bounds|EOF/i)
  })
}

it('extracts history facts from the real preview transaction without losing metadata', () => {

  const facts                 = extractTransactionFacts(raw, manifest.block.era)

  expect(facts.isValid).toBe(true)
  expect(facts.credentials.length).toBeGreaterThan(0)
  expect(facts.metadataText).toEqual([])
})

it('extracts the deepest credentials from inline datums, witness datums and redeemers', () => {

  const data                  = Buffer.from('d87981'.repeat(4_000) + leafBytes, 'hex')
  const address               = `581d60${'11'.repeat(28)}`
  const output                = `a300${address}0101028201d818${encodeCborBuffer(data).toString('hex')}`
  const tx                    = `84a300800181${output}0200a20481${data.toString('hex')}0581840000${data.toString('hex')}820000f5f6`
  const facts                 = extractTransactionFacts(Buffer.from(tx, 'hex'), 7)
  const reasons               = facts.credentials.filter(fact => fact.hash === keyHash).map(fact => fact.reason).sort()

  expect(reasons).toEqual(['datum-bytes', 'inline-datum-bytes', 'redeemer-bytes'])
})

it('decodes deeply nested metadata through the public metadata utility with its normalization and leaf validation intact', () => {

  const decoded               = decodeMetadataHex('81'.repeat(depth) + '00')

  assert(decoded.type === 'list')
  expect(integerValue(descend(decoded, 'list', 0, depth))).toBe(0)
  expect(Object.keys(decoded.list)).toEqual(['0'])
  expect(() => decodeMetadataHex('81'.repeat(depth) + '5841' + '00'.repeat(65))).toThrow('max 64 bytes')
})

it('merges a witness without traversing deep metadata recursively or changing its original bytes', () => {

  const witness               = strings.createVKeyWitness('11'.repeat(32) as never, '22'.repeat(64) as never)
  const merged                = mergeTransactionWitnessSetIntoTransactionCbor(raw.toString('hex'), { vKeyWitness: [witness] })
  const before                = readCborArrayItems(raw, 0).items
  const after                 = readCborArrayItems(Buffer.from(merged, 'hex'), 0).items

  expect(after[0]!.equals(before[0]!)).toBe(true)
  expect(after.at(-1)!.equals(before.at(-1)!)).toBe(true)
  expect(after[1]!.length).toBeGreaterThan(before[1]!.length)
})
