import { expect, it }         from 'vitest'

import * as bytes             from '../decode-buffer'
import { CborHexString, cn }  from '../lib'
import * as hex               from './index'

const hash                    = 'ab'.repeat(32)

it.each([
  [0, '00'], [1, '01'], [255, 'ff'], [256, '0100'], [4095, '0fff'], [65535, 'ffff'],
] as const)('uses the same whole-byte action key for index %i in both decoders', (index, suffix) => {

  const reference             = hex.createGovActionId(new CborHexString(hash), cn(index))
  const binary                = bytes.createGovActionId(Buffer.from(hash, 'hex'), cn(index))

  expect(hex.toGovActionId(reference)).toBe(hash + suffix)
  expect(bytes.toGovActionId(binary).toString('hex')).toBe(hash + suffix)
})

it.each([-1, 65536])('rejects action index %i outside the ledger range', index => {

  expect(() => hex.toGovActionId(hex.createGovActionId(new CborHexString(hash), cn(index)))).toThrow('uint16')
  expect(() => bytes.toGovActionId(bytes.createGovActionId(Buffer.from(hash, 'hex'), cn(index)))).toThrow('uint16')
})
