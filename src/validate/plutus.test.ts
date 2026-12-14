import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import { encodeCborBuffer }   from '../lib'
import { decodeUplcProgram }  from '../uplc/decode'
import { FlatWriter }         from '../uplc/flat'
import {
  validatePlutusScript,
}                             from './plutus'

const fixture                 = JSON.parse(
  readFileSync(
    new URL(
      '../../test-fixtures/dijkstra/reference-script-syntax.json',
      import.meta.url,
    ),
    'utf8',
  ),
) as { vectors: Array<{ name: string; scriptHex: string; language: number; valid: boolean }> }
const validate                = (hex: string, language = 3) =>
  validatePlutusScript(Buffer.from(hex, 'hex'), language, 'plutus-1.68-pv12')

describe('pinned Plutus phase-1 script validation', () => {

  for (const vector of fixture.vectors) {

    it(`matches the node: ${vector.name}`, () => {

      expect(validate(vector.scriptHex, vector.language).status).toBe(vector.valid ? 'valid' : 'invalid')
    })
  }

  it('keeps unavailable profiles incomplete', () => {

    const script              = Buffer.from('4401000061', 'hex')
    expect(validatePlutusScript(script, 3, undefined).status).toBe('incomplete')
    expect(validatePlutusScript(script, 3, 'future' as never).status).toBe('incomplete')
    expect(validatePlutusScript(script, 3, 'plutus-1.68-pv12')).toEqual({ status: 'valid' })
    expect(script.toString('hex')).toBe('4401000061')
  })

  it('distinguishes resource bounds from malformed integer encodings', () => {

    const huge                = encodeCborBuffer(Buffer.from('80'.repeat(1200) + '00000061', 'hex'))
    expect(validatePlutusScript(huge, 3, 'plutus-1.68-pv12').status).toBe('incomplete')
    expect(validatePlutusScript(Buffer.alloc(1_048_577), 3, 'plutus-1.68-pv12').status).toBe('incomplete')
    expect(
      validate(fixture.vectors.find((v) => v.name === 'overflow-debruijn-index')!.scriptHex).status,
    ).toBe('invalid')
  })

  it('rejects unavailable language IDs and malformed envelopes', () => {

    for (const language of [0, 5, NaN, 1.5]) expect(validate('4401000061', language).status).toBe('invalid')
    for (const hex of ['', '40', '5804', '5bffffffffffffffff', '8100', 'fc'])
      expect(validate(hex).status).toBe('invalid')
  })

  it('does not change the focused inspection codec or recursively unwrap valid Flat', () => {

    for (const name of ['extended-flat-padding', 'future-program-version', 'zero-debruijn-index']) {

      const vector            = fixture.vectors.find((v) => v.name === name)!
      expect(validate(vector.scriptHex).status).toBe('valid')
      expect(() => decodeUplcProgram(Buffer.from(vector.scriptHex, 'hex'), { format: 'cbor' })).toThrow()
    }
    expect(validate('454401000061').status).toBe('valid')
  })

  it('accepts supported Data forms and rejects non-Data CBOR without normalizing it', () => {

    const dataScript          = (hex: string) => {

      const writer            = new FlatWriter(1000)
      for (const n of [1n, 0n, 0n]) writer.natural(n)
      writer.bits(4, 4)
      writer.list([8], (tag) => writer.bits(tag, 4))
      writer.byteString(Buffer.from(hex, 'hex'))
      return encodeCborBuffer(writer.finish()).toString('hex')
    }

    for (const hex of [
      '9f0102ff',
      'a201000102',
      'd87980',
      'c249010000000000000000',
      'd866820080',
      'c24101',
      'c34101',
    ]) {

      expect(validate(dataScript(hex)).status, hex).toBe('valid')
    }
    for (const hex of [
      'f93c00',
      'fb3ff0000000000000',
      'f6',
      'f5',
      'd866822080',
      'd879a0',
      '5f5f40ffff',
      'd8024101',
      '81d8034101',
      'a100d900024101',
    ]) {

      expect(validate(dataScript(hex)).status, hex).toBe('invalid')
    }
  })

  it('enforces Value key ordering, key sizes and signed quantity boundaries', () => {

    const valueScript         = (entries: Array<[Buffer, Array<[Buffer, bigint]>]>) => {

      const writer            = new FlatWriter(1000)
      for (const n of [1n, 0n, 0n]) writer.natural(n)
      writer.bits(4, 4)
      writer.list([13], (tag) => writer.bits(tag, 4))
      writer.list(entries, ([currency, tokens]) => {

        writer.byteString(currency)
        writer.list(tokens, ([token, quantity]) => {

          writer.byteString(token)
          writer.natural(quantity < 0n ? -2n * quantity - 1n : 2n * quantity)
        })
      })
      return encodeCborBuffer(writer.finish()).toString('hex')
    }
    const a                   = Buffer.from('a')
    const b                   = Buffer.from('b')

    for (const quantity of [1n, -1n, (1n << 127n) - 1n, -(1n << 127n)]) {

      expect(validate(valueScript([[a, [[Buffer.alloc(32), quantity]]]])).status).toBe('valid')
    }
    for (const entries of [
      [[Buffer.alloc(33), [[a, 1n]]]],
      [[a, [[Buffer.alloc(33), 1n]]]],
      [
        [b, [[a, 1n]]],
        [a, [[a, 1n]]],
      ],
      [
        [a, [[a, 1n]]],
        [a, [[a, 1n]]],
      ],
      [
        [
          a,
          [
            [b, 1n],
            [a, 1n],
          ],
        ],
      ],
      [
        [
          a,
          [
            [a, 1n],
            [a, 1n],
          ],
        ],
      ],
      [[a, [[a, 1n << 127n]]]],
      [[a, [[a, -(1n << 127n) - 1n]]]],
    ] as Array<Array<[Buffer, Array<[Buffer, bigint]>]>>) {

      expect(validate(valueScript(entries)).status).toBe('invalid')
    }
  })
})
