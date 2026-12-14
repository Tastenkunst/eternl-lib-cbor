import {
  describe,
  expect,
  it,
}                             from 'vitest'

import { createPlutusBytes }  from '../decode'
import {
  CborHexString,
  encodeCborBuffer,
}                             from '../lib'
import vectors                from './fixtures/harmoniclabs-2.0.7.json'
import {
  type UplcProgram,
  type UplcTerm,
  applyUplcDataParameters,
  decodeUplcProgram,
  encodeUplcProgram,
  extractUplcDataParameters,
  UPLC_ERROR,
  UplcError,
}                             from './index'

const bytes                   = (hex: string) => Buffer.from(hex, 'hex')
const program                 = (body: UplcTerm): UplcProgram => ({ version: [1, 1, 0], body })

describe('UPLC Flat codec', () => {

  for (const vector of vectors.cases) {

    it(`matches independent Flat vector: ${vector.name}`, () => {

      expect(encodeUplcProgram(decodeUplcProgram(bytes(vector.flat))).toString('hex')).toBe(vector.flat)
    })
  }

  it('decodes the identity program to one-based variables and emits known wire bytes', () => {

    const identity: UplcProgram = { version: [1, 0, 0], body: { kind: 'lambda', body: { kind: 'variable', index: 1n } } }

    expect(decodeUplcProgram(bytes('010000200101'))).toEqual(identity)
    expect(encodeUplcProgram(identity).toString('hex')).toBe('010000200101')
  })

  it('reads large signed integers without JavaScript number truncation', () => {

    expect(decodeUplcProgram(bytes(vectors.cases.find(item => item.name === 'integer-32-bit')!.flat)).body)
      .toEqual({ kind: 'constant', constant: { type: 'integer', value: 2n ** 40n + 17n } })
    expect(decodeUplcProgram(bytes(vectors.cases.find(item => item.name === 'integer-negative')!.flat)).body)
      .toEqual({ kind: 'constant', constant: { type: 'integer', value: -(2n ** 100n) } })
  })

  it('reads nested constant types, empty lists, pairs and UTF-8 without dropping a BOM', () => {

    expect(decodeUplcProgram(bytes(vectors.cases.find(item => item.name === 'list')!.flat)).body).toEqual({
      kind: 'constant', constant: {
        type: { list: { pair: ['integer', { list: 'boolean' }] } }, value: [[4n, [true, false]], [-7n, []]],
      },
    })
    expect(decodeUplcProgram(bytes(vectors.cases.find(item => item.name === 'string')!.flat)).body)
      .toEqual({ kind: 'constant', constant: { type: 'string', value: '\ufeffHello 🌍' } })
  })

  it('accepts explicit single/double CBOR wrappers and emits a single wrapper', () => {

    const flat                = bytes('010000200101')
    const single              = encodeCborBuffer(flat)
    const double              = encodeCborBuffer(single)
    const decoded             = decodeUplcProgram(double, { format: 'cbor' })

    expect(decoded).toEqual(decodeUplcProgram(single, { format: 'cbor' }))
    expect(encodeUplcProgram(decoded, { format: 'cbor' })).toEqual(single)
    expect(() => decodeUplcProgram(flat, { format: 'cbor' })).toThrow(UplcError)
    expect(() => decodeUplcProgram(encodeCborBuffer(double), { format: 'cbor' })).toThrow(UplcError)
    expect(() => decodeUplcProgram(Buffer.concat([single, bytes('00')]), { format: 'cbor' })).toThrow(UplcError)
  })

  it('applies and extracts data arguments in source order without modifying the template', () => {

    const template            = program({ kind: 'lambda', body: { kind: 'variable', index: 1n } })
    const parameters          = ['aa', 'bb'].map(hex => createPlutusBytes(new CborHexString(hex) as never))
    const applied             = applyUplcDataParameters(template, parameters)
    const extracted           = extractUplcDataParameters(decodeUplcProgram(encodeUplcProgram(applied)), 2)

    expect(extracted.program).toEqual(template)
    expect(extracted.parameters.map(value => 'bytes' in value ? value.bytes?.toString() : undefined)).toEqual(['aa', 'bb'])
    expect(template.body.kind).toBe('lambda')
    expect(extractUplcDataParameters(applied, 0)).toEqual({ program: applied, parameters: [] })
    expect(() => extractUplcDataParameters(applied, 3)).toThrow(UPLC_ERROR.PARAMETERS)
    expect(() => extractUplcDataParameters(applied, -1)).toThrow(UPLC_ERROR.PARAMETERS)
    expect(() => extractUplcDataParameters(program({ kind: 'application', func: template.body,
      arg: { kind: 'constant', constant: { type: 'integer', value: 1n } } }), 1)).toThrow(UPLC_ERROR.PARAMETERS)
  })

  it('rejects truncation at every byte boundary and trailing data', () => {

    const flat                = bytes(vectors.cases.find(item => item.name === 'bytes-510')!.flat)

    for (let end = 0; end < flat.length; end++) {

      expect(() => decodeUplcProgram(flat.subarray(0, end))).toThrow(UplcError)
    }

    expect(() => decodeUplcProgram(Buffer.concat([flat, bytes('00')]))).toThrow(/trailing/)
    expect(() => decodeUplcProgram(bytes('010000200100'))).toThrow(/padding/)
    expect(() => decodeUplcProgram(bytes('010000200103'))).toThrow(/padding/)
  })

  it('rejects unsupported versions/terms/types and constr/case before UPLC 1.1.0', () => {

    for (const hex of ['02000061', '010000a1', '0100004801', '0100008001']) {

      expect(() => decodeUplcProgram(bytes(hex))).toThrow(UplcError)
    }

    expect(() => encodeUplcProgram({ version: [1, 0, 0], body: { kind: 'constr', tag: 0n, fields: [] } })).toThrow(/1.1.0/)
    expect(() => encodeUplcProgram(program({ kind: 'variable', index: 0n }))).toThrow(/de Bruijn/)
    expect(() => encodeUplcProgram(program({ kind: 'constr', tag: 2n ** 64n, fields: [] }))).toThrow(/integer size/)
    expect(() => encodeUplcProgram(program({ kind: 'builtin', id: 128 }))).toThrow(/fixed-width/)
  })

  it('bounds input/output size and nesting, including cyclic input objects', () => {

    const flat                = bytes('010000200101')

    expect(() => decodeUplcProgram(flat, { maxBytes: 5 })).toThrow(UPLC_ERROR.LIMIT)
    expect(() => encodeUplcProgram(decodeUplcProgram(flat), { maxBytes: 5 })).toThrow(UPLC_ERROR.LIMIT)
    expect(() => encodeUplcProgram(decodeUplcProgram(flat), { maxBytes: 6, format: 'cbor' })).toThrow(UPLC_ERROR.LIMIT)

    const nested: UplcTerm     = { kind: 'lambda', body: { kind: 'lambda', body: { kind: 'error' } } }
    const cycle: UplcTerm      = { kind: 'delay', body: nested }

    cycle.body                = cycle
    expect(() => decodeUplcProgram(encodeUplcProgram(program(nested)), { maxDepth: 1 })).toThrow(UPLC_ERROR.LIMIT)
    expect(() => encodeUplcProgram(program(cycle))).toThrow(UPLC_ERROR.LIMIT)
    expect(() => decodeUplcProgram(flat, { maxBytes: NaN })).toThrow(UPLC_ERROR.LIMIT)
  })

  it('rejects invalid constant values instead of silently coercing them', () => {

    for (const constant of [
      { type: 'integer', value: 1 }, { type: 'boolean', value: 1 }, { type: 'unit', value: false },
      { type: 'string', value: '\ud800' }, { type: { pair: ['integer', 'integer'] }, value: [1n] },
    ]) {

      expect(() => encodeUplcProgram(program({ kind: 'constant', constant } as UplcTerm))).toThrow(UplcError)
    }
  })
})
