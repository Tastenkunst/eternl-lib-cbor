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
  encodeDijkstraReferenceLedgerField,
}                             from './dijkstra-reference'
import {
  createLedgerFieldOrder,
}                             from './ledger-field-order'

const hash                    = 'ab'.repeat(28)
const policy                  = `5f4059001c${hash}ff`
const key                     = `9f1800${policy}ff`
const script                  = `8201${policy}`
const mint                    = `bf${policy}bf5f41ffff1b00200000000000015f41004100ff190002ffff`
const sortedMint              = `bf${policy}bf5f41004100ff1900025f41ffff1b0020000000000001ffff`
const address                 = `581d60${hash}`
const lowOwner                = `5f581c${'00'.repeat(28)}ff`
const highOwner               = `581c${'ff'.repeat(28)}`
const owners                  = `82${highOwner}${lowOwner}`
const sortedOwners            = `d9010282${lowOwner}${highOwner}`
const poolPrefix              = `03${policy}5820${'11'.repeat(32)}`
const poolTail                = `18001800d81e8218001801581de0${hash}${owners}80f6`
const poolTailSorted          = poolTail.replace(owners, sortedOwners)
const bls                     = `825860${'22'.repeat(96)}5830${'33'.repeat(48)}`
const body                    = `a500800181a200${address}0182190000${mint}020004818b${poolPrefix}f6${poolTail}181aa2${key}1801${script}190002`
const vectors                 = [
  ['mint', mint, sortedMint],
  ['%multiasset<positive_coin>', mint, sortedMint],
  ['value', `9f190000${mint}ff`, `9f190000${sortedMint}ff`],
  ['account_balance_intervals', `bf${key}1b0020000000000001${script}9f190002f6ffff`, `bf${script}9f190002f6ff${key}1b0020000000000001ff`],
  ['withdrawals', `a25f581de0${hash}ff1801581df0${hash}190002`, `a2581df0${hash}1900025f581de0${hash}ff1801`],
  ['gov_action', `8504f682${key}${script}a2${key}1801${script}190002d81e820102`, `8504f6d9010282${script}${key}a2${script}190002${key}1801d81e820102`],
  ['cost_models', 'bf18ff811b002000000000000118038100ff', 'bf1803810018ff811b0020000000000001ff'],
  ['protocol_param_update', 'a31827181e1812a218ff8100180381001826f6', 'invalid'],
  ['protocol_param_update', 'a31827d81e8200011812a218ff8100180381001826f6', 'a31812a21803810018ff81001826f61827d81e820001'],
  ['certificate', `8a${poolPrefix}${poolTail}`, `8a${poolPrefix}${poolTailSorted}`],
  ['certificate', `8b${poolPrefix}f6${poolTail}`, `8a${poolPrefix}${poolTailSorted}`],
  ['certificate', `8b${poolPrefix}${bls}${poolTail}`, `8b${poolPrefix}${bls}${poolTailSorted}`],
  ['transaction_output', `a200${address}0182190000${mint}`, `82${address}82190000${sortedMint}`],
  ['transaction_body', body, body],
  ['transaction_witness_set', 'a10482001800', 'a10482001800'],
  ['redeemers', 'a282060082009f0000ff8206008201820000', 'a282060082009f0000ff8206008201820000'],
  ['auxiliary_data', 'd90103a105815f40ff', 'd90103a105815f40ff'],
] as const

describe('explicit pinned Dijkstra ledger representation', () => {

  for (const trackPositions of [true, false]) {

    for (const [rule, input, expected] of vectors) {

      it(`${rule} preserves numeric objects and leaves its source tree unchanged (${trackPositions}): ${input.slice(0, 25)}`, () => {

        const tree            = decodeCbor(input, { trackPositions })

        if (expected === 'invalid') {

          expect(() => encodeDijkstraReferenceLedgerField(tree, rule)).toThrow()
          return
        }

        expect(encodeDijkstraReferenceLedgerField(tree, rule).toString('hex')).toBe(expected)
        expect(encodeCborBuffer(tree).toString('hex')).toBe(input)
      })
    }
  }

  it('sorts chunked keys semantically without replacing their encoding objects or numeric values', () => {

    const tree                = decodeCbor(mint, { trackPositions: false }) as CborMap
    const assets              = tree[0]![1] as CborMap
    const asset               = assets[0]![0]
    const quantity            = assets[0]![1] as CborNumber
    const ordered             = createLedgerFieldOrder(true)(tree, 'mint') as CborMap

    expect(ordered[0]![0]).toBe(tree[0]![0])
    expect(ordered[0]![1][1][0]).toBe(asset)
    expect(ordered[0]![1][1][1]).toBe(quantity)
    expect(quantity.toFixed()).toBe('9007199254740993')
    assets[0]![1]             = cn('9007199254740994')
    expect(encodeDijkstraReferenceLedgerField(tree, 'mint').toString('hex')).toBe(sortedMint.replace('0020000000000001', '0020000000000002'))
  })

  it('rebuilds chunked script-reference wrappers while preserving native-script bytes', () => {

    const native              = `9f1806${key}ff`
    const wrapper             = `9f1800${native}ff`
    const input               = decodeCbor(`a300${address}010003d8185f40${encodeCborBuffer(Buffer.from(wrapper, 'hex')).toString('hex')}ff`)
    const expected            = `a300${address}010003d818${encodeCborBuffer(Buffer.from('8200' + native, 'hex')).toString('hex')}`

    expect(encodeDijkstraReferenceLedgerField(input, 'transaction_output').toString('hex')).toBe(expected)
  })

  it('rebuilds opaque Plutus-v4 wrappers from the current chunk contents', () => {

    const wrapper             = Buffer.from('9f18045f40aabbff', 'hex')
    const malformed           = decodeCbor(`a300${address}010003d818${encodeCborBuffer(wrapper).toString('hex')}`)

    expect(() => encodeDijkstraReferenceLedgerField(malformed, 'transaction_output')).toThrow()

    const input               = decodeCbor(`a300${address}010003d8184a9f18045f4042aabbffff`)
    const expected            = `a300${address}010003d81845820442aabb`

    expect(encodeDijkstraReferenceLedgerField(input, 'transaction_output').toString('hex')).toBe(expected)
  })
})
