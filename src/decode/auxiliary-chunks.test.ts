import { expect, it }         from 'vitest'

import * as buffers           from '../decode-buffer'
import * as encoders          from '../encode'
import {
  CborString,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import * as strings           from './index'

// Includes empty chunks, UTF-8, nested lists, map keys and non-minimal chunk heads.
const values                  = [
  '5fff', '7fff', '5f404100420102ff', '7f607802c3a979000161ff',
  '815f590002aabb5b0000000000000001ccff',
  'a17f780161ff5f580101ff',
]

for (const [model, codec] of [['string', strings], ['buffer', buffers]] as const) {

  for (const trackPositions of [false, true]) {

    for (const value of values) {

      it(`${model} preserves metadata chunks ${value} (${trackPositions})`, () => {

        for (const raw of [`a100${value}`, `82a100${value}80`, `d90103a100a100${value}`]) {

          const decoded       = codec.decodeAuxiliaryData(decodeCbor(raw, { trackPositions }) as never)!

          expect(encodeCborBuffer(encoders.encodeAuxiliaryData(decoded)).toString('hex')).toBe(raw)
        }
      })
    }

    it(`${model} encodes edited metadata instead of old chunks (${trackPositions})`, () => {

      const decoded           = codec.decodeAuxiliaryData(decodeCbor('a100827f6161ff5f4101ff', { trackPositions }) as never)!

      if (!('metadata' in decoded) || !decoded.metadata) throw new Error('Expected metadata')

      const list              = decoded.metadata[0]![1]

      if (!('list' in list)) throw new Error('Expected list')

      const [text, bytes]      = list.list

      if (!text || !('text' in text) || !bytes || !('bytes' in bytes)) throw new Error('Expected text and bytes')

      text.text               = new CborString('🙂', false)
      bytes.bytes             = (model === 'string' ? '0203' : Buffer.from('0203', 'hex')) as never
      expect(encodeCborBuffer(encoders.encodeAuxiliaryData(decoded)).toString('hex')).toBe('a1008264f09f9982420203')
    })
  }
}
