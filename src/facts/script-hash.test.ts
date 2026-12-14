import { describe, expect, it } from 'vitest'

import { decodeCbor }         from '../codec'
import {
  encodeNativeScriptHashBuffer,
  encodePlutusScriptHashBuffer,
}                             from '../lib'
import { FactCollector }      from './collector'
import { collectReferenceScript } from './scripts'

// Fixed BLAKE2b-224 vectors from Python hashlib over the language tag and payload.
describe('reference script hash byte selection', () => {

  it('uses the original native script encoding', () => {

    const collector           = new FactCollector(7, true, {})
    const script              = '8200581c' + 'ab'.repeat(28)
    const expected            = 'ed67591f9f6bb0860f89d300936e8ceed1b71cac3f4633e993a3b8ad'

    collectReferenceScript(collector, Buffer.from('8200' + script, 'hex'), 'native')

    expect(collector.facts.credentials[0]?.hash).toBe(expected)
    expect(encodeNativeScriptHashBuffer(Buffer.from(script, 'hex')).toString('hex')).toBe(expected)
  })

  it.each([
    [ 1, '66dd6ffa0c0844c705c9f42a60858f7924f47b71660156e96ef5cfbe' ],
    [ 2, '12eb8f0d4ceadf3abc028b6c1900ccdde0d2ef5b4951c0aaba78a257' ],
    [ 3, 'bddf4b5c833decbf82201931cffc54f7c7dc51e4e6743a25a95aa2c0' ],
    [ 4, '5e3aa16b03abd51c96065cbe2bc629d254a513f3387e1997a30d8e6d' ],
  ] as const)('hashes the Plutus V%i payload without its CBOR wrapper', (language, expected) => {

    const collector           = new FactCollector(8, true, {})

    for (const encoded of [ '4101', '5f4101ff' ]) {

      collectReferenceScript(collector, Buffer.from('820' + language + encoded, 'hex'), 'plutus')
    }

    expect(collector.facts.credentials.map(item => item.hash)).toEqual([ expected, expected ])
    expect(encodePlutusScriptHashBuffer(Buffer.of(1), language).toString('hex')).toBe(expected)
  })

  it('preserves the explicit tracked encoding contract of the public hash helper', () => {

    const tracked             = decodeCbor('4101', { trackPositions: true }) as Buffer

    expect(encodePlutusScriptHashBuffer(tracked, 1).toString('hex')).toBe('65be11a0f029d41f53bf7c9e27872f88865a60dfd57c5ab054292951')
  })
})
