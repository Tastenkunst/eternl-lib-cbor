import { expect, it }         from 'vitest'

import {
  type CborNumber,
  CborString,
  type EncodingInfo,
  cn,
  createCborMap,
  getMapValue,
  updateEncodingInfo,
}                             from './values'

it('looks up mixed map keys without changing their encoding or order', () => {

  const map                   = createCborMap<CborNumber | CborString | Buffer, string>()
  const number                = cn(24, 25)
  const text                  = new CborString('24', true)
  const bytes                 = Buffer.from('24')
  const info: EncodingInfo    = {}

  map.push([number, 'number'], [text, 'text'], [bytes, 'bytes'])
  updateEncodingInfo(info, map)

  expect(getMapValue(map, 24)).toBe('number')
  expect(getMapValue(map, cn(24))).toBe('number')
  expect(getMapValue(map, '24')).toBe('text')
  expect(getMapValue(map, Buffer.from('24'))).toBe('bytes')
  expect(getMapValue(map, 25)).toBeUndefined()
  expect(info.keyOrder?.[0]).toBe(number)
  expect(info.keyOrder?.[1]).toBe(text)
  expect(info.keyOrder?.[2]).toBe(bytes)
})
