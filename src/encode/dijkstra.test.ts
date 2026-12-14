import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import edits                  from '../../test-fixtures/dijkstra/encoding-edits.json'
import coverage               from '../../test-fixtures/dijkstra/semantic-coverage.json'
import * as buffers           from '../decode-buffer/dijkstra'
import {
  type TransactionBuffer,
}                             from '../decode-buffer/types'
import * as strings           from '../decode/dijkstra'
import { type Transaction }   from '../decode/types'
import {
  CborHexString,
  cn,
  createCborMap,
  decodeCbor,
  encodeCborBuffer,
  isCborNumber,
}                             from '../lib'
import { readCborArrayItems } from '../lib/reader'
import {
  validateDijkstraBlockTransactionCbor,
  validateDijkstraSubmissionCbor,
}                             from '../validate/dijkstra'
import {
  encodeDijkstraBlockTransactionCbor,
  encodeDijkstraSubmission,
  encodeDijkstraSubmissionCbor,
}                             from './dijkstra'
import {
  encodeTransactionBody,
}                             from './index'
import { ERA }                from './types'

const fixture                 = (name: string) =>
  readFileSync(new URL(`../../test-fixtures/dijkstra/${name}.cbor`, import.meta.url))

const semantic                = (value: unknown): unknown => {

  if (Buffer.isBuffer(value)) {

    return value.toString('hex')
  }

  if (isCborNumber(value)) {

    return value.toFixed()
  }

  if (value instanceof String) {

    return value.toString()
  }

  if (typeof value === 'bigint') {

    return value.toString()
  }

  if (Array.isArray(value)) {

    return value.map(semantic)
  }

  if (value !== null && typeof value === 'object') {

    const record              = value as Record<string, unknown>
    const frames              = [
      'txCbor',
      'txBodyCbor',
      'txWitnessCbor',
      'txAuxCbor',
      'txHash',
      'parentTxHash',
      'subTransactions',
    ]

    return Object.fromEntries(
      Object.entries(record)
        .filter(
          ([key, item]) =>
            item !== undefined &&
            !['encoding', 'keyOrder', 'isMap', 'additionalInfo'].includes(key) &&
            (key !== 'bytes' || record.type === 'bytes') &&
            (!frames.includes(key) || (key === 'subTransactions' && !('txCbor' in record))),
        )
        .map(([key, item]) => [key, semantic(item)]),
    )
  }

  return value
}

describe.each([
  { name: 'buffer', codec: buffers },
  { name: 'string', codec: strings },
])('current Dijkstra $name encoding', ({ codec, name }) => {

  it.each(['parent', 'child'])('encodes edits from hash-only keys to script guards in a %s', (level) => {

    const hashes              = `0e81581c${'11'.repeat(28)}`
    const txBody              =
      level === 'parent' ? `a4008001800200${hashes}` : `a4008001800200178183a300800180${hashes}a0f6`
    const original            = `83${txBody}a0f6`
    const tx                  = codec.decodeDijkstraSubmissionCbor(original)
    const body                = level === 'parent' ? tx.body : tx.body.subTransactions[0]!.body

    expect(encodeDijkstraSubmissionCbor(tx).toString('hex')).toBe(original)
    expect(body.guards![0]!.hashOnly).toBe(true)

    body.guards![0]!.type     = cn(1)

    const encoded             = encodeDijkstraSubmissionCbor(tx)
    const decoded             = codec.decodeDijkstraSubmissionCbor(encoded)
    const result              = level === 'parent' ? decoded.body : decoded.body.subTransactions[0]!.body

    expect(result.guards![0]!.type.toFixed()).toBe('1')
    expect(result.guards![0]!.hashOnly).not.toBe(true)
    expect(semantic(result.guards![0]!.hash)).toBe('11'.repeat(28))
    expect(validateDijkstraSubmissionCbor(encoded)).toEqual([])
  })

  it.each(['', 'c2', 'c3'])('retains complete edits to chunked datum bytes with tag %s', (tag) => {

    const original            = `83a3008001800200a10481${tag}5f41014102fff6`
    const unchanged           = codec.decodeDijkstraSubmissionCbor(original)

    expect(encodeDijkstraSubmissionCbor(unchanged).toString('hex')).toBe(original)

    for (const edited of ['01', '010203', '11'.repeat(131), '']) {

      const tx                = codec.decodeDijkstraSubmissionCbor(original)
      const datum             = tx.witnessSet.plutusData![0]!

      if (datum.type !== 'bytes') {

        throw new Error('Expected byte datum')
      }

      datum.bytes             = name === 'buffer' ? Buffer.from(edited, 'hex') : edited

      const encoded           = encodeDijkstraSubmissionCbor(tx)
      const result            = codec.decodeDijkstraSubmissionCbor(encoded).witnessSet.plutusData![0]!

      if (result.type !== 'bytes') {

        throw new Error('Expected byte datum')
      }

      expect(semantic(result.bytes)).toBe(edited)
      expect(result.chunkSizes!.every((size) => size <= 64)).toBe(true)
      expect(validateDijkstraSubmissionCbor(encoded)).toEqual([])
    }
  })

  it.each(['ledger-transaction', 'semantic-coverage'])('round trips all authored fields in %s', (name) => {

    const raw                 = fixture(name)
    const original            = codec.decodeDijkstraSubmissionCbor(raw)
    const encoded             = encodeDijkstraSubmissionCbor(original)
    const decoded             = codec.decodeDijkstraSubmissionCbor(encoded)

    expect(validateDijkstraSubmissionCbor(encoded)).toEqual([])
    expect(semantic(decoded)).toEqual(semantic(original))

    if (name === 'ledger-transaction') {

      expect(encoded.equals(raw)).toBe(true)
    }

    // Ordinary child collection decoding retains the original tag and encoding.
    if (name === 'semantic-coverage') {

      expect(decoded.body.subTransactions[0]!.txHash.toString('hex')).toBe(coverage.childBodyId)
      expect(encoded.equals(raw)).toBe(true)
    }
  })

  it('matches independent initial and edited bytes despite stale frames, body bytes and hashes', () => {

    const tx                  = codec.decodeDijkstraSubmissionCbor(edits.initial.hex)
    const child               = tx.body.subTransactions[0]!

    expect(encodeDijkstraSubmissionCbor(tx).toString('hex')).toBe(edits.initial.hex)
    expect(tx.txHash.toString('hex')).toBe(edits.initial.parentId)
    expect(child.txHash.toString('hex')).toBe(edits.initial.childId)

    tx.body.fee               = cn(43)
    tx.body.startingAccountBalanceIntervals![0]![1] = [cn(2), cn(10)]
    child.body.ttl            = cn(99)
    child.body.requiredTopLevelGuards![0]![1] = null
    child.body.accountBalanceIntervals![0]![1] = cn(0)

    // Deliberately retain original frame data: encoding must read the models.
    const encoded             = encodeDijkstraSubmissionCbor(tx)
    const decoded             = codec.decodeDijkstraSubmissionCbor(encoded)

    expect(encoded.toString('hex')).toBe(edits.edited.hex)
    expect(decoded.txHash.toString('hex')).toBe(edits.edited.parentId)
    expect(decoded.body.subTransactions[0]!.txHash.toString('hex')).toBe(edits.edited.childId)
    expect(validateDijkstraSubmissionCbor(encoded)).toEqual([])
    expect(tx.txHash.toString('hex')).toBe(edits.initial.parentId)
    expect(tx.txCbor.toString('hex')).toBe(edits.initial.hex)
    expect(
      encodeCborBuffer(encodeTransactionBody(tx.body, { targetEra: ERA.DIJKSTRA })).equals(
        decoded.txBodyCbor,
      ),
    ).toBe(true)
  })

  it('encodes a newly constructed parent/child without requiring frame metadata', () => {

    const account             = 'e0' + '33'.repeat(28)
    const balance             = cn('9007199254740993')
    const tx: TransactionBuffer | Transaction =
      name === 'buffer'
        ? {

            body:             {

              inputs:         [],
              outputs:        [],
              fee:            cn(0),
              subTransactions: [
                {

                  body:       {

                    inputs:   [],
                    outputs:  [],
                    accountBalanceIntervals: Object.assign(createCborMap<Buffer, typeof balance>(), [
                      [Buffer.from(account, 'hex'), balance],
                    ]),
                  },
                  witnessSet: {},
                  auxiliaryData: null,
                },
              ],
            },
            witnessSet:       {},
          }
        : {

            body:             {

              inputs:         [],
              outputs:        [],
              fee:            cn(0),
              subTransactions: [
                {

                  body:       {

                    inputs:   [],
                    outputs:  [],
                    accountBalanceIntervals: Object.assign(createCborMap<CborHexString, typeof balance>(), [
                      [new CborHexString(account), balance],
                    ]),
                  },
                  witnessSet: {},
                  auxiliaryData: null,
                },
              ],
            },
            witnessSet:       {},
          }
    const encoded             = encodeDijkstraSubmissionCbor(tx)
    const decoded             = codec.decodeDijkstraSubmissionCbor(encoded)

    expect(validateDijkstraSubmissionCbor(encoded)).toEqual([])
    expect(semantic(decoded.body.subTransactions[0]!.body.accountBalanceIntervals![0]![1])).toBe(
      balance.toFixed(),
    )
    expect(decoded.body.fee.toFixed()).toBe('0')
    expect(decoded.auxiliaryData).toBeNull()
    expect(decoded.body.subTransactions[0]!.auxiliaryData).toBeNull()
  })

  it('encodes field removal, child-list edits and witness/auxiliary edits rather than cached tuples', () => {

    const tx                  = codec.decodeDijkstraSubmissionCbor(edits.initial.hex)

    tx.body.subTransactions.pop()
    delete tx.body.requiredTopLevelGuards
    delete tx.body.accountBalanceIntervals
    delete tx.body.startingAccountBalanceIntervals
    delete tx.body.directDeposits
    tx.witnessSet.redeemers![0]!.index = cn(12)

    const encoded             = encodeDijkstraSubmission(tx)

    encoded[2]                = null

    const bytes               = encodeCborBuffer(encoded)
    const decoded             = codec.decodeDijkstraSubmissionCbor(bytes)

    expect(validateDijkstraSubmissionCbor(bytes)).toEqual([])
    expect(decoded.body.subTransactions).toEqual([])
    expect(decoded.body.keyOrder!.map(Number)).toEqual([0, 1, 2])
    expect(decoded.witnessSet.redeemers![0]!.index.toFixed()).toBe('12')
    expect(decoded.auxiliaryData).toBeNull()
    expect(tx.subTransactions).toHaveLength(1)
  })

  it.each(['metadata', 'array', 'null'] as const)(
    'preserves the %s auxiliary format and hash-only guards',
    (format) => {

      const tx                = codec.decodeDijkstraSubmissionCbor(coverage.variants[format])
      const bytes             = encodeDijkstraSubmissionCbor(tx)

      expect(bytes.toString('hex')).toBe(coverage.variants[format])
      expect(validateDijkstraSubmissionCbor(bytes)).toEqual([])
    },
  )

  it('keeps compatibility submissions separate from both producer validity flags', () => {

    const tx                  = codec.decodeDijkstraSubmissionCbor(edits.initial.hex)
    const compatibility       = encodeDijkstraSubmissionCbor(tx, { format: 'legacy-true' })
    const decoded             = codec.decodeDijkstraSubmissionCbor(compatibility)

    expect(decoded.submissionFormat).toBe('legacy-true')
    expect(encodeDijkstraSubmissionCbor(decoded).equals(compatibility)).toBe(true)
    expect(encodeDijkstraSubmissionCbor(decoded, { format: 'flagless' }).toString('hex')).toBe(
      edits.initial.hex,
    )
    expect(validateDijkstraSubmissionCbor(compatibility)).toEqual([])
    expect(validateDijkstraBlockTransactionCbor(compatibility)).not.toEqual([])

    for (const isValid of [true, false]) {

      const block             = encodeDijkstraBlockTransactionCbor(tx, isValid)
      const parts             = readCborArrayItems(block, 0).items

      expect(codec.decodeDijkstraBlockTransactionCbor(block).txIsValid).toBe(isValid)
      expect(decodeCbor(parts[3]!)).toBe(isValid)
      expect(validateDijkstraBlockTransactionCbor(block)).toEqual([])
      expect(validateDijkstraSubmissionCbor(block)).not.toEqual([])
    }
  })

  it('round trips live Musashi parent/child bodies and witnesses', () => {

    const block               = codec.decodeDijkstraBlockCbor(fixture('musashi-child'))
    const tx                  = block.transactions[0]!
    const encoded             = encodeDijkstraBlockTransactionCbor(tx, tx.txIsValid)
    const decoded             = codec.decodeDijkstraBlockTransactionCbor(encoded)

    expect(validateDijkstraBlockTransactionCbor(encoded)).toEqual([])
    expect(semantic(decoded)).toEqual(semantic(tx))
    expect(decoded.body.subTransactions[0]!.txHash.equals(tx.body.subTransactions[0]!.txHash)).toBe(true)
  })
})
