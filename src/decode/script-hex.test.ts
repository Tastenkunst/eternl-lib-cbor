import { describe, expect, it } from 'vitest'

import { CborHexString }      from '../codec'
import {
  decodeNativeScriptHex,
  decodeNativeScriptSetHex,
  decodeScript,
  getScriptPubkey,
  getScriptRef,
}                             from './script'

const script                  = '8200581C' + 'AB'.repeat(28)

describe('script hex compatibility', () => {

  it('accepts bytea prefixes and normalizes case without changing native scripts', () => {

    const native              = decodeNativeScriptHex(script)

    expect(decodeNativeScriptHex('\\x' + script)).toEqual(native)
    expect(decodeNativeScriptSetHex('\\x81' + script)).toEqual([ native ])
    expect(getScriptRef('\\x' + script)).toEqual({ cbor: script.toLowerCase() })
    expect(decodeScript({ cbor: '\\x8200' + script })?.hash).toBe('ed67591f9f6bb0860f89d300936e8ceed1b71cac3f4633e993a3b8ad')
  })

  it('uses the script text even when the boxed value has tracked wrapper bytes', () => {

    const hex                 = new CborHexString('8200' + script)

    hex.bytes                 = Buffer.from('4101', 'hex')

    expect(getScriptRef(hex)?.cbor).toBe(hex.toString().toLowerCase())
    expect(decodeScript({ cbor: hex })?.script).toEqual(decodeNativeScriptHex(script))
  })

  it('keeps permissive Buffer parsing separate from credential validation', () => {

    expect(getScriptRef('ABc')).toEqual({ cbor: 'ab' })
    expect(getScriptRef('ABzz')).toEqual({ cbor: 'ab' })
    expect(getScriptRef('0xAB')).toEqual({ cbor: '' })
    expect(getScriptPubkey('AB')).not.toBeNull()

    for (const invalid of [ '', 'ABc', 'ABzz', '0xAB', '\\xAB', ' AB ' ]) {

      expect(getScriptPubkey(invalid)).toBeNull()
    }
  })
})
