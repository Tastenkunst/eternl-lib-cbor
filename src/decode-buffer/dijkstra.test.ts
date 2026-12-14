import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import bodyHashes             from '../../test-fixtures/dijkstra/body-hashes.json'
import * as strings           from '../decode/dijkstra'
import { encodeCertificate }  from '../encode'
import {
  type CborValue,
  cn,
  createCborMap,
  createCborTag,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import { readCborArrayItems } from '../lib/reader'
import {
  decodeDijkstraBlockCbor,
  decodeDijkstraBlockFrames,
  decodeDijkstraBlockTransactionCbor,
  decodeDijkstraTransactionFrame,
}                             from './dijkstra'
import { dijkstraSet }        from './dijkstra-wire'
import { decodeCertificate }  from './index'

const fixture = (name: string) => readFileSync(new URL(`../../test-fixtures/dijkstra/${name}.cbor`, import.meta.url))
const map = (...entries: Array<[number, CborValue]>) => {

  const value                 = createCborMap<CborValue, CborValue>()

  value.push(...entries.map(([key, item]) => [cn(key), item] as [CborValue, CborValue]))

  return value
}

const body = () => map([0, []], [1, []], [2, cn(123)])
const blockTx = (txBody = body(), valid = true) => [txBody, map(), null, valid] as CborValue[]
const block = (transactions: CborValue[] = [], leios: CborValue = null, peras: CborValue = null) => {

  const root                  = decodeCbor(fixture('musashi-empty')) as CborValue[]
  const inner                 = root[1] as CborValue[]
  const header                = inner[0] as CborValue[]
  const headerBody            = header[0] as CborValue[]
  const blockBody             = [transactions, leios, peras]

  headerBody[6]               = cn(encodeCborBuffer(blockBody).length)
  headerBody[10]              = leios !== null
  inner[1]                   = blockBody

  return root
}

const goldenBlockTx = () => {

  const parts                 = readCborArrayItems(fixture('ledger-transaction'), 0).items

  // The independent golden is a three-field submission. Only the block producer flag is added.
  return Buffer.concat([Buffer.from([0x84]), ...parts, Buffer.from([0xf5])])
}

describe('Dijkstra block decoding from independent captures', () => {

  it.each([
    ['dijkstranet-first', 0, 64739n, 1296023n, '060b416fd53c32e94b6e45a2b03dd01dcdc914702cefe8993d4a205f471a476a'],
    ['dijkstranet-populated', 1, 66086n, 1323424n, '3ca025672aea5bbb68cc38eedb4c55a640c0e723b3c9eaf927bcd911b50fefd7'],
  ] as const)('preserves the original Praos identity and payload in %s', (name, count, height, slot, hash) => {

    const bytes               = fixture(name)
    const frames              = decodeDijkstraBlockFrames(bytes, 'praos')
    const decoded             = decodeDijkstraBlockCbor(bytes, 'praos')

    expect(frames.headerHash.toString('hex')).toBe(hash)
    expect(frames.header.blockNumber).toBe(height)
    expect(frames.header.slot).toBe(slot)
    expect(frames.header.versionInfo.highestSupportedMajorVersion).toBe(12)
    expect(frames.headerCbor.buffer).toBe(bytes.buffer)
    expect(frames.blockBodyCbor.buffer).toBe(bytes.buffer)
    expect(frames.header.ebReferencesAnnouncement).toBeNull()
    expect(frames.header.blockBodyContainsLeiosCert).toBe(false)
    expect(decoded.transactions).toHaveLength(count)
    expect(strings.decodeDijkstraBlockCbor(bytes, 'praos').transactions).toHaveLength(count)
    expect(() => decodeDijkstraBlockFrames(bytes)).toThrow()
    for (const [index, frame] of frames.txFrames.entries()) {

      expect(frame.txBodyCbor.buffer).toBe(bytes.buffer)
      expect(decoded.transactions[index]!.body.bytes).toEqual(frame.txBodyCbor)
      expect(decoded.transactions[index]!.txHash).toEqual(frame.txHash)
    }
  })

  it('does not admit Leios headers under the Praos profile', () => {

    expect(() => decodeDijkstraBlockFrames(fixture('musashi-empty'), 'praos')).toThrow()
  })

  it.each([
    ['musashi-empty', 0, 141906n, 3151629n, 'ec2095559930549ed6de94134918ed5c875b11a5ea7a6b1f101b20d90394beda'],
    ['musashi-populated', 249, 141499n, 3142493n, '9d57c065a762092193a16807dfc196577138ab8a618174bd5a2ff0c3b818162e']
  ] as const)('decodes %s and matches the independently advertised header identity', (name, count, number, slot, hash) => {

    const bytes               = fixture(name)
    const frames              = decodeDijkstraBlockFrames(bytes)
    const decoded             = decodeDijkstraBlockCbor(bytes)
    const hex                 = strings.decodeDijkstraBlockCbor(bytes.toString('hex'))

    expect(frames.kind).toBe('dijkstra')
    expect(frames.eraTag).toBe(8)
    expect(frames.headerHash.toString('hex')).toBe(hash)
    expect(frames.header.blockNumber).toBe(number)
    expect(frames.header.slot).toBe(slot)
    expect(frames.header.versionInfo).toEqual({ highestSupportedMajorVersion: 12, softwareTag: 0 })
    expect(frames.headerCbor.buffer).toBe(bytes.buffer)
    expect(frames.blockBodyCbor.buffer).toBe(bytes.buffer)
    expect(decoded.transactions).toHaveLength(count)
    expect(hex.transactions).toHaveLength(count)
    expect(hex.header.issuerVKey).toBe(frames.header.issuerVKey.toString('hex'))
    expect(decoded.leiosCertificate).toBeNull()
    expect(decoded.perasCertificate).toBeNull()

    for (const [index, frame] of frames.txFrames.entries()) {

      expect(frame.blockIndex).toBe(index)
      expect(frame.txBodyCbor.buffer).toBe(bytes.buffer)
      expect(decoded.transactions[index]!.body.bytes.equals(frame.txBodyCbor)).toBe(true)
      expect(decoded.transactions[index]!.txHash).toEqual(frame.txHash)
      expect(decoded.transactions[index]!.body.fee.gt(0)).toBe(true)
      expect(hex.transactions[index]!.body.fee.toString()).toBe(decoded.transactions[index]!.body.fee.toString())
      expect(frame.subTransactions).toEqual([])
    }

    const inner               = readCborArrayItems(bytes, 0).items[1]!

    expect(decodeDijkstraBlockFrames(inner).headerHash).toEqual(frames.headerHash)
    expect(decodeDijkstraBlockFrames(inner).eraTag).toBeUndefined()
  })

  it('decodes the independent ledger golden including its child, BLS key and current account fields', () => {

    const raw                 = goldenBlockTx()
    const tx                  = decodeDijkstraBlockTransactionCbor(raw)
    const hex                 = strings.decodeDijkstraBlockTransactionCbor(raw)

    expect(tx.body.subTransactions).toHaveLength(1)
    expect(tx.subTransactions).toHaveLength(1)
    expect(tx.body.subTransactions[0]!.parentTxHash).toEqual(tx.txHash)
    expect(tx.body.subTransactions[0]!.txHash).not.toEqual(tx.txHash)
    expect(tx.txHash.toString('hex')).toBe(bodyHashes.parent)
    expect(tx.body.subTransactions[0]!.txHash.toString('hex')).toBe(bodyHashes.child)
    expect(tx.body.subTransactions[0]!.body.bytes.equals(tx.subTransactions[0]!.txBodyCbor)).toBe(true)
    expect(tx.body.subTransactions[0]!.body.requiredTopLevelGuards).toBeDefined()
    expect(tx.body.accountBalanceIntervals).toHaveLength(3)
    expect(tx.body.startingAccountBalanceIntervals).toBeUndefined()
    expect(tx.body.accountBalanceIntervals![0]![0].length).toBe(29)
    expect(hex.body.accountBalanceIntervals![0]![0].toString()).toBe(tx.body.accountBalanceIntervals![0]![0].toString('hex'))

    const registration        = tx.body.certificates!.find(cert => 'poolParams' in cert && cert.poolParams.blsKey != null)!

    if (!('poolParams' in registration)) { throw new Error('Expected pool registration') }

    expect(registration.poolParams.blsKey!.publicKey.length).toBe(96)
    expect(registration.poolParams.blsKey!.proof.length).toBe(48)
    expect(tx.txIsValid).toBe(true)
    expect(tx.txCbor).toEqual(raw)
  })

  it('keeps failed block validity distinct from submission and child tuples', () => {

    const tx                  = decodeDijkstraBlockTransactionCbor(encodeCborBuffer(blockTx(body(), false)))

    expect(tx.txIsValid).toBe(false)
    expect(tx.auxiliaryData).toBeNull()
    expect(() => decodeDijkstraBlockTransactionCbor(encodeCborBuffer([body(), map(), false, null]))).toThrow()
    expect(() => decodeDijkstraBlockTransactionCbor(encodeCborBuffer([body(), map(), null]))).toThrow()
  })

  it('exposes present certificate containers and announcement metadata', () => {

    const bytes               = encodeCborBuffer(block([], [Buffer.from([5]), Buffer.alloc(48, 7)], Buffer.from([1, 2])))
    const decoded             = decodeDijkstraBlockCbor(bytes)

    expect(decoded.header.blockBodyContainsLeiosCert).toBe(true)
    expect(decoded.leiosCertificate?.signers).toEqual(Buffer.from([5]))
    expect(decoded.leiosCertificate?.signature).toEqual(Buffer.alloc(48, 7))
    expect(decoded.perasCertificate).toEqual(Buffer.from([1, 2]))
    expect(decodeDijkstraBlockFrames(fixture('musashi-populated')).header.ebReferencesAnnouncement?.size).toBe(132431)
  })

  it('retains exact child encodings, order and body identities', () => {

    const parent              = body()
    const child1              = [map([0, []], [1, []]), map(), null]
    const child2              = [map([0, []], [1, []], [3, cn(42)]), map(), null]

    parent.push([cn(23), createCborTag([child1, child2], cn(258))])

    const raw                 = encodeCborBuffer(blockTx(parent))
    const tx                  = decodeDijkstraBlockTransactionCbor(raw)

    expect(tx.subTransactions.map(item => item.subIndex)).toEqual([0, 1])
    expect(tx.subTransactions[0]!.txCbor).toEqual(encodeCborBuffer(child1))
    expect(tx.subTransactions[1]!.txBodyCbor).toEqual(encodeCborBuffer(child2[0]!))
    expect(tx.subTransactions[0]!.txCbor.buffer).toBe(raw.buffer)
    expect(tx.subTransactions[0]!.txHash).not.toEqual(tx.subTransactions[1]!.txHash)
  })

  it('distinguishes exact balances and open-ended intervals for parent and starting assertions', () => {

    const account             = Buffer.from('e0' + '11'.repeat(28), 'hex')
    const balances            = createCborMap<CborValue, CborValue>()
    const parent              = body()

    balances.push([account, cn(5)])
    parent.push([cn(26), balances], [cn(27), Object.assign(createCborMap<CborValue, CborValue>(), [[account, [cn(3), null]]])])
    parent.push([cn(24), Object.assign(createCborMap<CborValue, CborValue>(), [[[cn(0), Buffer.alloc(28, 7)], null]])])

    const tx                  = decodeDijkstraBlockTransactionCbor(encodeCborBuffer(blockTx(parent)))

    expect(tx.body.accountBalanceIntervals![0]![1].toString()).toBe('5')
    expect(Array.from(tx.body.startingAccountBalanceIntervals![0]![1] as [ReturnType<typeof cn>, null], coin => coin?.toFixed() ?? null)).toEqual(['3', null])
    expect(tx.body.requiredTopLevelGuards).toHaveLength(1)
    expect(tx.body.requiredTopLevelGuards![0]![1]).toBeNull()
  })

  it('rejects malformed header fields, certificate sizes and body-size mismatches', () => {

    for (const [index, value] of [[0, cn(-1)], [3, Buffer.alloc(31)], [9, [cn(12)]], [10, cn(0)], [11, [Buffer.alloc(31), cn(1)]], [6, cn(99)]] as Array<[number, CborValue]>) {

      const root              = block()
      const inner             = root[1] as CborValue[]
      const header            = inner[0] as CborValue[]

      const fields            = header[0] as CborValue[]

      fields[index]           = value
      expect(() => decodeDijkstraBlockFrames(encodeCborBuffer(root))).toThrow()
    }

    expect(() => decodeDijkstraBlockFrames(encodeCborBuffer(block([], [Buffer.alloc(8193), Buffer.alloc(48)])))).toThrow('bitfield')
    expect(() => decodeDijkstraBlockFrames(encodeCborBuffer(block([], [Buffer.alloc(1), Buffer.alloc(47)])))).toThrow()
  })

  it.each([Buffer.from('82'), Buffer.concat([fixture('musashi-empty'), Buffer.from([0])]), encodeCborBuffer([cn(7), []])])('rejects truncated, trailing or wrong-era blocks', raw => {

    expect(() => decodeDijkstraBlockFrames(raw)).toThrow()
  })

  it('rejects invalid hex without silently truncating it and accepts a wide legal set tag', () => {

    expect(() => decodeDijkstraBlockFrames(fixture('musashi-empty').toString('hex') + 'gg')).toThrow('invalid CBOR hex')
    expect(() => decodeDijkstraBlockFrames('820')).toThrow('invalid CBOR hex')
    expect(dijkstraSet(Buffer.from('db000000000000010280', 'hex'))).toEqual([])
  })

  it.each([2, 13, 16, 17, 23, 27])('rejects parent-only child body field %i', key => {

    const parent              = body()

    parent.push([cn(23), [[map([0, []], [1, []], [key, cn(0)]), map(), null]]])
    expect(() => decodeDijkstraTransactionFrame(encodeCborBuffer(blockTx(parent)))).toThrow('parent-only')
  })

  it('rejects duplicate fields, empty child sets, malformed validity and legacy redeemer arrays', () => {

    const duplicate           = body()

    duplicate.push([cn(2), cn(8)])
    expect(() => decodeDijkstraTransactionFrame(encodeCborBuffer(blockTx(duplicate)))).toThrow('duplicate')
    expect(() => decodeDijkstraTransactionFrame(encodeCborBuffer(blockTx(map([0, []], [1, []], [2, cn(1)], [23, []]))))).toThrow('empty subtransaction')
    expect(() => decodeDijkstraTransactionFrame(encodeCborBuffer([body(), map(), null, cn(1)]))).toThrow('boolean')
    expect(() => decodeDijkstraBlockTransactionCbor(encodeCborBuffer([body(), map([5, []]), null, true]))).toThrow('map form')
  })

  it('decodes and re-encodes all three pool BLS field variants without shifting amounts', () => {

    const tx                  = decodeDijkstraBlockTransactionCbor(goldenBlockTx())
    const registration        = tx.body.certificates!.find(cert => 'poolParams' in cert && cert.poolParams.blsKey != null)!
    const encoded             = encodeCertificate(registration) as CborValue[]

    for (const bls of [encoded[3], null, undefined]) {

      const variant           = [...encoded.slice(0, 3), ...(bls === undefined ? [] : [bls]), ...encoded.slice(4)]
      const decoded           = decodeCertificate(decodeCbor(encodeCborBuffer(variant)) as never)

      if (!('poolParams' in decoded)) { throw new Error('Expected pool registration') }

      expect(decoded.poolParams.pledge.toString()).toBe(encoded[4]!.toString())
      expect(encodeCborBuffer(encodeCertificate(decoded))).toEqual(encodeCborBuffer(variant))
    }
  })
})
