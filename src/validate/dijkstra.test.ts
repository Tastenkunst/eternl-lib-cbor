import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import edits                  from '../../test-fixtures/dijkstra/encoding-edits.json'
import coverage               from '../../test-fixtures/dijkstra/semantic-coverage.json'
import {
  decodeDijkstraBlockCbor,
}                             from '../decode-buffer/dijkstra'
import {
  type CborValue,
  cn,
  createCborMap,
  createCborTag,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import {
  validateDijkstraBlockTransactionCbor,
  validateDijkstraSubmissionCbor,
  validateDijkstraSubTransactionBodyCbor,
  validateDijkstraTransactionBodyCbor,
}                             from './dijkstra'

const map                     = (...entries: Array<[CborValue, CborValue]>) =>
  Object.assign(createCborMap<CborValue, CborValue>(), entries)
const body                    = (...entries: Array<[CborValue, CborValue]>) =>
  map([cn(0), []], [cn(1), []], [cn(2), cn(0)], ...entries)
const child                   = (...entries: Array<[CborValue, CborValue]>) => map([cn(0), []], [cn(1), []], ...entries)
const raw                     = (txBody: CborValue = body(), witnesses: CborValue = map(), auxiliary: CborValue = null) =>
  encodeCborBuffer([txBody, witnesses, auxiliary])
const account                 = Buffer.from('e0' + '33'.repeat(28), 'hex')
const credential              = [cn(1), Buffer.alloc(28, 2)]
const anchor                  = ['https://example.com', Buffer.alloc(32, 1)]
const rational                = (numerator: number, denominator: number) =>
  createCborTag([cn(numerator), cn(denominator)], cn(30))
const params                  = (value: CborValue) => body([cn(20), [[cn(1), account, [cn(0), null, value, null], anchor]]])
const failures                = (txBody: CborValue, witnesses: CborValue = map(), auxiliary: CborValue = null) =>
  validateDijkstraSubmissionCbor(raw(txBody, witnesses, auxiliary))

describe('explicit Dijkstra structural validation', () => {

  it.each(['61ff', '62c0af', '63eda080', '7f61c361a9ff'])(
    'rejects malformed UTF-8 text %s in parent and child auxiliary data',
    (text) => {

      const auxiliary         = `a100${text}`
      const parent            = `83a3008001800200a0${auxiliary}`
      const nested            = `83a4008001800200178183a200800180a0${auxiliary}a0f6`

      expect(validateDijkstraSubmissionCbor(parent)).toMatchObject([{ message: 'Invalid UTF-8 text' }])
      expect(validateDijkstraSubmissionCbor(nested)).toMatchObject([{ message: 'Invalid UTF-8 text' }])
    },
  )

  it.each(['62c3a9', '7f62c3a96161ff', '63efbfbd'])(
    'accepts valid Unicode text %s including authored replacement characters',
    (text) => {

      expect(validateDijkstraSubmissionCbor(`83a3008001800200a0a100${text}`)).toEqual([])
    },
  )

  it.each(['ledger-transaction', 'semantic-coverage'])(
    'accepts the independent %s fixture in buffer and hex form',
    (name) => {

      const bytes             = readFileSync(new URL(`../../test-fixtures/dijkstra/${name}.cbor`, import.meta.url))

      expect(validateDijkstraSubmissionCbor(bytes)).toEqual([])
      expect(validateDijkstraSubmissionCbor(bytes.toString('hex'))).toEqual([])
    },
  )

  it.each(['musashi-populated', 'musashi-empty', 'musashi-child'])(
    'accepts every retained %s transaction',
    (name) => {

      const bytes             = readFileSync(new URL(`../../test-fixtures/dijkstra/${name}.cbor`, import.meta.url))
      const block             = decodeDijkstraBlockCbor(bytes)

      for (const tx of block.transactions) {

        expect(validateDijkstraBlockTransactionCbor(tx.txCbor)).toEqual([])
        expect(validateDijkstraTransactionBodyCbor(tx.txBodyCbor)).toEqual([])

        for (const child of tx.subTransactions) {

          expect(validateDijkstraSubTransactionBodyCbor(child.txBodyCbor)).toEqual([])
        }
      }
    },
  )

  it.each(coverage.parentKeys)('rejects a malformed value for parent body field %i', (key) => {

    const value               = body().filter(([field]) => Number(field) !== key)
    const txBody              = map(...value, [cn(key), true])

    expect(failures(txBody)).not.toEqual([])
  })

  it.each(coverage.childKeys)('rejects a malformed value for child body field %i', (key) => {

    const value               = child().filter(([field]) => Number(field) !== key)

    expect(failures(body([cn(23), [[map(...value, [cn(key), true]), map(), null]]]))).not.toEqual([])
  })

  it.each(coverage.witnessKeys)('rejects a malformed witness field %i at either level', (key) => {

    const witness             = map([cn(key), true])

    expect(failures(body(), witness)).not.toEqual([])
    expect(failures(body([cn(23), [[child(), witness, null]]]))).not.toEqual([])
  })

  it.each(coverage.parameterKeys)('rejects a malformed parameter %i', (key) => {

    expect(failures(params(map([cn(key), true])))).not.toEqual([])
  })

  it.each([2, 6, 13, 16, 17, 23, 27, 28])('rejects parent-only/unsupported child field %i', (key) => {

    const bytes               = encodeCborBuffer(child([cn(key), cn(0)]))

    expect(validateDijkstraSubTransactionBodyCbor(bytes)).toMatchObject([
      { position: `transaction.body.${key}`, message: 'Field is not supported in this Dijkstra structure' },
    ])
  })

  it.each([6, 10, 12, 28])('rejects obsolete/unknown parent field %i', (key) => {

    expect(failures(body([cn(key), cn(0)]))).toMatchObject([{ position: `transaction.body.${key}` }])
  })

  it('requires current parent/child fields and distinguishes the tuple formats', () => {

    expect(validateDijkstraTransactionBodyCbor(encodeCborBuffer(child()))).toMatchObject([
      { position: 'transaction.body.2' },
    ])
    expect(validateDijkstraSubTransactionBodyCbor(encodeCborBuffer(child()))).toEqual([])
    expect(validateDijkstraSubmissionCbor('83a201800200a0f6')).not.toEqual([])
    expect(validateDijkstraSubmissionCbor('83a200800200a0f6')).not.toEqual([])
    expect(validateDijkstraSubmissionCbor('84a3008001800200a0f5f6')).toEqual([])
    expect(validateDijkstraSubmissionCbor('84a3008001800200a0f4f6')).not.toEqual([])
    expect(validateDijkstraSubmissionCbor('84a3008001800200a0f6f5')).not.toEqual([])
    expect(validateDijkstraBlockTransactionCbor('84a3008001800200a0f6f4')).toEqual([])
    expect(validateDijkstraBlockTransactionCbor('84a3008001800200a0f5f6')).not.toEqual([])
    expect(validateDijkstraBlockTransactionCbor(raw())).not.toEqual([])
  })

  it.each([4, 9, 13, 14, 18, 20, 23])('rejects empty optional set/map field %i', (key) => {

    expect(failures(body([cn(key), key === 9 ? map() : []]))).not.toEqual([])
  })

  it.each([5, 19, 24, 25, 26, 27])('rejects empty optional map field %i', (key) => {

    expect(failures(body([cn(key), map()]))).not.toEqual([])
  })

  it.each(coverage.witnessKeys)('rejects an empty witness set/map %i', (key) => {

    expect(failures(body(), map([cn(key), key === 5 ? map() : []]))).not.toEqual([])
  })

  it('rejects duplicate fields and semantically duplicate keys with different integer encodings', () => {

    const duplicate           = cn(2)

    duplicate.additionalInfo  = 24

    expect(failures(body([duplicate, cn(1)]))).toMatchObject([{ message: 'Duplicate key or set element' }])
    expect(failures(body(), map([cn(8), [Buffer.from([1])]], [cn(8), [Buffer.from([2])]]))).not.toEqual([])
    expect(failures(body([cn(25), map([account, cn(1)], [account, cn(2)])]))).not.toEqual([])
    expect(failures(body([cn(24), map([credential, null], [credential, cn(0)])]))).not.toEqual([])
  })

  it('rejects equal pool certificates despite owner-set representation and rational differences', () => {

    const firstOwner          = Buffer.alloc(28, 1)
    const secondOwner         = Buffer.alloc(28, 2)
    const pool                = (owners: CborValue, margin: CborValue = rational(1, 2), bls = false) => [
      cn(3),
      Buffer.alloc(28),
      Buffer.alloc(32),
      ...(bls ? [null] : []),
      cn(0),
      cn(0),
      margin,
      account,
      owners,
      [],
      null,
    ]
    const original            = pool([firstOwner, secondOwner])

    for (const duplicate of [
      pool([secondOwner, firstOwner]),
      pool(createCborTag([firstOwner, secondOwner], cn(258))),
      pool([firstOwner, secondOwner], rational(2, 4)),
      pool([firstOwner, secondOwner], rational(1, 2), true),
    ]) {

      expect(failures(body([cn(4), [original, duplicate]]))).toMatchObject([
        { message: 'Duplicate key or set element' },
      ])
    }

    expect(failures(body([cn(4), [original, pool([firstOwner], rational(3, 4))]]))).toEqual([])
  })

  it('rejects equal governance proposals with reduced rational or committee-set representations', () => {

    const proposal            = (action: CborValue) => [cn(1), account, action, anchor]
    const parameterAction     = (margin: CborValue) => [cn(0), null, map([cn(39), margin]), null]
    const firstMember         = [cn(0), Buffer.alloc(28, 1)]
    const secondMember        = [cn(1), Buffer.alloc(28, 2)]
    const committeeAction     = (members: CborValue) => [cn(4), null, members, map(), rational(1, 2)]

    for (const [first, second] of [
      [parameterAction(rational(1, 2)), parameterAction(rational(2, 4))],
      [committeeAction([firstMember, secondMember]), committeeAction([secondMember, firstMember])],
      [committeeAction([firstMember]), committeeAction(createCborTag([firstMember], cn(258)))],
    ]) {

      expect(failures(body([cn(20), [proposal(first!), proposal(second!)]]))).toMatchObject([
        { message: 'Duplicate key or set element' },
      ])
    }

    expect(
      failures(
        body([
          cn(20),
          [proposal(parameterAction(rational(1, 2))), proposal(parameterAction(rational(3, 4)))],
        ]),
      ),
    ).toEqual([])
  })

  it('identifies duplicate children by original body ID even when witnesses differ', () => {

    const first               = [child(), map(), null]
    const second              = [child(), map([cn(1), [[cn(0), Buffer.alloc(28, 1)]]]), null]

    expect(failures(body([cn(23), [first, second]]))).toMatchObject([{ message: 'Duplicate child body ID' }])
  })

  it('allows distinct original child IDs and script/datum hashes despite equivalent decoded values', () => {

    const first               = decodeCbor('a3008001800300')
    const second              = decodeCbor('a300800180031800')
    const witnesses           = map(
      [cn(1), [decodeCbor('820400'), decodeCbor('82041800')]],
      [cn(4), [decodeCbor('00'), decodeCbor('1800')]],
    )

    expect(
      failures(
        body([
          cn(23),
          [
            [first, map(), null],
            [second, map(), null],
          ],
        ]),
        witnesses,
      ),
    ).toEqual([])
  })

  it('rejects duplicate key witnesses and duplicate redeemer purposes/indices', () => {

    expect(
      failures(
        body(),
        map([
          cn(0),
          [
            [Buffer.alloc(32, 1), Buffer.alloc(64, 2)],
            [Buffer.alloc(32, 1), Buffer.alloc(64, 3)],
          ],
        ]),
      ),
    ).not.toEqual([])
    expect(
      failures(
        body(),
        map([
          cn(5),
          map(
            [
              [cn(6), cn(0)],
              [cn(0), [cn(1), cn(2)]],
            ],
            [
              [cn(6), cn(0)],
              [cn(1), [cn(1), cn(2)]],
            ],
          ),
        ]),
      ),
    ).not.toEqual([])
    expect(failures(body(), map([cn(5), [[cn(0), cn(0), cn(0), [cn(1), cn(2)]]]]))).not.toEqual([])
  })

  it.each([
    createCborTag([], cn(259)),
    createCborTag(map([cn(6), []]), cn(259)),
    createCborTag(map([cn(0), []]), cn(259)),
    createCborTag(map([cn(5), [cn(1)]]), cn(259)),
    [map()],
    [map(), [], null],
    true,
  ])('rejects malformed auxiliary payloads at either transaction level', (auxiliary) => {

    expect(failures(body(), map(), auxiliary)).not.toEqual([])
    expect(failures(body([cn(23), [[child(), map(), auxiliary]]]))).not.toEqual([])
  })

  it('checks uint16 input indices, network ID, positive donation and exact coin bounds', () => {

    expect(failures(map([cn(0), [[Buffer.alloc(32), cn(65536)]]], [cn(1), []], [cn(2), cn(0)]))).not.toEqual(
      [],
    )
    expect(failures(body([cn(15), cn(2)]))).not.toEqual([])
    expect(failures(body([cn(22), cn(0)]))).not.toEqual([])
    expect(failures(map([cn(0), []], [cn(1), []], [cn(2), cn('18446744073709551616')]))).not.toEqual([])
    expect(failures(map([cn(0), []], [cn(1), []], [cn(2), cn('18446744073709551615')]))).toEqual([])
  })

  it('checks parameter bounds, rational domains, nullability and execution units', () => {

    for (const [key, item] of [
      [43, cn(65536)],
      [40, cn('4294967296')],
      [36, cn(0)],
      [38, rational(1, 0)],
      [39, rational(2, 1)],
      [50, rational(0, 1)],
      [47, [cn('9223372036854775808'), cn(0)]],
      [55, null],
    ] as Array<[number, CborValue]>) {

      expect(failures(params(map([cn(key), item])))).not.toEqual([])
    }

    expect(
      failures(params(map([cn(38), null], [cn(53), null], [cn(47), [cn('9223372036854775807'), cn(0)]]))),
    ).toEqual([])
  })

  it('accepts every account assertion form and rejects missing bounds or wrong account keys', () => {

    for (const value of [cn(0), [null, cn(0)], [cn(0), null], [cn(1), cn(2)]]) {

      expect(failures(body([cn(26), map([account, value])], [cn(27), map([account, value])]))).toEqual([])
    }

    for (const value of [[null, null], [cn(-1), null], [cn(0)], true]) {

      expect(failures(body([cn(26), map([account, value])]))).not.toEqual([])
    }

    expect(failures(body([cn(26), map([credential, cn(0)])]))).not.toEqual([])
    expect(failures(body([cn(25), map([Buffer.alloc(29), cn(0)])]))).not.toEqual([])
  })

  it('checks certificates, output datum/reference CBOR and signed/nonzero asset quantities', () => {

    const address             = Buffer.from('60' + '11'.repeat(28), 'hex')
    const output              = (entry: CborValue) => map([cn(0), []], [cn(1), [entry]], [cn(2), cn(0)])

    expect(failures(body([cn(4), [[cn(0), credential]]]))).not.toEqual([])
    expect(failures(body([cn(4), [[cn(7), credential, cn(-1)]]]))).not.toEqual([])
    expect(
      failures(
        output(
          map(
            [cn(0), address],
            [cn(1), cn(0)],
            [cn(2), [cn(1), createCborTag(Buffer.from('00ff', 'hex'), cn(24))]],
          ),
        ),
      ),
    ).not.toEqual([])
    expect(
      failures(
        output(
          map([cn(0), address], [cn(1), cn(0)], [cn(3), createCborTag(Buffer.from('820540', 'hex'), cn(24))]),
        ),
      ),
    ).not.toEqual([])
    expect(failures(body([cn(9), map([Buffer.alloc(28), map([Buffer.alloc(0), cn(0)])])]))).not.toEqual([])
    expect(
      failures(body([cn(9), map([Buffer.alloc(28), map([Buffer.alloc(0), cn('-9223372036854775808')])])])),
    ).toEqual([])
  })

  it('allows repeated Plutus map keys and chunked bounded bytes without confusing metadata limits', () => {

    const datum               = map([cn(0), cn(1)], [cn(0), cn(2)])
    const chunks              = decodeCbor('5f5840' + '01'.repeat(64) + '5840' + '02'.repeat(64) + 'ff')

    expect(failures(body(), map([cn(4), [datum, chunks]]))).toEqual([])
    expect(failures(body(), map([cn(4), [Buffer.alloc(65)]]))).not.toEqual([])
    expect(failures(body(), map(), map([cn(0), 'é'.repeat(32)]))).toEqual([])
    expect(failures(body(), map(), map([cn(0), 'é'.repeat(33)]))).not.toEqual([])
  })

  it.each(['', '0', 'zz', 'ff', '83a3008001800200a0f600', edits.initial.hex.slice(0, -2)])(
    'returns an error for malformed/trailing CBOR %s',
    (encoded) => {

      expect(validateDijkstraSubmissionCbor(encoded)).not.toEqual([])
    },
  )
})
