import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  readCborArrayItems,
  skipCborItem,
  sliceCborItem,
}                             from './reader'

describe('buffer CBOR item boundaries', () => {

  it.each(['f820', 'f93c00', 'fa3f800000', 'fb3ff0000000000000'])('keeps the next item after %s intact', hex => {

    const item                = Buffer.from(hex, 'hex')
    const stream              = Buffer.concat([item, Buffer.from([0x01])])

    expect(skipCborItem(stream, 0)).toBe(item.length)
    expect(sliceCborItem(stream, 0)).toEqual(item)
    expect(sliceCborItem(stream, item.length)).toEqual(Buffer.from([1]))

    const array               = Buffer.concat([Buffer.from([0x82]), stream])
    const decoded             = readCborArrayItems(array, 0)

    expect(decoded.nextOffset).toBe(array.length)
    expect(decoded.items).toEqual([item, Buffer.from([1])])

    for (let length = 1; length < item.length; length++) {

      expect(() => skipCborItem(item.subarray(0, length), 0)).toThrow('truncated')
    }
  })

  it.each(['ff', '1f', '3f', 'df00', '81ff', 'a100ff', 'bf00ff', '5f00ff', '5f6161ff', '5f5f4040ffff', '7f4100ff', 'f800', 'f818', 'f81f'])('rejects malformed item %s', hex => {

    const bytes               = Buffer.from(hex, 'hex')

    expect(() => skipCborItem(bytes, 0)).toThrow(/CBOR: (invalid|unexpected)/)
    expect(() => readCborArrayItems(Buffer.concat([Buffer.from([0x81]), bytes]), 0)).toThrow()
  })

  it.each(['5f4201024103ff', '7f6261626163ff', '9f018200019f02ffff', 'bf009f01ff01820002ff'])('preserves valid indefinite item %s and distinguishes incomplete prefixes', hex => {

    const bytes               = Buffer.from(hex, 'hex')
    const stream              = Buffer.concat([bytes, Buffer.from([0])])

    expect(sliceCborItem(stream, 0)).toEqual(bytes)
    expect(sliceCborItem(stream, bytes.length)).toEqual(Buffer.from([0]))

    for (let length = 1; length < bytes.length; length++) {

      expect(() => skipCborItem(bytes.subarray(0, length), 0)).toThrow(/CBOR: (truncated|out of bounds)/)
    }
  })
})
