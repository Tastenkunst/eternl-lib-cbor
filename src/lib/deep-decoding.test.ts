import { expect, it }         from 'vitest'

import {
  type CborArray,
  type CborMap,
  type CborTag,
  type CborValue,
  decodeCbor,
  isCborNumber,
}                             from './index'
import { skipCborItem }       from './reader'

it.each([
  ['array', '81', '', (v: CborValue) => (v as CborArray)[0]],
  ['map', 'a100', '', (v: CborValue) => (v as CborMap)[0]![1]],
  ['tag', 'd818', '', (v: CborValue) => (v as CborTag).value],
  ['indefinite array', '9f', 'ff', (v: CborValue) => (v as CborArray)[0]],
  ['indefinite map', 'bf00', 'ff', (v: CborValue) => (v as CborMap)[0]![1]],
] as const)('reads deeply nested %s with exact boundaries', (_, prefix, suffix, child) => {

  const depth                 = 12_000
  const raw                   = Buffer.from(prefix.repeat(depth) + '01' + suffix.repeat(depth), 'hex')

  expect(skipCborItem(Buffer.concat([raw, Buffer.from([0])]), 0)).toBe(raw.length)
  expect(() => skipCborItem(raw.subarray(0, raw.length - 1), 0)).toThrow()
  expect(() => decodeCbor(raw.subarray(0, raw.length - 1))).toThrow()

  for (const trackPositions of [true, false]) {

    let value                 = decodeCbor(raw, { trackPositions })

    if (trackPositions) {

      expect((value as CborArray).bytes!.equals(raw)).toBe(true)
      expect((value as CborArray).bytes!.buffer).toBe(raw.buffer)
    }

    for (let i = 0; i < depth; i++) value = child(value)

    expect(isCborNumber(value) && value.toNumber()).toBe(1)
  }
})

it('distinguishes undefined map keys from missing values and tags nullish values', () => {

  const map                   = decodeCbor('bff7f6ff') as CborMap

  expect(map[0]).toEqual([undefined, null])
  expect((decodeCbor('d818f6') as CborTag).value).toBe(null)
  expect((decodeCbor('d818f7') as CborTag).value).toBe(undefined)

  for (const raw of ['bf00ff', 'bff7ff', '81ff', 'a100ff', 'd818', '9f', 'bf', 'ff']) {

    expect(() => decodeCbor(raw)).toThrow()
    expect(() => skipCborItem(Buffer.from(raw, 'hex'), 0)).toThrow()
  }
})
