import { describe, expect, it } from 'vitest'

import * as codec             from './codec'
import * as lib               from './lib'

describe('generic codec', () => {

  it('shares values and constructors with the existing lib entry', () => {

    for (const key of Object.keys(codec) as Array<keyof typeof codec>) {

      expect(codec[key]).toBe(lib[key])
    }

    expect(codec).not.toHaveProperty('encodeTransactionHash')
    expect(codec).not.toHaveProperty('encodeScriptHashBuffer')
    expect(codec).not.toHaveProperty('toSlotNo')
    expect(lib.toSlotNo).toBe(codec.cn)
  })

  it('preserves integer widths, chunk boundaries and tracked source bytes', () => {

    const hex                 = '9f18015f41014102ffff'
    const value               = codec.decodeCbor(hex, { trackPositions: true })

    expect(codec.getCborBytes(value, 'array').toString('hex')).toBe(hex)
    expect(codec.encodeCbor(value)).toBe(hex)
    expect(lib.encodeCborBuffer(value).toString('hex')).toBe(hex)
  })
})
