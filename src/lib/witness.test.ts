import {
  describe,
  expect,
  it,
}                             from 'vitest'

import { createVKeyWitness }  from '../decode'
import {
  type CborArray,
  decodeCbor,
  getCborBytes,
}                             from './index'
import {
  mergeTransactionWitnessSetIntoTransactionCbor,
}                             from './witness'

describe('byte-preserving witness merge', () => {

  // Legal, deliberately non-minimal map lengths. These tests exercise raw
  // preservation rather than comparing two normalized re-encodings.
  it.each([
    '83b80200800180a0f6',
    '83b803008001800200a0f6',
    '84b803008001800200a0f5f6',
    '9fb803008001800200a0f6ff',
  ])('preserves the original body and surrounding tuple: %s', (hex) => {

    const original            = decodeCbor(hex, { trackPositions: true }) as CborArray
    const witness             = createVKeyWitness('11'.repeat(32) as never, '22'.repeat(64) as never)
    const merged              = mergeTransactionWitnessSetIntoTransactionCbor(hex, { vKeyWitness: [witness] })
    const decoded             = decodeCbor(merged, { trackPositions: true }) as CborArray

    expect(getCborBytes(decoded[0], 'body')).toEqual(getCborBytes(original[0], 'body'))
    expect(merged.slice(0, 2)).toBe(hex.slice(0, 2))
    expect(merged.endsWith(hex.endsWith('ff') ? 'f6ff' : 'f6')).toBe(true)
    expect(mergeTransactionWitnessSetIntoTransactionCbor(merged, { vKeyWitness: [witness] })).toBe(merged)
  })
})
