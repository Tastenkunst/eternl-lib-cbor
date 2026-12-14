import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  type CborMap,
  type CborNumber,
  cn,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import {
  type ConwayFieldRule,
  assertConwayField,
  decodeConwayFieldCbor,
  validateConwayFieldCbor,
}                             from './conway'
import { witnessSet }         from './dijkstra-scripts'

const hash28                  = 'aa'.repeat(28)
const hash32                  = 'bb'.repeat(32)
const address                 = `581d60${hash28}`
const reward                  = `581de0${hash28}`
const native                  = `8200581c${hash28}`
const body                    = 'a3008001800200'
const anchor                  = `8261585820${hash32}`

const accepted: [ConwayFieldRule, string][] = [
  ['transaction', `9f${body}a0f5f6ff`],
  ['transaction_body', 'a418020018018018008018161a00000001'], // Wide record keys and positive donation.
  ['auxiliary_data', 'd90103a200a1007f61616162ff0180'],
  ['metadatum', 'a200010002'],
  ['pool_metadata', '9f616140ff'],
  ['pool_voting_thresholds', '9f' + 'd81e820001'.repeat(5) + 'ff'],
  ['drep_voting_thresholds', '9f' + 'd81e820001'.repeat(10) + 'ff'],
  ['voter', `9f180059001c${hash28}ff`],
  ['script', '820341ff'], // Opaque serialized Plutus bytes; no UPLC evaluation.
  ['redeemers', 'a282000082008200008200008201820000'],
  ['transaction_witness_set', `a20182${native}${native}04820000`],
  ['transaction_witness_set', `a10082825820${hash32}5840${'cc'.repeat(64)}825820${hash32}5840${'cc'.repeat(64)}`],
  ['proposal_procedure', `8400${reward}8106${anchor}`],
  ['transaction_output', `a200${address}0100`],
]
const rejected: [ConwayFieldRule, string][] = [
  ['transaction', `84${body}a000f6`],
  ['transaction', `84${body}a0f5d90103a10580`],
  ['transaction_body', 'a200800180'],
  ['transaction_body', 'a40080018002000600'],
  ['transaction_body', 'a40080018002001600'], // Treasury donation must be positive.
  ['transaction_body', `a30082825820${hash32}0082590020${hash32}180001800200`],
  ['auxiliary_data', 'd90103a1018182068200581c' + hash28],
  ['metadata', 'a20000180001'],
  ['metadatum', '5841' + 'ab'.repeat(65)],
  ['metadatum', '7f61ffff'],
  ['reward_account', `581de2${hash28}`],
  ['address', `581d62${hash28}`],
  ['address', `582040${hash28}808000`],
  ['certificate', `83068200581c${hash28}00`],
  ['certificates', `8282008200581c${hash28}8200821800581c${hash28}`],
  ['protocol_param_update', 'a10c00'],
  ['protocol_param_update', 'a1041a00010000'],
  ['voting_procedure', '8203f6'],
  ['proposal_procedure', `9f00${reward}8106${anchor}ff`],
  ['redeemers', 'a0'],
  ['redeemers', 'a18200009f00820000ff'],
  ['transaction_witness_set', 'a1038241004100'],
  ['transaction_witness_set', 'a1068241004100'],
  ['transaction_witness_set', 'a1078241004100'],
  ['transaction_witness_set', 'a10180'],
  ['transaction_witness_set', 'a108814100'],
  ['babbage_transaction_output', `bb000000000000000200${address}0100`],
]

describe('complete Conway structural boundary', () => {

  for (const [rule, raw] of accepted) {

    it(`accepts ${rule} ${raw.slice(0, 30)}`, () => {

      expect(validateConwayFieldCbor(raw, rule)).toEqual([])
    })
  }

  for (const [rule, raw] of rejected) {

    it(`rejects ${rule} ${raw.slice(0, 30)}`, () => {

      expect(validateConwayFieldCbor(raw, rule)).toHaveLength(1)
    })
  }

  it('retains the stricter active Dijkstra witness profile', () => {

    const raw                 = `a10182${native}${native}`

    expect(validateConwayFieldCbor(raw, 'transaction_witness_set')).toEqual([])
    expect(() => witnessSet(decodeCbor(raw, { trackPositions: true }), 'witnesses')).toThrow()
  })

  it('validates complete bodies without replacing CborNumbers or concealing edits', () => {

    const raw                 = 'bf18008018018018021b0000000000000001ff'
    const decoded             = decodeConwayFieldCbor(raw, 'transaction_body') as CborMap<CborNumber>
    const fee                 = decoded[2]![1]

    assertConwayField(decoded, 'transaction_body')
    expect(decoded[2]![1]).toBe(fee)
    expect(encodeCborBuffer(decoded).toString('hex')).toBe(raw)
    decoded[2]![1]             = cn(24)
    assertConwayField(decoded, 'transaction_body')
    expect(encodeCborBuffer(decoded).toString('hex')).toBe('bf18008018018018021818ff')
    decoded[2]![1]             = cn(-1)
    expect(() => assertConwayField(decoded, 'transaction_body')).toThrow()
  })
})
