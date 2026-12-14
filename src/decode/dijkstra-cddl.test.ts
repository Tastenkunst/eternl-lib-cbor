import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import edits                  from '../../test-fixtures/dijkstra/encoding-edits.json'
import * as buffers           from '../decode-buffer'
import {
  encodeAccountBalanceIntervals,
  encodeSubTransaction,
  encodeTransaction,
  encodeTransactionBody,
}                             from '../encode'
import {
  type EncodedAccountBalanceIntervals,
  type EncodedTransaction,
  ERA,
  REDEEMER_TAG,
}                             from '../encode/types'
import {
  cn,
  decodeCbor,
  encodeCborBuffer,
  isCborNumber,
}                             from '../lib'
import {
  validateDijkstraSubmissionCbor,
}                             from '../validate/dijkstra'
import {
  getMinimumTransactionEra,
}                             from '../validate/era'
import * as strings           from './index'

const account                 = 'e0' + '33'.repeat(28)
const fixture                 = (name: string) =>
  readFileSync(new URL(`../../test-fixtures/dijkstra/${name}.cbor`, import.meta.url))

// These paths intentionally use only the ordinary ledger codecs, without frames.
describe.each([
  { name: 'buffer', codec: buffers },
  { name: 'string', codec: strings },
])('Dijkstra CDDL through ordinary $name codecs', ({ name, codec }) => {

  it.each(['ledger-transaction', 'semantic-coverage'])(
    'round trips %s without semantic wrapper models',
    (source) => {

      const bytes             = fixture(source)
      const tx                = codec.decodeTransactionCbor(bytes)!
      const encoded           = encodeCborBuffer(encodeTransaction(tx, { targetEra: ERA.DIJKSTRA }))

      expect(encoded.equals(bytes)).toBe(true)
      expect(validateDijkstraSubmissionCbor(encoded)).toEqual([])
      expect(tx.body.subTransactions).toHaveLength(1)
      expect(tx.body.accountBalanceIntervals!.isMap).toBe(true)
      expect(Buffer.isBuffer(tx.body.accountBalanceIntervals![0]![0])).toBe(name === 'buffer')
      expect(tx.body).not.toHaveProperty('txBodyCbor')
      expect(tx).not.toHaveProperty('txHash')
    },
  )

  it('encodes edits against independent bytes with position tracking disabled', () => {

    const tx                  = codec.decodeTransaction(
      decodeCbor(edits.initial.hex, { trackPositions: false }) as EncodedTransaction,
    )!
    const child               = tx.body.subTransactions![0]!

    expect(tx.body.bytes).toBeUndefined()
    expect(child.body.bytes).toBeUndefined()
    expect(encodeCborBuffer(encodeTransaction(tx, { targetEra: ERA.DIJKSTRA })).toString('hex')).toBe(
      edits.initial.hex,
    )

    tx.body.fee               = cn(43)
    tx.body.startingAccountBalanceIntervals![0]![1] = [cn(2), cn(10)]
    child.body.ttl            = cn(99)
    child.body.requiredTopLevelGuards![0]![1] = null
    child.body.accountBalanceIntervals![0]![1] = cn(0)

    expect(encodeCborBuffer(encodeTransaction(tx, { targetEra: ERA.DIJKSTRA })).toString('hex')).toBe(
      edits.edited.hex,
    )
  })

  it.each([
    { hex: '00', value: '0' },
    { hex: '1bffffffffffffffff', value: '18446744073709551615' },
    { hex: '8200f6', value: ['0', null] },
    { hex: '82f600', value: [null, '0'] },
    { hex: '82001bffffffffffffffff', value: ['0', '18446744073709551615'] },
    { hex: '821bfffffffffffffffff6', value: ['18446744073709551615', null] },
  ])('maps reward_account => account_balance_interval $hex', ({ hex, value }) => {

    const bytes               = 'a1581d' + account + hex
    const balances            = codec.decodeAccountBalanceIntervals(decodeCbor(bytes) as EncodedAccountBalanceIntervals)!
    const interval            = balances[0]![1]

    expect(balances.isMap).toBe(true)
    expect(
      Buffer.isBuffer(balances[0]![0]) ? balances[0]![0].toString('hex') : balances[0]![0].toString(),
    ).toBe(account)
    expect(
      isCborNumber(interval) ? interval.toFixed() : interval.map((coin) => coin?.toFixed() ?? null),
    ).toEqual(value)
    expect(encodeCborBuffer(encodeAccountBalanceIntervals(balances)).toString('hex')).toBe(bytes)
  })

  it('retains indefinite map and interval encoding with nonminimal coin bytes', () => {

    const bytes               = 'bf581d' + account + '9f1800f6ffff'
    const balances            = codec.decodeAccountBalanceIntervals(
      decodeCbor(bytes, { trackPositions: true }) as EncodedAccountBalanceIntervals,
    )!

    expect(encodeCborBuffer(encodeAccountBalanceIntervals(balances)).toString('hex')).toBe(bytes)
  })

  it('recognizes and clears parent-only starting assertions through ordinary setters', () => {

    const tx                  = codec.decodeTransactionCbor('83a4008001800200181ba1581d' + account + '00a0f6')!

    expect(getMinimumTransactionEra(tx)).toBe(ERA.DIJKSTRA)
    expect(tx.body.startingAccountBalanceIntervals![0]![1].toString()).toBe('0')

    // Both model variants have their own setters and primitive representation.
    if (name === 'buffer') {

      buffers.setTransactionBodyStartingAccountBalanceIntervals(tx.body as buffers.TransactionBody, undefined)
    }

    else {

      strings.setTransactionBodyStartingAccountBalanceIntervals(tx.body as strings.TransactionBody, undefined)
    }

    expect(tx.body).not.toHaveProperty('startingAccountBalanceIntervals')
    expect(encodeCborBuffer(encodeTransactionBody(tx.body)).toString('hex')).toBe('a3008001800200')
  })
})

describe('Dijkstra child witness encoding', () => {

  it('encodes newly authored guarding redeemers as a map without encoding metadata', () => {

    const child               = strings.createSubTransaction(
      strings.createSubTransactionBody([], []),
      {

        redeemers:            [
          strings.createRedeemer(REDEEMER_TAG.GUARDING, cn(0), strings.createPlutusInteger(cn(0)), [
            cn(1),
            cn(2),
          ]),
        ],
      },
      null,
    )

    expect(encodeCborBuffer(encodeSubTransaction(child)).toString('hex')).toBe(
      '83a200800180a105a18206008200820102f6',
    )
    expect(
      encodeCborBuffer(
        encodeTransaction(
          { body: { inputs: [], outputs: [], fee: cn(0), subTransactions: [child] }, witnessSet: {} },
          { targetEra: ERA.DIJKSTRA },
        ),
      ).toString('hex'),
    ).toBe('83a4008001800200178183a200800180a105a18206008200820102f6a0f6')
  })
})
