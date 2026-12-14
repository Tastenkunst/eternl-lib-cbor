import { expect, it }         from 'vitest'

import { ADDITIONAL_INFO }    from './constants'
import {
  type CborArray,
  type CborBuffer,
  cn,
  decodeCbor,
  encodeCborBuffer,
}                             from './index'

for (const raw of [
  '9800', '990000', '9a00000000', '9b0000000000000000',
  'b800', 'b90000', 'ba00000000', 'bb0000000000000000',
  'd9001880', 'da0000001880', 'db000000000000001880',
  '79000161', '7a0000000161', '7b000000000000000161',
  '7fff', '5fff', '7f780161790001627a00000001637b000000000000000164ff',
  '1800', '190000', '1a00000000', '1b0000000000000000',
]) {

  it(`retains authored CBOR heads without byte tracking: ${raw}`, () => {

    expect(encodeCborBuffer(decodeCbor(raw, { trackPositions: false })).toString('hex')).toBe(raw)
  })
}

it('widens heads after edits outgrow the recorded width instead of truncating', () => {

  expect(encodeCborBuffer(cn(256, ADDITIONAL_INFO.UINT8_FOLLOWS)).toString('hex')).toBe('190100')
  expect(encodeCborBuffer(cn(-257, ADDITIONAL_INFO.UINT8_FOLLOWS)).toString('hex')).toBe('390100')
  expect(encodeCborBuffer(cn(65536, ADDITIONAL_INFO.UINT16_FOLLOWS)).toString('hex')).toBe('1a00010000')
  expect(encodeCborBuffer(cn(4294967296n, ADDITIONAL_INFO.UINT32_FOLLOWS)).toString('hex')).toBe('1b0000000100000000')

  expect(encodeCborBuffer(cn(18446744073709551616n, ADDITIONAL_INFO.UINT64_FOLLOWS)).toString('hex')).toBe('c249010000000000000000')

  const array                 = decodeCbor('9800') as CborArray
  const bytes                 = Buffer.alloc(256) as CborBuffer

  array.push(...Array(256).fill(null))
  bytes.additionalInfo        = ADDITIONAL_INFO.UINT8_FOLLOWS
  expect(encodeCborBuffer(array).subarray(0, 3).toString('hex')).toBe('990100')
  expect(encodeCborBuffer(bytes).subarray(0, 3).toString('hex')).toBe('590100')
})
