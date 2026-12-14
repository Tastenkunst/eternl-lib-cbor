import {
  describe,
  expect,
  it,
}                             from 'vitest'

import * as buffers           from '../decode-buffer'
import {
  encodeDRep,
  encodeScript,
  encodeVoter,
}                             from '../encode'
import {
  cn,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import {
  validateConwayFieldCbor,
}                             from '../validate/conway'
import * as strings           from './index'

const hash                    = 'ab'.repeat(28)

for (const [model, codec] of [['string', strings], ['buffer', buffers]] as const) {

  describe(`${model} standalone ledger fields`, () => {

    for (const trackPositions of [true, false]) {

      for (const raw of [`9f18009f180059001c${hash}ffff`, '980218015800', '820241ff', '82034100', '9f1804590002aabbff']) {

        it(`preserves serialized script payloads without inspection (${trackPositions}): ${raw.slice(0, 20)}`, () => {

          const value         = codec.decodeSerializedScript(decodeCbor(raw, { trackPositions }) as never)

          expect(encodeCborBuffer(encodeScript(value)).toString('hex')).toBe(raw)
          expect('hash' in value).toBe(false)
          expect('data' in value).toBe(false)
        })
      }

      for (const raw of [`9f180059001c${hash}ff`, `98021801581c${hash}`, '9f1802ff', '98011803']) {

        it(`preserves standalone DRep encoding (${trackPositions}): ${raw.slice(0, 20)}`, () => {

          const value         = codec.decodeDRep(decodeCbor(raw, { trackPositions }) as never)

          expect(encodeCborBuffer(encodeDRep(value)).toString('hex')).toBe(raw)
        })
      }

      for (const raw of [`9f180159001c${hash}ff`, `98021803581c${hash}`, `821b0000000000000004581c${hash}`]) {

        it(`preserves standalone voter encoding (${trackPositions}): ${raw.slice(0, 20)}`, () => {

          const value         = codec.decodeVoter(decodeCbor(raw, { trackPositions }) as never)

          expect(encodeCborBuffer(encodeVoter(value)).toString('hex')).toBe(raw)
        })
      }
    }

    it('encodes current opaque bytes and discriminators after edits', () => {

      const value             = codec.decodeSerializedScript(decodeCbor('9f1803590002aabbff', { trackPositions: false }) as never)

      value.type              = cn(4)
      value.script            = (model === 'string' ? 'ff' : Buffer.from('ff', 'hex')) as never
      expect(encodeCborBuffer(encodeScript(value)).toString('hex')).toBe('9f0441ffff')
      expect(validateConwayFieldCbor(encodeCborBuffer(encodeScript(value)), 'script')).toHaveLength(1)
    })

    for (const raw of ['80', '8101', '830141ff00', '820541ff', '822041ff', '82f500', '82018100', 'a10000']) {

      it(`rejects malformed serialized-script tuples: ${raw}`, () => {

        expect(() => codec.decodeSerializedScript(decodeCbor(raw) as never)).toThrow()
      })
    }
  })
}
