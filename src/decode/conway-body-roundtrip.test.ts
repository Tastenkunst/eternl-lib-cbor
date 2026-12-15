import { expect, it }         from 'vitest'

import * as buffers           from '../decode-buffer'
import * as encoders          from '../encode'
import {
  cn,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import * as strings           from './index'

const hash28                  = 'ab'.repeat(28)
const hash32                  = 'cd'.repeat(32)
const hex                     = (value: unknown) => encodeCborBuffer(value as never).toString('hex')
const bodyWith                = (fields: string, count = 1) => `a${3 + count}008001800200${fields}`

for (const [model, codec] of [['string', strings], ['buffer', buffers]] as const) {

  for (const trackPositions of [false, true]) {

    it(`${model} preserves certificate discriminators, credential/DRep heads and edits (${trackPositions})`, () => {

      const cert              = `9f18099802180059001c${hash28}9802180159001c${hash28}ff`
      const encoded           = decodeCbor(cert, { trackPositions }) as encoders.EncodedCertificate
      const decoded           = codec.decodeCertificate(encoded)

      expect(decoded.type).toBe(encoded[0])
      expect(hex(encoders.encodeCertificate(decoded))).toBe(cert)

      if (!('stakeCred' in decoded) || !('drep' in decoded) || !('scriptHash' in decoded.drep)) throw new Error('Expected delegation')

      decoded.stakeCred.hash  = (model === 'string' ? 'ef'.repeat(28) : Buffer.alloc(28, 0xef)) as never
      decoded.drep.scriptHash = (model === 'string' ? '12'.repeat(28) : Buffer.alloc(28, 0x12)) as never
      const hashHead          = model === 'string' ? '59001c' : '581c'

      expect(hex(encoders.encodeCertificate(decoded))).toBe(`9f180998021800${hashHead}${'ef'.repeat(28)}98021801${hashHead}${'12'.repeat(28)}ff`)
    })

    it(`${model} keeps output order, wide heads and nested edits (${trackPositions})`, () => {

      const output            = `bf180298021801d9001859000100180198021801b800180059001d60${hash28}1803d90018590003820080ff`
      const decoded           = codec.decodeTransactionOutput(decodeCbor(output, { trackPositions }) as never)

      expect(hex(encoders.encodeTransactionOutput(decoded))).toBe(output)
      decoded.address.networkId = 1
      decoded.amount.coin     = cn(2)

      if (!decoded.datum || !('data' in decoded.datum) || !decoded.scriptRef) throw new Error('Expected inline datum and script')

      decoded.datum.data      = (model === 'string' ? '01' : Buffer.from('01', 'hex')) as never
      decoded.scriptRef.cbor  = (model === 'string' ? '820101' : Buffer.from('820101', 'hex')) as never
      expect(hex(encoders.encodeTransactionOutput(decoded))).toBe(`bf180298021801d90018590001011801980202b800180059001d61${hash28}1803d90018590003820101ff`)
      delete decoded.amount.multiasset
      delete decoded.datum
      expect(hex(encoders.encodeTransactionOutput(decoded))).toBe(`bf180102180059001d61${hash28}1803d90018590003820101ff`)
    })

    it(`${model} retains the legacy datum-hash value contract (${trackPositions})`, () => {

      const raw               = `9f59001d60${hash28}1801590020${hash32}ff`
      const output            = codec.decodeTransactionOutput(decodeCbor(raw, { trackPositions }) as never)

      if (!output.datum || !('hash' in output.datum)) throw new Error('Expected hash')

      expect(typeof output.datum.hash === 'string').toBe(model === 'string')
      expect(hex(encoders.encodeTransactionOutput(output))).toBe(raw)
    })

    it(`${model} preserves voting-key widths while encoding new keys and anchors (${trackPositions})`, () => {

      const raw               = `b8019802180059001c${hash28}bf9f590020${hash32}1a000002c0ff98021801980279000161590020${hash32}ff`
      const decoded           = codec.decodeVotingProcedures(decodeCbor(raw, { trackPositions }) as never)!

      expect(hex(encoders.encodeVotingProcedures(decoded))).toBe(raw)

      const procedure         = decoded[0]![1][0]![1]

      if (!procedure.anchor) throw new Error('Expected anchor')

      expect(typeof procedure.anchor.url).toBe('string')
      procedure.anchor.url    = 'b'
      decoded[0]![1][0]![0]    = (model === 'string' ? 'ef'.repeat(32) + '0100' : Buffer.concat([Buffer.alloc(32, 0xef), Buffer.from('0100', 'hex')])) as never
      expect(hex(encoders.encodeVotingProcedures(decoded))).toBe(`b8019802180059001c${hash28}bf9f590020${'ef'.repeat(32)}1a00000100ff98021801980279000162590020${hash32}ff`)
    })

    it(`${model} preserves rational tags, proposal tuples and parameter map order (${trackPositions})`, () => {

      const proposal          = `9f1801581de0${hash28}98041800f6bf1805180718001803ff59001c${hash28}980279000161590020${hash32}ff`
      const bodyRaw           = bodyWith(`0f1800149f${proposal}ff`, 2)
      const body              = codec.decodeTransactionBody(decodeCbor(bodyRaw, { trackPositions }) as never)

      expect(hex(encoders.encodeTransactionBody(body))).toBe(bodyRaw)
      body.networkId          = 1
      expect(hex(encoders.encodeTransactionBody(body))).toBe(bodyRaw.replace('0f1800', '0f1801'))

      const rational          = 'db000000000000001e9f1900011a00000002ff'
      const decoded           = codec.decodeUnitInterval(decodeCbor(rational, { trackPositions }) as never)

      expect(hex(encoders.encodeUnitInterval(decoded))).toBe(rational)
      decoded[0]              = cn(65536, 24)
      expect(hex(encoders.encodeUnitInterval(decoded))).toBe('db000000000000001e9f1a000100001a00000002ff')
    })
  }
}
