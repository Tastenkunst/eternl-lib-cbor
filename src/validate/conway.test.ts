import {
  describe,
  expect,
  it,
}                             from 'vitest'

import * as strings           from '../decode'
import { encodeNativeScript } from '../encode'
import {
  type CborArray,
  type CborNumber,
  cn,
  createCborMap,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import {
  type ConwayFieldRule,
  assertConwayField,
  conwayFieldRules,
  decodeConwayFieldCbor,
  validateConwayFieldCbor,
}                             from './conway'
import { nativeScript }       from './dijkstra-scripts'

const hash28                  = 'aa'.repeat(28)
const hash32                  = 'bb'.repeat(32)
const pair                    = `5820${hash32}00`
const accepted: [ConwayFieldRule, string][] = [
  ['transaction_input', `82${pair}`],
  ['transaction_input', `9f590020${hash32}1b000000000000fffffF`],
  ['coin', '1bffffffffffffffff'],
  ['positive_coin', '01'],
  ['nonzero_int64', '3b7fffffffffffffff'],
  ['native_script', `9f180059001c${hash28}ff`],
  ['native_script', '83033b7fffffffffffffff80'],
  ['native_script', '82051bffffffffffffffff'],
  ['plutus_data', 'd87b9f5f5840' + 'ab'.repeat(64) + '41cdffff'],
  ['plutus_data', 'a200010002'], // Ordered Plutus maps allow duplicate keys.
  ['%constr<plutus_data>', 'd866821bffffffffffffffff80'],
  ['%constr<plutus_data>', 'd9057880'],
  ['value', '8200a0'],
  ['%multiasset<positive_coin>', 'a0'],
  ['mint', `a1581c${hash28}a14020`],
  ['asset_name', '40'],
  ['unit_interval', 'd81e820002'],
  ['nonnegative_interval', 'd81e820201'],
  ['unit_interval', 'd81e822021'],
  ['unit_interval', 'd81e82c249020000000000000000c249040000000000000000'],
  ['nonnegative_interval', 'd81e82c24901000000000000000002'],
  ['credential', `8201581c${hash28}`],
  ['vkeywitness', `825820${hash32}5840${'cc'.repeat(64)}`],
  ['bootstrap_witness', `845820${hash32}5840${'cc'.repeat(64)}4040`],
  ['cost_models', 'a118ff822000'],
  ['protocol_version', '820c1affffffff'],
]
const rejected: [ConwayFieldRule, string][] = [
  ['transaction_input', `815820${hash32}`],
  ['transaction_input', `83${pair}00`],
  ['transaction_input', `825820${hash32}20`],
  ['transaction_input', `825820${hash32}1a00010000`],
  ['transaction_input', `82581f${'bb'.repeat(31)}00`],
  ['transaction_input', `a15820${hash32}00`],
  ['transaction_input', `82${pair}00`],
  ['hash28', `5f581c${hash28}ff`],
  ['hash28', '5f00ff'], // Legacy permissive chunkless bytes must not pass.
  ['hash28', `d818581c${hash28}`],
  ['hash28', `581b${'aa'.repeat(27)}`],
  ['coin', '20'],
  ['coin', 'f90000'],
  ['coin', 'f800'],
  ['positive_coin', '00'],
  ['nonzero_int64', '00'],
  ['nonzero_int64', '1b8000000000000000'],
  ['native_script', `82068200581c${hash28}`],
  ['native_script', `82018182068200581c${hash28}`],
  ['native_script', '8204f90000'],
  ['native_script', '83040000'],
  ['native_script', '830300d9010280'],
  ['native_script', '83031b800000000000000080'],
  ['plutus_data', 'd8024100'],
  ['plutus_data', 'db00000000000000034100'],
  ['plutus_data', 'f6'],
  ['plutus_data', 'd879a0'],
  ['plutus_data', 'd9057980'],
  ['plutus_data', '5841' + '00'.repeat(65)],
  ['plutus_data', 'd879815841' + '00'.repeat(65)],
  ['%constr<plutus_data>', '00'],
  ['%constr<plutus_data>', 'd866822080'],
  ['%constr<plutus_data>', 'd86683008000'],
  ['mint', 'a0'],
  ['mint', `a1581c${hash28}a14000`],
  ['%multiasset<positive_coin>', `a1581c${hash28}a0`],
  ['%multiasset<positive_coin>', `a1581c${hash28}a14020`],
  ['%multiasset<positive_coin>', `a2581c${hash28}a1400159001c${hash28}a14002`],
  ['value', '9f00a0ff'],
  ['gov_action_id', `9f${pair}ff`],
  ['anchor', `827f6161ff5820${hash32}`],
  ['anchor', `9f61615820${hash32}ff`],
  ['value', '8200a0f6'],
  ['value', '8300a000'],
  ['unit_interval', 'd81e820201'],
  ['unit_interval', 'd81e820100'],
  ['unit_interval', '820001'],
  ['nonnegative_interval', 'd81e822001'],
  ['credential', `8202581c${hash28}`],
  ['network_id', '02'],
  ['protocol_version', '820d00'],
  ['cost_models', 'a119010080'],
  ['cost_models', 'a100811b8000000000000000'],
  ['anchor', `8261ff5820${hash32}`],
  ['ex_units', '9f0000ff'],
  ['ex_units', '821b800000000000000000'],
]

describe('opt-in Conway structural field boundary', () => {

  for (const [rule, raw] of accepted) {

    it(`accepts ${rule}: ${raw.slice(0, 30)}`, () => {

      expect(validateConwayFieldCbor(raw, rule)).toEqual([])
    })
  }

  for (const [rule, raw] of rejected) {

    it(`rejects ${rule}: ${raw.slice(0, 30)}`, () => {

      expect(validateConwayFieldCbor(raw, rule)).toHaveLength(1)
    })
  }

  it('leaves CborNumber identity, authored widths and original bytes untouched', () => {

    const raw                 = Buffer.from(`9802590020${hash32}1b0000000000000001`, 'hex')
    const value               = decodeCbor(raw, { trackPositions: true }) as CborArray
    const index               = value[1] as CborNumber

    assertConwayField(value, 'transaction_input')
    expect(value[1]).toBe(index)
    expect(index.additionalInfo).toBe(27)
    expect(value.bytes!.buffer).toBe(raw.buffer)
    expect(encodeCborBuffer(value)).toEqual(raw)
    expect(encodeCborBuffer(decodeConwayFieldCbor(raw, 'transaction_input'))).toEqual(raw)
  })

  it('preserves the Dijkstra guard alternative while rejecting it in Conway', () => {

    const raw                 = `82068200581c${hash28}`
    const value               = decodeCbor(raw)

    expect(() => nativeScript(value, 'script')).not.toThrow()
    expect(validateConwayFieldCbor(raw, 'native_script')).toHaveLength(1)
    expect(encodeCborBuffer(encodeNativeScript(strings.decodeNativeScript(value as never))).toString('hex')).toBe(raw)
  })

  it('checks nested data and native scripts without consuming the JS call stack', () => {

    expect(validateConwayFieldCbor('820181'.repeat(12000) + `8200581c${hash28}`, 'native_script')).toEqual([])
    expect(validateConwayFieldCbor('81'.repeat(12000) + '00', 'plutus_data')).toEqual([])
    expect(validateConwayFieldCbor('81'.repeat(12000) + 'f6', 'plutus_data')).toHaveLength(1)
  })

  it('uses the ledger compact-size bound across policies rather than serialized byte size', () => {

    const assets              = createCborMap<Buffer, CborNumber>()
    const policies            = createCborMap<Buffer, typeof assets>()

    for (let index = 0; index < 1488; index++) {

      const name              = Buffer.alloc(2)

      name.writeUInt16BE(index)
      assets.push([name, cn(1)])
    }

    policies.push([Buffer.alloc(28), assets])
    expect(() => assertConwayField(policies, '%multiasset<positive_coin>')).not.toThrow()
    assets.push([Buffer.from('ffff', 'hex'), cn(1)])
    expect(() => assertConwayField(policies, '%multiasset<positive_coin>')).toThrow()

    // Splitting the same assets across policies changes the compact bound.
    assets.pop()
    const last                = assets.pop()!
    const second              = createCborMap<Buffer, CborNumber>()

    second.push(last)
    policies.push([Buffer.alloc(28, 1), second])
    expect(() => assertConwayField(policies, '%multiasset<positive_coin>')).not.toThrow()
    second.push([Buffer.from('fffe', 'hex'), cn(1)])
    expect(() => assertConwayField(policies, 'mint')).toThrow()
  })

  it('rejects malformed hex and unadvertised rules instead of returning unchecked success', () => {

    for (const raw of ['0', 'zz', '0g']) { expect(validateConwayFieldCbor(raw, 'coin')).toHaveLength(1) }
    expect(() => assertConwayField(decodeCbor('00'), 'unknown_rule' as ConwayFieldRule)).toThrow('Unsupported Conway field rule')
    expect(() => assertConwayField(decodeCbor('00'), 'toString' as ConwayFieldRule)).toThrow('Unsupported Conway field rule')
    expect(conwayFieldRules).toContain('transaction_body')
    expect(conwayFieldRules).toHaveLength(97)
  })
})
