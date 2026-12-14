import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  type PlutusConstr,
  decodePlutusData,
}                             from '../decode'
import {
  type EncodedPlutusData,
  encodePlutusData,
  PLUTUS_DATA_TYPE,
}                             from '../encode'
import {
  decodeCbor,
  encodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import {
  decodeUplcData,
  encodeUplcData,
}                             from './data'
import { FlatWriter }         from './flat'
import {
  decodeUplcProgram,
  encodeUplcProgram,
  UplcError,
}                             from './index'

const bytes                   = (hex: string) => Buffer.from(hex, 'hex')
const constantWithPayload     = (type: number, payload: Buffer): Buffer => {

  const writer                = new FlatWriter(1_048_576)

  writer.natural(1n)
  writer.natural(1n)
  writer.natural(0n)
  writer.bits(4, 4)
  writer.list([type], tag => writer.bits(tag, 4))
  writer.byteString(payload)

  return writer.finish()
}

describe('UPLC embedded data uses Eternl CBOR objects', () => {

  it('normalizes collections and constructors without changing ordinary datum encoding', () => {

    const original            = 'd87982820102a141aa182a'
    const datum               = decodePlutusData(decodeCbor(bytes(original)) as EncodedPlutusData)
    const encoded             = encodeUplcProgram({ version: [1, 1, 0], body: {
      kind: 'constant', constant: { type: 'data', value: datum },
    } })
    const decoded             = decodeUplcProgram(encoded).body

    expect(encodeCbor(encodePlutusData(datum))).toBe(original)
    expect(encodeUplcData(datum, 512).toString('hex')).toBe('d8799f9f0102ffbf41aa182affff')
    expect(decoded.kind).toBe('constant')

    if (decoded.kind !== 'constant') { throw new Error('Expected data constant') }

    const data                = decoded.constant.value as PlutusConstr

    expect(data.type).toBe(PLUTUS_DATA_TYPE.CONSTR)
    expect(data.constructor.eq(0)).toBe(true)
    expect(data.fields.map(field => field.type)).toEqual([PLUTUS_DATA_TYPE.LIST, PLUTUS_DATA_TYPE.MAP])
  })

  it.each([
    ['d866820080', 'd87980'],
    ['d866820780', 'd9050080'],
    ['d86682187f80', 'd9057880'],
    ['d86682188080', 'd86682188080'],
    ['c24101', '01'],
    ['c34100', '20'],
    ['c249010000000000000000', 'c249010000000000000000'],
    ['c349010000000000000000', 'c349010000000000000000'],
    ['9fff', '80'],
    ['bfff', 'a0'],
  ])('normalizes %s to %s', (input, expected) => {

    expect(encodeUplcData(decodeUplcData(bytes(input), 512), 512).toString('hex')).toBe(expected)
  })

  it('chunks long data bytes at 64 bytes while Flat uses 255-byte chunks', () => {

    const input               = encodeCborBuffer(Buffer.alloc(65, 0xaa))
    const normalized          = encodeUplcData(decodeUplcData(input, 512), 512)

    expect(normalized.toString('hex')).toBe(`5f5840${'aa'.repeat(64)}41aaff`)
    const flat                = constantWithPayload(8, input)

    expect(encodeUplcProgram(decodeUplcProgram(flat))).toEqual(constantWithPayload(8, normalized))
  })

  it.each(['f6', 'f5', '6161', 'c001', 'd87900', 'd86682018000', 'd866822080', 'd87981f6', 'a101f5', 'c201', '810000'])
    ('rejects malformed/non-data CBOR %s inside a program', hex => {

      expect(() => decodeUplcProgram(constantWithPayload(8, bytes(hex)))).toThrow(UplcError)
    })

  it('rejects malformed UTF-8 and byte-string padding', () => {

    expect(() => decodeUplcProgram(constantWithPayload(2, bytes('c080')))).toThrow(UplcError)

    const flat                = constantWithPayload(1, bytes('aa'))

    // Version is three bytes; a constant and its type consume ten bits.
    flat[4]                   = flat[4]! & 0xfe
    expect(() => decodeUplcProgram(flat)).toThrow(/padding/)
  })

  it('enforces limits on embedded data and constant types', () => {

    const nested              = bytes('81818100')

    expect(() => decodeUplcProgram(constantWithPayload(8, nested), { maxDepth: 2 })).toThrow(/nesting depth/)

    const writer              = new FlatWriter(100)

    writer.natural(1n)
    writer.natural(1n)
    writer.natural(0n)
    writer.bits(4, 4)
    writer.list([0, 0], tag => writer.bits(tag, 4))
    writer.natural(0n)
    expect(() => decodeUplcProgram(writer.finish())).toThrow(/trailing constant type/)
  })
})
