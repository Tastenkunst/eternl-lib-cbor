import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import bodyHashes             from '../../test-fixtures/dijkstra/body-hashes.json'
import * as strings           from '../decode/dijkstra'
import {
  decodeTransactionCbor       as decodeLegacyString,
}                             from '../decode/index'
import {
  type CborValue,
  cn,
  createCborMap,
  createCborTag,
  encodeCborBuffer,
  isCborNumber,
}                             from '../lib'
import { readCborArrayItems } from '../lib/reader'
import {
  decodeDijkstraBlockTransactionCbor,
  decodeDijkstraSubmissionCbor,
  decodeDijkstraSubmissionFrame,
}                             from './dijkstra'
import {
  decodeTransactionCbor       as decodeLegacyBuffer,
}                             from './index'

const golden                 = readFileSync(new URL('../../test-fixtures/dijkstra/ledger-transaction.cbor', import.meta.url))
const goldenParts            = readCborArrayItems(golden, 0).items
const map = (...entries: Array<[CborValue, CborValue]>) => Object.assign(createCborMap<CborValue, CborValue>(), entries)
const body = () => map([cn(0), []], [cn(1), []], [cn(2), cn(123)])
const submission = (txBody: CborValue = body(), witnesses: CborValue = map(), aux: CborValue = null) => encodeCborBuffer([txBody, witnesses, aux])
const hex = (value: Buffer | String | string) => Buffer.isBuffer(value) ? value.toString('hex') : value.toString()
const balanceValue            = (value: Parameters<typeof isCborNumber>[0]): unknown =>
  isCborNumber(value)
    ? value.toFixed()
    : (value as Array<ReturnType<typeof cn> | null>).map((coin) => coin?.toFixed() ?? null)
const codecs                 = [
  { name: 'buffer', decode: decodeDijkstraSubmissionCbor, block: decodeDijkstraBlockTransactionCbor },
  { name: 'string', decode: strings.decodeDijkstraSubmissionCbor, block: strings.decodeDijkstraBlockTransactionCbor }
]

describe.each(codecs)('Dijkstra $name submission decoding', ({ decode, block }) => {

  it.each(['flagless', 'legacy-true'] as const)('decodes the ledger golden directly as %s with current child/account/BLS models', format => {

    const raw                 = format === 'flagless' ? golden : Buffer.concat([Buffer.from([0x84]), goldenParts[0]!, goldenParts[1]!, Buffer.from([0xf5]), goldenParts[2]!])
    const decoded             = decode(raw)
    const included            = block(Buffer.concat([Buffer.from([0x84]), ...goldenParts, Buffer.from([0xf5])]))

    expect(decoded.kind).toBe('dijkstra-submission')
    expect(decoded.submissionFormat).toBe(format)
    expect(decoded).not.toHaveProperty('txIsValid')
    expect(decoded).not.toHaveProperty('blockIndex')
    expect(decoded.txCbor).toBe(raw)
    expect(decoded.txHash.toString('hex')).toBe(bodyHashes.parent)
    expect(decoded.body.subTransactions[0]!.txHash.toString('hex')).toBe(bodyHashes.child)
    expect(decoded.body.subTransactions[0]!.parentTxHash).toEqual(decoded.txHash)
    expect(decoded.body.subTransactions[0]!.subIndex).toBe(0)
    expect(decoded.body.subTransactions[0]!.body.requiredTopLevelGuards).toBeDefined()
    expect(decoded.body.accountBalanceIntervals).toHaveLength(3)
    expect(hex(decoded.body.accountBalanceIntervals![0]![0])).toBe('f1a9bfee58b8bda1a3df2861735baacb11b594c51dcfe49a4f2a6ea1c4')
    expect(decoded.body.accountBalanceIntervals!.map(item => balanceValue(item[1]))).toEqual([
      ['100', '5000'],
      [null, '10000'],
      ['500', null]
    ])

    const registration        = decoded.body.certificates!.find(cert => 'poolParams' in cert && cert.poolParams.blsKey != null)!

    if (!('poolParams' in registration)) { throw new Error('Golden is missing BLS registration') }

    expect(hex(registration.poolParams.blsKey!.publicKey)).toHaveLength(192)
    expect(hex(registration.poolParams.blsKey!.proof)).toHaveLength(96)
    expect(decoded.body).toEqual(included.body)
    expect(decoded.witnessSet).toEqual(included.witnessSet)
    expect(decoded.auxiliaryData).toEqual(included.auxiliaryData)
    expect(decode(raw.toString('hex')).txHash).toEqual(decoded.txHash)

    for (const frame of [decoded, ...decoded.body.subTransactions]) {

      for (const bytes of [frame.txCbor, frame.txBodyCbor, frame.txWitnessCbor, frame.txAuxCbor]) {

        expect(bytes.buffer).toBe(raw.buffer)
        expect(bytes.byteOffset).toBeGreaterThanOrEqual(raw.byteOffset)
        expect(bytes.byteOffset + bytes.length).toBeLessThanOrEqual(raw.byteOffset + raw.length)
      }

      expect(frame.body.bytes.equals(frame.txBodyCbor)).toBe(true)
      expect(frame.body.bytes.buffer).toBe(raw.buffer)
      expect(frame.body.bytes.byteOffset).toBe(frame.txBodyCbor.byteOffset)
    }
  })

  it('retains parent guards, direct deposits and exact/starting assertions with independently witnessed children', () => {

    const account             = Buffer.from('e0' + '11'.repeat(28), 'hex')
    const guards              = map([[cn(1), Buffer.alloc(28, 7)], null])
    const deposits            = map([account, cn(12)])
    const balances            = map([account, cn(42)])
    const witnesses           = map([cn(0), [[Buffer.alloc(32, 8), Buffer.alloc(64, 9)]]], [cn(8), [Buffer.from('0102', 'hex')]])
    const aux                 = createCborTag(map([cn(0), map([cn(7), 'child metadata'])]), cn(259))
    const first               = map([cn(0), []], [cn(1), []], [cn(24), guards], [cn(25), deposits], [cn(26), balances])
    const second              = map([cn(0), []], [cn(1), []], [cn(3), cn(99)])
    const parent              = body()

    parent.push([cn(23), createCborTag([[first, witnesses, aux], [second, map(), null]], cn(258))])
    parent.push([cn(24), guards], [cn(25), deposits], [cn(26), balances], [cn(27), map([account, [cn(3), null]])])

    const decoded             = decode(submission(parent))
    const child               = decoded.body.subTransactions[0]!

    expect(decoded.body.requiredTopLevelGuards).toHaveLength(1)
    expect(hex(decoded.body.requiredTopLevelGuards![0]![0].hash)).toBe('07'.repeat(28))
    expect(balanceValue(decoded.body.startingAccountBalanceIntervals![0]![1])).toEqual(['3', null])

    for (const current of [decoded.body, child.body]) {

      expect(balanceValue(current.accountBalanceIntervals![0]![1])).toBe('42')
      expect(hex(current.accountBalanceIntervals![0]![0])).toBe(account.toString('hex'))
      expect(current.directDeposits![0]!.coin.toString()).toBe('12')
      expect(hex(current.directDeposits![0]!.rewardAccount)).toBe(account.toString('hex'))
      expect(current.requiredTopLevelGuards![0]![1]).toBeNull()
    }

    expect(child.witnessSet.vKeyWitness).toHaveLength(1)
    expect(hex(child.witnessSet.vKeyWitness![0]!.vkey)).toBe('08'.repeat(32))
    expect(child.witnessSet.plutusV4Script).toHaveLength(1)
    expect(child.txAuxCbor).toEqual(encodeCborBuffer(aux))
    expect(child.auxiliaryData).not.toBeNull()
    expect(child.body).not.toHaveProperty('startingAccountBalanceIntervals')
    expect(child).not.toHaveProperty('txIsValid')
    expect(decoded.body.subTransactions.map(item => item.subIndex)).toEqual([0, 1])
    expect(child.txHash).not.toEqual(decoded.body.subTransactions[1]!.txHash)
    expect(decoded.witnessSet.vKeyWitness).toBeUndefined()
  })

  it('keeps noncanonical integer encoding, raw identities and indefinite tuple boundaries', () => {

    // The fee's zero uses an extra byte; the expected ID is from Python hashlib.blake2b(digest_size=32).
    const raw                 = Buffer.from('9fa300800180021800a0f6ff', 'hex')
    const decoded             = decode(raw)

    expect(decoded.txCbor).toBe(raw)
    expect(decoded.body.fee.toString()).toBe('0')
    expect(decoded.txBodyCbor.toString('hex')).toBe('a300800180021800')
    expect(decoded.txHash.toString('hex')).toBe('63ffc1d1549843b64a70ffaaa75ae11239da276263da3e6545b9836ab2b41a11')
    expect(decoded.txHash).not.toEqual(decode(Buffer.from('83a3008001800200a0f6', 'hex')).txHash)
  })

  it.each([
    [false, null], [null, true], [null, false], [cn(1), null], [true], [false], [true, true], [true, null, null]
  ])('rejects submitted false, misplaced flags and wrong tuple lengths: %j', (...tail) => {

    expect(() => decode(encodeCborBuffer([body(), map(), ...tail]))).toThrow()
  })

  it.each([false, true])('rejects array redeemers in %s child position', inChild => {

    const badWitness          = map([cn(5), []])
    const parent              = body()

    if (inChild) { parent.push([cn(23), [[map([cn(0), []], [cn(1), []]), badWitness, null]]]) }

    expect(() => decode(submission(parent, inChild ? map() : badWitness))).toThrow('redeemers must use map form')
  })

  it('rejects missing parent fields, child starting assertions, duplicate fields and malformed byte streams', () => {

    const parent              = body()

    parent.push([cn(23), [[map([cn(0), []], [cn(1), []], [cn(27), map()]), map(), null]]])

    expect(() => decode(submission(parent))).toThrow('parent-only field')
    expect(() => decode(submission(map([cn(0), []], [cn(1), []])))).toThrow('missing required')
    expect(() => decode(submission(map(...body(), [cn(2), cn(3)])))).toThrow('duplicate field')
    expect(() => decode(submission(body(), map([cn(0), []], [cn(0), []])))).toThrow('duplicate field')
    expect(() => decode(Buffer.concat([golden, Buffer.from([0])]))).toThrow()
    expect(() => decode(golden.subarray(0, -1))).toThrow()
    expect(() => decode(golden.toString('hex') + 'z0')).toThrow('invalid CBOR hex')
    expect(() => decode('830')).toThrow('invalid CBOR hex')
  })
})

it('raw submission framing shares strict tuple and witness rules without fabricating block metadata', () => {

  const frame                 = decodeDijkstraSubmissionFrame(golden)

  expect(frame.txCbor).toBe(golden)
  expect(frame.txBodyCbor.buffer).toBe(golden.buffer)
  expect(frame.txHash.toString('hex')).toBe(bodyHashes.parent)
  expect(frame.subTransactions[0]!.txHash.toString('hex')).toBe(bodyHashes.child)
  expect(frame).not.toHaveProperty('body')
  expect(frame).not.toHaveProperty('blockIndex')
  expect(frame).not.toHaveProperty('txIsValid')
  expect(() => decodeDijkstraSubmissionFrame(encodeCborBuffer([body(), map(), false, null]))).toThrow('must be true')
  expect(() => decodeDijkstraSubmissionFrame(encodeCborBuffer([body(), map(), null, true]))).toThrow('expected boolean')
  expect(() => decodeDijkstraSubmissionFrame(encodeCborBuffer([body(), map(), true]))).toThrow('expected auxiliary')
  expect(() => decodeDijkstraSubmissionFrame(submission(body(), map([cn(5), []])))).toThrow('redeemers must use map form')
})

it('preserves the historical generic decoders and producer-supplied failed block flag', () => {

  const oldSubmission         = encodeCborBuffer([body(), map(), false, null])
  const failedBlock           = encodeCborBuffer([body(), map(), null, false])

  expect(decodeLegacyBuffer(oldSubmission)).toBeDefined()
  expect(decodeLegacyString(oldSubmission)).toBeDefined()
  expect(decodeDijkstraBlockTransactionCbor(failedBlock).txIsValid).toBe(false)
  expect(strings.decodeDijkstraBlockTransactionCbor(failedBlock).txIsValid).toBe(false)
  expect(() => decodeDijkstraSubmissionCbor(oldSubmission)).toThrow('must be true')
})
