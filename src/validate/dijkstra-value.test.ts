import {
  describe,
  expect,
  it,
  vi,
}                             from 'vitest'

import {
  CborValue,
  cn,
  createCborMap,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import { fields, integer }    from './dijkstra-value'

describe('allocation-light structural primitives', () => {

  it.each(['0', '-0', '1', '-1', '1000', '9007199254740993',
    '18446744073709551615', '-18446744073709551616'])(
    'checks exact integer %s without arithmetic or changing encoding details', value => {

      const number            = cn(value, 27)
      const before            = { c: [...number.c], e: number.e, s: number.s, additionalInfo: number.additionalInfo }
      const modulo            = vi.spyOn(number, 'mod').mockImplementation(() => { throw new Error('Unexpected arithmetic') })

      expect(integer(number, 'integer')).toBe(BigInt(value))
      expect(number).toMatchObject(before)
      expect(modulo).not.toHaveBeenCalled()
      modulo.mockRestore()
    },
  )

  it.each(['0.1', '-0.1', '1.00001', '9007199254740993.1', '1e-100',
    '18446744073709551616', '-18446744073709551617'])(
    'rejects fractional and out-of-range value %s', value => {

      expect(() => integer(cn(value), 'integer')).toThrow()
    },
  )

  it('matches exact decimal arithmetic over coefficient and exponent boundaries', () => {

    for (const coefficient of ['0', '1', '10', '101', '999', '9007199254740993']) {

      for (let exponent = -24; exponent <= 24; exponent++) {

        for (const sign of ['', '-']) {

          const value         = cn(`${sign}${coefficient}e${exponent}`)
          const accepted      = value.mod(1).eq(0) && value.gte('-18446744073709551616') && value.lte('18446744073709551615')

          if (accepted) { expect(integer(value, 'integer')).toBe(BigInt(value.toFixed())) }
          else { expect(() => integer(value, 'integer')).toThrow() }
        }
      }
    }
  })

  it('rejects duplicate numeric field keys across all CBOR widths', () => {

    for (const encoded of ['00', '1800', '190000', '1a00000000', '1b0000000000000000']) {

      const value             = decodeCbor(`a20000${encoded}01`)

      expect(() => fields(value, 'fields', [0])).toThrow('Duplicate key or set element')
    }
  })

  it('rechecks edited values instead of trusting original bytes or cached decisions', () => {

    const value               = decodeCbor('a2180001180102') as ReturnType<typeof createCborMap<CborValue, CborValue>>
    const bytes               = encodeCborBuffer(value)

    fields(value, 'fields', [0, 1], [0, 1])
    expect(encodeCborBuffer(value)).toEqual(bytes)
    value[1]![0]              = cn(0, 27)
    expect(() => fields(value, 'fields', [0, 1])).toThrow('Duplicate key or set element')
    value[1]![0]              = cn('0.5')
    expect(() => fields(value, 'fields', [0, 1])).toThrow('Expected CBOR integer')
    value[1]![0]              = cn('4294967296')
    expect(() => fields(value, 'fields', [0, 1])).toThrow('Integer outside allowed range')
  })
})
