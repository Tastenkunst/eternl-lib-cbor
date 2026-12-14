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
}                             from '../lib'
import * as strings           from './index'

const hash28                  = 'ab'.repeat(28)
const hash32                  = 'cd'.repeat(32)
const hex                     = (value: unknown) => encodeCborBuffer(value as never).toString('hex')

// Authored regressions for the failure classes in the pinned Conway corpus.
for (const [model, codec] of [['string', strings], ['buffer', buffers]] as const) {

  describe(`${model} Conway preservation`, () => {

    for (const trackPositions of [false, true]) {

      for (const raw of [
        `9f180059001c${hash28}ff`,
        `9802180198019f18051b0000000000000001ff`,
        '9f18033b7fffffffffffffff9800ff',
        '9b000000000000000218041b0000000000000000',
      ]) {

        it(`retains script heads and nested arrays (${trackPositions}, ${raw.slice(0, 12)})`, () => {

          const decoded       = codec.decodeNativeScript(decodeCbor(raw, { trackPositions }) as never)

          expect(hex(encoders.encodeNativeScript(decoded))).toBe(raw)
          expect(decoded.type.additionalInfo).toBe(24)
          expect(decoded.bytes !== undefined).toBe(trackPositions)
        })
      }

      it(`encodes script edits instead of replaying bytes (${trackPositions})`, () => {

        const decoded         = codec.decodeNativeScript(decodeCbor('9f18041801ff', { trackPositions }) as never)

        if (!('slot' in decoded)) throw new Error('Expected timelock')

        decoded.slot          = cn(256)
        expect(hex(encoders.encodeNativeScript(decoded))).toBe('9f1804190100ff')
      })

      it(`preserves transaction input heads (${trackPositions})`, () => {

        const raw             = `9802590020${hash32}190001`
        const decoded         = codec.decodeTransactionInput(decodeCbor(raw, { trackPositions }) as never)

        expect(typeof decoded.transactionId === 'string').toBe(model === 'string')
        expect(hex(encoders.encodeTransactionInput(decoded))).toBe(raw)
        decoded.index         = cn(42)
        expect(hex(encoders.encodeTransactionInput(decoded))).toBe(`9802590020${hash32}182a`)
      })

      it(`preserves body map heads and CborNumber keys (${trackPositions})`, () => {

        const raw             = 'b803180080190001801a000000021b0000000000000000'
        const decoded         = codec.decodeTransactionBody(decodeCbor(raw, { trackPositions }) as never)

        expect(hex(encoders.encodeTransactionBody(decoded))).toBe(raw)
        decoded.fee           = cn(1)
        expect(hex(encoders.encodeTransactionBody(decoded))).toBe('b803180080190001801a0000000201')
      })
    }

    for (const raw of [
      '9fa09f9f18041801ffffff',
      'da00000103bf18029f4101ff180198019f18041801ffff',
      'd90103b801180298014100',
    ]) {

      it(`preserves auxiliary container heads, field order and script arrays: ${raw}`, () => {

        for (const trackPositions of [false, true]) {

          const decoded       = codec.decodeAuxiliaryData(decodeCbor(raw, { trackPositions }) as never)!

          expect(hex(encoders.encodeAuxiliaryData(decoded))).toBe(raw)
          expect(decoded.bytes !== undefined).toBe(trackPositions)
        }
      })
    }

    it('encodes an edited auxiliary script while keeping its container framing', () => {

      const raw               = 'd90103bf180198019f18041801ffff'
      const decoded           = codec.decodeAuxiliaryData(decodeCbor(raw) as never)!

      if (!('nativeScripts' in decoded) || !decoded.nativeScripts) throw new Error('Expected scripts')

      const script            = decoded.nativeScripts[0]!

      if (!('slot' in script)) throw new Error('Expected timelock')

      script.slot             = cn(256)
      expect(hex(encoders.encodeAuxiliaryData(decoded))).toBe('d90103bf180198019f1804190100ffff')
    })

    for (const index of [0, 15, 255, 256, 704, 4095, 4096, 65535]) {

      it(`keeps governance index ${index} when encoding votes`, () => {

        const input           = `a18200581c${hash28}a1825820${hash32}${hex(cn(index))}8201f6`
        const decoded         = codec.decodeVotingProcedures(decodeCbor(input) as never)!
        const output          = encoders.encodeVotingProcedures(decoded)

        expect(hex(output)).toBe(input)
      })
    }
  })
}
