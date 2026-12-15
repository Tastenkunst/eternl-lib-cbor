import { readFileSync }       from 'node:fs'

import { expect, it }         from 'vitest'

import {
  type CborArray,
  type CborMap,
  type CborTag,
  cn,
  createCborMap,
  createCborTag,
  decodeCbor,
  encodeCborBuffer,
  isCborArray,
  isCborNumber,
}                             from './index'

it.each([
  ['array', '990001', ''],
  ['map value', 'b8011800', ''],
  ['map key', 'a1', 'f7'],
  ['tag', 'db0000000000000018', ''],
  ['indefinite array', '9f', 'ff'],
  ['indefinite map', 'bf1800', 'ff'],
  ['mixed containers', '9fbf1801d9001881', 'ffff'],
] as const)('round-trips deeply nested %s and authored integer heads', (_, prefix, suffix) => {

  const depth                 = 20_000
  const raw                   = Buffer.from(prefix.repeat(depth) + '1b0000000000000001' + suffix.repeat(depth), 'hex')

  for (const trackPositions of [true, false]) {

    expect(encodeCborBuffer(decodeCbor(raw, { trackPositions })).equals(raw)).toBe(true)
  }
})

it('round-trips the real preview transaction containing 16,053 metadata lists', () => {

  const raw                   = readFileSync(new URL('../../test-fixtures/preview/deep-metadata.cbor', import.meta.url))

  for (const trackPositions of [true, false]) {

    expect(encodeCborBuffer(decodeCbor(raw, { trackPositions })).equals(raw)).toBe(true)
  }
})

it('encodes an edited deep leaf rather than reusing tracked bytes', () => {

  const prefix                = '81'.repeat(20_000)
  const value                 = decodeCbor(prefix + '1800') as CborArray
  let leaf                    = value

  for (let i = 1; i < 20_000; i++) {

    const next                = leaf[0]

    if (!isCborArray(next))   { throw new Error('Expected nested array') }

    leaf                      = next
  }

  if (!isCborNumber(leaf[0])) { throw new Error('Expected integer leaf') }

  leaf[0]                     = cn(256, leaf[0].additionalInfo)

  expect(encodeCborBuffer(value).toString('hex')).toBe(prefix + '190100')
})

it('retains tag byte-string width overrides without leaking them into siblings', () => {

  const tag                   = createCborTag(Buffer.from([0xaa]), cn(24, 25))

  tag.additionalInfo          = 26

  expect(encodeCborBuffer([tag, Buffer.from([0xbb])]).toString('hex')).toBe('82d900185a00000001aa41bb')
})

it('rejects ancestor cycles while allowing shared containers in siblings', () => {

  const array: CborArray       = []
  const map: CborMap           = createCborMap()
  const tag: CborTag           = createCborTag(null, cn(24))

  array.push(array)
  map.push([map, null])
  tag.value                   = tag

  for (const value of [array, map, tag]) {

    expect(() => encodeCborBuffer(value)).toThrow('cyclic CBOR')
  }

  const shared                = decodeCbor('9f1800ff')

  expect(encodeCborBuffer([shared, shared]).toString('hex')).toBe('829f1800ff9f1800ff')
})
