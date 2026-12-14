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
}                             from '../validate/conway'
import {
  encodeConwayLedgerField,
}                             from './conway'
import { conwayLedgerOrder }  from './conway-order'

const hash                    = 'ab'.repeat(28)
const address                 = `581d60${hash}`
const policy                  = `581c${hash}`
const mint                    = `a1${policy}a241ff1801420000190002`
const sortedMint              = `a1${policy}a242000019000241ff1801`
const key                     = `8200${policy}`
const script                  = `8201${policy}`
const anchor                  = `82605820${'11'.repeat(32)}`
const body                    = `a300800181a200${address}0182190000${mint}0200`
const pool                    = `8a03581c${'11'.repeat(28)}5820${'22'.repeat(32)}0000d81e820001581de0${hash}82581c${'ff'.repeat(28)}581c${'00'.repeat(28)}80f6`
const poolSorted              = pool.replace(`82581c${'ff'.repeat(28)}581c${'00'.repeat(28)}`, `d9010282581c${'00'.repeat(28)}581c${'ff'.repeat(28)}`)
const byron                   = '582c82d81858229803581c' + '11'.repeat(28) + 'a0001a21b3cd0d'
const byronExpected           = '582b82d818582183581c' + '11'.repeat(28) + 'a0001a4e47c474'

const vectors                 = [
  ['mint', mint, sortedMint],
  ['%multiasset<positive_coin>', mint, sortedMint],
  ['value', `82190000${mint}`, `82190000${sortedMint}`],
  ['value', '82190000a0', '190000'],
  ['withdrawals', `a2581de0${hash}1801581df0${hash}190002`, `a2581df0${hash}190002581de0${hash}1801`],
  ['withdrawals', `a2581df1${hash}01581de0${hash}02`, `a2581de0${hash}02581df1${hash}01`],
  ['gov_action', `8504f682${key}${script}a2${key}1801${script}190002d81e820102`, `8504f6d9010282${script}${key}a2${script}190002${key}1801d81e820102`],
  ['certificates', `81${pool}`, `d9010281${poolSorted}`],
  ['certificate', pool, poolSorted],
  ['proposal_procedures', `818400581de0${hash}8106${anchor}`, `d90102818400581de0${hash}8106${anchor}`],
  ['cost_models', 'a218ff810018038100', 'a21803810018ff8100'],
  ['babbage_transaction_output', `a200${address}0182190000${mint}`, `82${address}82190000${sortedMint}`],
  ['transaction_output', `a300${address}01000282005820${'22'.repeat(32)}`, `83${address}005820${'22'.repeat(32)}`],
  ['transaction_output', `a300${address}010003d818455f0140ff00`, 'invalid'],
  ['transaction_body', body, body],
  ['address', byron, byronExpected],
] as const

describe('explicit Conway ledger representation', () => {

  for (const trackPositions of [true, false]) {

    for (const [rule, input, expected] of vectors) {

      it(`${rule}: transforms only the requested field without mutating its tree (${trackPositions}): ${input.slice(0, 20)}`, () => {

        const tree            = decodeCbor(input, { trackPositions })

        if (expected === 'invalid') {

          expect(() => encodeConwayLedgerField(tree, rule)).toThrow()
          return
        }

        expect(encodeConwayLedgerField(tree, rule).toString('hex')).toBe(expected)
        expect(encodeCborBuffer(tree).toString('hex')).toBe(input)
      })
    }
  }

  it('retains the actual CborNumber objects, widths and values after sorting', () => {

    const tree                = decodeCbor(mint, { trackPositions: false }) as CborMap
    const assets              = tree[0]![1] as CborMap
    const quantity            = assets[0]![1] as CborNumber

    expect(quantity.additionalInfo).toBe(24)
    const ordered             = conwayLedgerOrder(tree, 'mint') as CborMap
    expect(ordered[0]![1][1][1]).toBe(quantity)
    assets[0]![1]             = cn(24, 26)
    expect(encodeConwayLedgerField(tree, 'mint').toString('hex')).toBe(sortedMint.replace('41ff1801', '41ff1a00000018'))
    expect(quantity.toNumber()).toBe(1)
  })

  it('rebuilds the script-reference wrapper while retaining memoized native bytes', () => {

    const native              = '9f18041801ff'
    const embedded            = encodeCborBuffer([cn(0, 24), decodeCbor(native)])
    const input               = decodeCbor(`a300${address}010003d818${encodeCborBuffer(embedded).toString('hex')}`)
    const expected            = `a300${address}010003d818${encodeCborBuffer(Buffer.from('8200' + native, 'hex')).toString('hex')}`

    expect(encodeConwayLedgerField(input, 'transaction_output').toString('hex')).toBe(expected)
  })

  it('rebuilds the language and Plutus byte wrappers from current opaque payloads', () => {

    const payload             = Buffer.from('9f1803590002aabbff', 'hex')
    const input               = decodeCbor(`a300${address}010003d818${encodeCborBuffer(payload).toString('hex')}`)
    const expected            = `a300${address}010003d81845820342aabb`

    expect(encodeConwayLedgerField(input, 'transaction_output').toString('hex')).toBe(expected)
  })


  it('orders voters by credential constructor and governance IDs numerically', () => {

    const id                  = `5820${'22'.repeat(32)}`
    const votes               = `a282${id}18188200f682${id}028200f6`
    const sortedVotes         = `a282${id}028200f682${id}18188200f6`
    const input               = decodeCbor(`a58200${policy}${votes}8201${policy}${votes}8202${policy}${votes}8203${policy}${votes}8204${policy}${votes}`)
    const expected            = `a58201${policy}${sortedVotes}8200${policy}${sortedVotes}8203${policy}${sortedVotes}8202${policy}${sortedVotes}8204${policy}${sortedVotes}`

    expect(encodeConwayLedgerField(input, 'voting_procedures').toString('hex')).toBe(expected)
  })

  it('recomputes Byron CRC rather than replaying the input envelope', () => {

    const tree                = decodeCbor(byron)
    const encoded             = encodeConwayLedgerField(tree, 'address')

    expect(validateConwayFieldCbor(encoded, 'address')).toEqual([])
    expect(encoded.toString('hex')).toBe(byronExpected)
    expect(encodeCborBuffer(tree).toString('hex')).toBe(byron)
  })
})
