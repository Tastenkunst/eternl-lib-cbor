import {
  describe,
  expect,
  it,
}                             from 'vitest'

import * as bufferDecoder     from '../decode-buffer'
import { encodeAddress }      from '../encode'
import {
  decodeByronAddressNetwork,
}                             from './byron'
import * as hexDecoder        from './index'

// Icarus fixtures generated independently with CSL from zero-filled test entropy.
const fixtures                = [
  { name: 'mainnet', networkId: 1, protocolMagic: 764824073,
    hex: '82d818582183581c8965ee1aa1d1578c5236cd08e0a7e77baa7ee95f08940a8fe840d726a0001a927ff6dc' },
  { name: 'preprod', networkId: 0, protocolMagic: 1,
    hex: '82d818582483581cf47f81f28cc394330c6ca71ba7da2314acfd8cf35c5e19e9b51a4269a1024101001abb8df4d1' },
  { name: 'preview', networkId: 0, protocolMagic: 2,
    hex: '82d818582483581cff9c5f796f14fe89daa0c99ecd9fc13624e78969c3e442566ecf00c6a1024102001a04c4cd1d' },
  { name: 'legacy testnet', networkId: 0, protocolMagic: 1097911063,
    hex: '82d818582883581cd1bf4218134db4d0b72c85dae573bb90ac3e7f83709e5d79d7cb3ae9a102451a4170cb17001acbc65546' },
  { name: 'Daedalus mainnet', networkId: 1, protocolMagic: 764824073,
    hex: '82d818584283581c9929a1adb1476a8623e4f6253a3ee32b95d20068f7989d6bc00d6833a101581e581c77cf4315c3779c2b30537749631292fc0fbb4bb68d76e286d906315c001a2061bebd' },
  // Cardano Wallet's Byron format example includes both derivation-path and network attributes.
  { name: 'Daedalus testnet', networkId: 0, protocolMagic: 1097911063,
    hex: '82d818584983581c9c708538a763ff27169987a489e35057ef3cd3778c05e96f7ba9450ea201581e581c9c1722f7e446689256e1a30260f3510d558d99d0c391f2ba89cb697702451a4170cb17001a6979126c' },
]

describe.each([
  { name: 'hex', decoder: hexDecoder },
  { name: 'buffer', decoder: bufferDecoder },
])('Byron address decoding ($name)', ({ decoder }) => {

  it.each(fixtures)('reads the embedded network for $name and preserves address bytes', fixture => {

    const bytes               = Buffer.from(fixture.hex, 'hex')
    const address             = decoder.decodeAddress(bytes)

    expect(address.kind).toBe('byron')
    expect(address.networkId).toBe(fixture.networkId)
    expect(address.bytes).toEqual(bytes)
    expect(encodeAddress(address).toString('hex')).toBe(fixture.hex)
    expect(decodeByronAddressNetwork(bytes)).toEqual({
      networkId:              fixture.networkId,
      protocolMagic:          fixture.protocolMagic,
    })
    // Older callers may still pass the CBOR header nibble; it must not override the payload.
    expect(decoder.decodeByronAddress(bytes, 2 as never).networkId).toBe(fixture.networkId)
  })

  it('rejects corrupted checksums and malformed address envelopes', () => {

    const bytes               = Buffer.from(fixtures[1]!.hex, 'hex')
    const badChecksum         = Buffer.from(bytes)
    const badTag              = Buffer.from(bytes)

    badChecksum[badChecksum.length - 1] = badChecksum[badChecksum.length - 1]! ^ 1
    badTag[2]                 = 23

    for (const invalid of [ badChecksum, badTag, bytes.subarray(0, -1), Buffer.concat([ bytes, Buffer.from([ 0 ]) ]), Buffer.alloc(40, 0x82) ]) {

      expect(() => decoder.decodeAddress(invalid)).toThrow()
    }
  })
})
