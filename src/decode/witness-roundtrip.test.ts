import {
  describe,
  expect,
  it,
}                             from 'vitest'

import * as buffers           from '../decode-buffer'
import * as encoders          from '../encode'
import {
  cn,
  decodeCbor,
  encodeCborBuffer,
  isCborMap,
}                             from '../lib'
import * as strings           from './index'

const hash                    = 'aa'.repeat(32)
const signature               = 'bb'.repeat(64)
const plutus                  = 'd8669f1bffffffffffffffff9f5f5800590002aabbffffff'
const flat                    = '9f9f18001a00000001' + plutus + '98021800190000ffff'
const map                     = 'b900019f18001a00000001ff9802' + plutus + '98021800190000'
const witnesses               = `bf18009f9f590020${hash}590040${signature}ffff1802819804590020${hash}590040${signature}580058001805${map}ff`

for (const [model, codec] of [['string', strings], ['buffer', buffers]] as const) {

  describe(`${model} witness and Plutus encoding preservation`, () => {

    for (const trackPositions of [true, false]) {

      for (const raw of [plutus, '5f580041a1590002b2c3ff', 'c25f580059000101ff']) {

        it(`preserves Plutus framing with byte tracking ${trackPositions}: ${raw.slice(0, 20)}`, () => {

          const value         = codec.decodePlutusData(decodeCbor(raw, { trackPositions }) as never)

          expect(encodeCborBuffer(encoders.encodePlutusData(value)).toString('hex')).toBe(raw)
        })
      }

      for (const raw of [flat, map]) {

        it(`preserves redeemer tuple and container heads with byte tracking ${trackPositions}: ${raw.slice(0, 20)}`, () => {

          const value         = codec.decodeRedeemers(decodeCbor(raw, { trackPositions }) as never)

          expect(encodeCborBuffer(encoders.encodeRedeemers(value)).toString('hex')).toBe(raw)
        })
      }

      it(`preserves witness tuple framing and keys with byte tracking ${trackPositions}`, () => {

        const value           = codec.decodeTransactionWitnessSet(decodeCbor(witnesses, { trackPositions }) as never)

        expect(encodeCborBuffer(encoders.encodeTransactionWitnessSet(value)).toString('hex')).toBe(witnesses)
      })
    }

    it('encodes current constructor, chunk bytes, redeemer indices and budgets after edits', () => {

      const constructor       = codec.decodePlutusData(decodeCbor(plutus, { trackPositions: false }) as never)

      if (constructor.type !== 'constr') throw new Error('Expected constructor')

      constructor.constructor = cn(10)
      expect(encodeCborBuffer(encoders.encodePlutusData(constructor)).toString('hex')).toBe('d8669f039f5f5800590002aabbffffff')

      const bytes             = codec.decodePlutusData(decodeCbor('5f5800590002aabbff', { trackPositions: false }) as never)

      if (bytes.type !== 'bytes') throw new Error('Expected bytes')

      bytes.bytes             = (model === 'buffer' ? Buffer.from('abcd1122', 'hex') : 'abcd1122') as never
      expect(encodeCborBuffer(encoders.encodePlutusData(bytes)).toString('hex')).toBe('5f5800590002abcd421122ff')

      const redeemers         = codec.decodeRedeemers(decodeCbor(map, { trackPositions: false }) as never)
      const redeemer          = redeemers[0]!
      const index             = redeemer.index

      expect(index.additionalInfo).toBe(26)
      redeemer.index          = cn(24)
      redeemer.exUnits[0]     = cn(2)
      const encoded           = encodeCborBuffer(encoders.encodeRedeemers(redeemers)).toString('hex')

      expect(encoded).toBe('b900019f18001818ff9802' + plutus + '980202190000')
      expect(index.toNumber()).toBe(1)
    })

    it('keeps Conway legacy arrays while preserving the Dijkstra map requirement and new-map default', () => {

      const body              = 'a3008001800200'
      const raw               = `84${body}a105${flat}f5f6`
      const transaction       = codec.decodeTransaction(decodeCbor(raw, { trackPositions: false }) as never)!

      expect(encodeCborBuffer(encoders.encodeTransaction(transaction, { targetEra: encoders.ERA.CONWAY })).toString('hex')).toBe(raw)
      const dijkstra          = encoders.encodeTransactionWitnessSet(transaction.witnessSet, encoders.ERA.DIJKSTRA)

      expect(isCborMap(dijkstra[0]![1])).toBe(true)
      // Replacing the decoded collection with an ordinary array opts back into
      // the era's default for newly authored redeemers.
      transaction.witnessSet.redeemers = [...transaction.witnessSet.redeemers!] as NonNullable<typeof transaction.witnessSet.redeemers>
      const conway            = encoders.encodeTransactionWitnessSet(transaction.witnessSet, encoders.ERA.CONWAY)

      expect(isCborMap(conway[0]![1])).toBe(true)
    })

    it('avoids extra chunk-head metadata for ordinary bounded bytes', () => {

      const value             = codec.decodePlutusData(decodeCbor('5f42aabb41ccff') as never)

      if (value.type !== 'bytes') throw new Error('Expected bytes')

      expect(value.chunkAdditionalInfo).toBeUndefined()
      expect(value.chunkSizes).toEqual([2, 1])
    })
  })
}
