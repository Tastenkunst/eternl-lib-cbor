import { describe, expect, it } from 'vitest'

import { createJsonFromCborMetadataJson } from '@eternl/tools/lib/json'

import {
  convertJsonToMetadatum,
  decodeMetadataHex,
  MetadataJsonSchema,
  toMetadatumJson,
}                             from './index'

describe('metadata integer precision', () => {

  it.each([
    [ '00', 0 ],
    [ '1b001fffffffffffff', Number.MAX_SAFE_INTEGER ],
    [ '3b001ffffffffffffe', Number.MIN_SAFE_INTEGER ],
    [ '1b0020000000000000', '9007199254740992' ],
    [ '1b0020000000000001', '9007199254740993' ],
    [ '3b0020000000000000', '-9007199254740993' ],
    [ '1bffffffffffffffff', '18446744073709551615' ],
    [ '3bffffffffffffffff', '-18446744073709551616' ],
  ] as const)('converts %s to the same exact JSON value as tools', (hex, expected) => {

    const metadatum           = decodeMetadataHex(hex)

    expect(toMetadatumJson(metadatum)).toBe(expected)
    expect(toMetadatumJson(metadatum)).toBe(createJsonFromCborMetadataJson(metadatum))
  })

  it('preserves adjacent large integer keys and nested values', () => {

    const value               = {
      '9007199254740992':     [ 42, -9007199254740993n ],
      '9007199254740993':     9007199254740993n,
    }
    const metadatum           = convertJsonToMetadatum(value, MetadataJsonSchema.BasicConversions)
    const result              = toMetadatumJson(metadatum)

    expect(result).toEqual({
      '9007199254740992':     [ 42, '-9007199254740993' ],
      '9007199254740993':     '9007199254740993',
    })
    expect(JSON.parse(JSON.stringify(result))).toEqual(result)
    expect(result).toEqual(createJsonFromCborMetadataJson(metadatum))
  })

  it('rejects unsafe number inputs before encoding and accepts exact bigint inputs', () => {

    const detailed            = MetadataJsonSchema.DetailedSchema

    expect(() => convertJsonToMetadatum(2 ** 53, MetadataJsonSchema.NoConversions)).toThrow('bigint')
    expect(() => convertJsonToMetadatum({ int: -(2 ** 53) }, detailed)).toThrow('bigint')
    expect(toMetadatumJson(convertJsonToMetadatum({ int: 2n ** 53n }, detailed))).toBe('9007199254740992')
  })
})
