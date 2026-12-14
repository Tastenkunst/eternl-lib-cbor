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
  validateConwayFieldCbor,
}                             from './conway'
import {
  validateDijkstraTransactionBodyCbor,
}                             from './dijkstra'
import {
  type DijkstraReferenceFieldRule,
  assertDijkstraReferenceField,
  decodeDijkstraReferenceFieldCbor,
  dijkstraReferenceFieldRules,
  validateDijkstraReferenceFieldCbor,
}                             from './dijkstra-reference'

const hash28                  = 'aa'.repeat(28)
const hash32                  = 'bb'.repeat(32)
const signature               = 'cc'.repeat(64)
const credential              = `8200581c${hash28}`
const body                    = 'a3008001800200'
const native                  = `8200581c${hash28}`
const wideNative              = `9f180059001c${hash28}ff`
const bootstrap               = (signature: string, chainCode = hash32) => `845820${hash32}5840${signature}5820${chainCode}40`

describe('pinned Dijkstra reference structural boundary', () => {

  it('covers exactly the 99 pinned rules', () => {

    expect(dijkstraReferenceFieldRules).toHaveLength(99)
    expect(new Set(dijkstraReferenceFieldRules).size).toBe(99)
  })

  it('preserves CborNumber identity and widths while allowing edits', () => {

    const raw                 = 'bb0000000000000003190000801801801b00000000000000021b0020000000000001'
    const tree                = decodeDijkstraReferenceFieldCbor(raw, 'transaction_body') as CborMap
    const fee                 = tree[2]![1] as CborNumber
    const key                 = tree[2]![0]

    assertDijkstraReferenceField(tree, 'transaction_body')
    expect(tree[2]![1]).toBe(fee)
    expect(tree[2]![0]).toBe(key)
    expect(fee.toFixed()).toBe('9007199254740993')
    expect(encodeCborBuffer(tree).toString('hex')).toBe(raw)
    tree[2]![1]                = cn('9007199254740994')
    expect(encodeCborBuffer(tree).toString('hex')).toBe(raw.slice(0, -2) + '02')
  })

  it('keeps reference credential balances separate from active reward-account balances', () => {

    const reference           = `a4008001800200181aa1${credential}8201f6`
    const active              = `a4008001800200181aa1581de0${hash28}8201f6`

    expect(validateDijkstraReferenceFieldCbor(reference, 'transaction_body')).toEqual([])
    expect(validateDijkstraTransactionBodyCbor(reference)).toHaveLength(1)
    expect(validateDijkstraTransactionBodyCbor(active)).toEqual([])
    expect(validateDijkstraReferenceFieldCbor(active, 'transaction_body')).toHaveLength(1)
  })

  it('keeps protocol-12 framing separate from Conway framing', () => {

    for (const [rule, raw] of [
      ['hash28', `5f4059001c${hash28}ff`],
      ['ex_units', '9f18001b0000000000000001ff'],
      ['anchor', `9f7f6161ff5f5820${hash32}ffff`],
      ['protocol_version', '820d00'],
    ] as const) {

      expect(validateDijkstraReferenceFieldCbor(raw, rule)).toEqual([])
      expect(validateConwayFieldCbor(raw, rule)).toHaveLength(1)
    }
  })

  it('distinguishes timelocks from Dijkstra native scripts in standalone auxiliary_scripts', () => {

    const guard               = `8206${credential}`

    expect(validateDijkstraReferenceFieldCbor(guard, 'native_script')).toEqual([])
    expect(validateDijkstraReferenceFieldCbor(`81${guard}`, 'auxiliary_scripts')).toHaveLength(1)
    expect(validateDijkstraReferenceFieldCbor(`82a081${guard}`, 'auxiliary_data_array')).toEqual([])
  })

  it('checks native-script uniqueness by encoded bytes rather than semantic values', () => {

    expect(validateDijkstraReferenceFieldCbor(`a10182${native}${wideNative}`, 'transaction_witness_set')).toEqual([])
    expect(validateDijkstraReferenceFieldCbor(`a10182${native}${native}`, 'transaction_witness_set')).toHaveLength(1)
    expect(validateDijkstraReferenceFieldCbor('a10482001800', 'transaction_witness_set')).toEqual([])
    expect(validateDijkstraReferenceFieldCbor('a104820000', 'transaction_witness_set')).toHaveLength(1)
  })

  it('uses the pinned ledger witness identities, including bootstrap chain code and attributes', () => {

    const otherSignature      = 'dd'.repeat(64)
    const first               = bootstrap(signature)
    const second              = bootstrap(otherSignature)

    expect(validateDijkstraReferenceFieldCbor(`a10282${first}${second}`, 'transaction_witness_set')).toHaveLength(1)
    expect(validateDijkstraReferenceFieldCbor(`a10282${first}${bootstrap(otherSignature, 'ee'.repeat(32))}`, 'transaction_witness_set')).toEqual([])
    expect(validateDijkstraReferenceFieldCbor(`a10082825820${hash32}5840${signature}825820${hash32}5840${otherSignature}`, 'transaction_witness_set')).toEqual([])
  })

  it('allows repeated redeemer keys but requires a nonempty map', () => {

    expect(validateDijkstraReferenceFieldCbor('a282060082009f0000ff8206008201820000', 'redeemers')).toEqual([])
    expect(validateDijkstraReferenceFieldCbor('8184000000820000', 'redeemers')).toHaveLength(1)
    expect(validateDijkstraReferenceFieldCbor('a0', 'redeemers')).toHaveLength(1)
  })

  it('does not accept newer witness or parameter fields in the pinned reference', () => {

    expect(validateDijkstraReferenceFieldCbor('a108814100', 'transaction_witness_set')).toHaveLength(1)
    expect(validateDijkstraReferenceFieldCbor('a1182800', 'protocol_param_update')).toHaveLength(1)
    expect(validateDijkstraReferenceFieldCbor('d90103a105814100', 'auxiliary_data')).toEqual([])
  })

  it('accepts mempool compatibility flags only at the top level and outside blocks', () => {

    expect(validateDijkstraReferenceFieldCbor(`84${body}a0f5f6`, 'transaction')).toEqual([])
    expect(validateDijkstraReferenceFieldCbor(`84${body}a0f4f6`, 'transaction')).toHaveLength(1)
    expect(validateDijkstraReferenceFieldCbor(`84f68184${body}a0f5f6f6f6`, 'block_body')).toHaveLength(1)
    expect(validateDijkstraReferenceFieldCbor('a3008001800200', 'sub_transaction_body')).toHaveLength(1)
  })

  it.each(['', '00ff', '5f00', 'ff', '0', 'gg'])(
    'rejects malformed or trailing input %s',
    raw => expect(validateDijkstraReferenceFieldCbor(raw, 'coin')).toHaveLength(1),
  )

  it('rejects unknown rule names', () => {

    expect(() => assertDijkstraReferenceField(cn(1), 'toString' as DijkstraReferenceFieldRule)).toThrow('Unsupported Dijkstra reference field rule')
  })
})
