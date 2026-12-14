import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  type Datum                  as BufferDatum,
  isDatumHash                 as isBufferDatumHash,
  isInlineDatum               as isBufferInlineDatum,
}                             from './decode-buffer/types'
import {
  type Datum                  as HexDatum,
  isDatumHash                 as isHexDatumHash,
  isInlineDatum               as isHexInlineDatum,
}                             from './decode/types'
import {
  CborHexString,
  cn,
  createCborBuffer,
}                             from './lib'

describe('datum guards', () => {

  it('recognizes hex datum tags by numeric value instead of object identity', () => {

    const hashDatum           = {
      type:                   cn(0),
      hash:                   new CborHexString('00'.repeat(32))
    } as unknown as HexDatum
    const inlineDatum         = {
      type:                   cn(1),
      data:                   new CborHexString('d87980')
    } as unknown as HexDatum

    expect(isHexDatumHash(hashDatum)).toBe(true)
    expect(isHexInlineDatum(inlineDatum)).toBe(true)
  })

  it('recognizes buffer datum tags by numeric value instead of object identity', () => {

    const hashBytes           = Buffer.alloc(32)
    const datumBytes          = Buffer.from('d87980', 'hex')
    const hashDatum           = {
      type:                   cn(0),
      hash:                   createCborBuffer(hashBytes, 0, hashBytes.length)
    } as unknown as BufferDatum
    const inlineDatum         = {
      type:                   cn(1),
      data:                   createCborBuffer(datumBytes, 0, datumBytes.length)
    } as unknown as BufferDatum

    expect(isBufferDatumHash(hashDatum)).toBe(true)
    expect(isBufferInlineDatum(inlineDatum)).toBe(true)
  })
})
