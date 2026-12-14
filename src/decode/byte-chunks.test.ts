import {
  describe,
  expect,
  it,
}                             from 'vitest'

import * as buffers           from '../decode-buffer'
import * as encoders          from '../encode'
import {
  type CborBuffer,
  type CborByteString,
  type CborValue,
  CborHexString,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import * as strings           from './index'

const hash                    = 'ab'.repeat(28)
const chunked                 = `5f580059000e${hash.slice(0, 28)}4e${hash.slice(28)}ff`

for (const [model, codec] of [['string', strings], ['buffer', buffers]] as const) {

  describe(`${model} indefinite ledger byte strings`, () => {

    for (const trackPositions of [true, false]) {

      for (const raw of ['5fff', '5f5800ff', '5f5900005800ff', chunked]) {

        it(`preserves byte chunks (${trackPositions}): ${raw.slice(0, 24)}`, () => {

          const tree          = decodeCbor(raw, { trackPositions }) as CborByteString
          const value         = codec.decodeHashNoNull(tree)

          expect(encodeCborBuffer(encoders.encodeHashNoNull(value)).toString('hex')).toBe(raw)
          expect(encodeCborBuffer(tree).toString('hex')).toBe(raw)
          expect(tree.chunks.every(chunk => chunk.byteChunks === undefined)).toBe(true)
        })
      }

      for (const [decode, encode, raw] of [
        [codec.decodeNativeScript, encoders.encodeNativeScript, `9f1800${chunked}ff`],
        [codec.decodeNativeScript, encoders.encodeNativeScript, `82068200${chunked}`],
        [codec.decodeDRep, encoders.encodeDRep, `8201${chunked}`],
        [codec.decodeCredential, encoders.encodeCredential, `8201${chunked}`],
        [codec.decodeVoter, encoders.encodeVoter, `8204${chunked}`],
        [codec.decodeAuxiliaryData, encoders.encodeAuxiliaryData, `d90103a101819f1800${chunked}ff`],
        [codec.decodeSerializedScript, encoders.encodeScript, `82035f580041aaff`],
      ] as const) {

        it(`preserves nested chunks (${trackPositions}): ${raw.slice(0, 24)}`, () => {

          const value         = (decode as (input: never) => unknown)(decodeCbor(raw, { trackPositions }) as never)

          expect(encodeCborBuffer((encode as (value: never) => CborValue)(value as never)).toString('hex')).toBe(raw)
        })
      }
    }

    it('uses replacement credential bytes with the original chunk framing', () => {

      const value             = codec.decodeCredential(decodeCbor(`8201${chunked}`, { trackPositions: false }) as never)

      if (model === 'string') { value.hash = 'cd'.repeat(28) as never }
      else                   { (value.hash as Buffer).fill(0xcd) }

      expect(encodeCborBuffer(encoders.encodeCredential(value)).toString('hex')).toBe(`8201${chunked.replaceAll('ab', 'cd')}`)
    })
  })
}

it('encodes current Buffer content after mutation without retaining source payloads', () => {

  const tree                  = decodeCbor('5f580041aa590001bbff') as CborByteString
  const value                 = buffers.decodeHashNoNull(tree)

  value.fill(0xcc)
  expect(encodeCborBuffer(encoders.encodeHashNoNull(value)).toString('hex')).toBe('5f580041cc590001ccff')
  expect(encodeCborBuffer(tree).toString('hex')).toBe('5f580041aa590001bbff')
})

it('supports explicit reuse of chunk framing with a resized hex payload', () => {

  const original              = strings.decodeHashNoNull(decodeCbor('5f580041aa590001bbff') as never)
  const replacement           = new CborHexString('11223344')

  replacement.byteChunks      = original.byteChunks
  expect(encodeCborBuffer(encoders.encodeHashNoNull(replacement)).toString('hex')).toBe('5f5800411159000122423344ff')

  const empty                 = Buffer.alloc(0) as CborBuffer

  empty.byteChunks            = original.byteChunks
  expect(encodeCborBuffer(empty).toString('hex')).toBe('5f580040590000ff')
})

it('does not allocate chunk metadata for definite bytes', () => {

  const tree                  = decodeCbor(`581c${hash}`) as CborBuffer

  expect(buffers.decodeHashNoNull(tree)).toBe(tree)
  expect('byteChunks' in strings.decodeHashNoNull(tree)).toBe(false)
})
