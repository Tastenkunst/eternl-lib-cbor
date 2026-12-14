import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
  vi,
}                             from 'vitest'

import * as strings           from '../decode/dijkstra'
import {
  encodeDijkstraBlockTransactionCbor,
}                             from '../encode/dijkstra'
import * as cbor              from '../lib'
import {
  validateDijkstraBlockTransactionCbor,
  validateDijkstraSubmissionCbor,
}                             from '../validate/dijkstra'
import * as buffers           from './dijkstra'

describe('Dijkstra checked decoding without reparsing', () => {

  for (const [model, decoder] of [['buffer', buffers], ['string', strings]] as const) {

    it(`parses each component exactly once in the ${model} checked path`, () => {

      const raw               = '84a300800180021b0020000000000001a0f6f5'
      const baseline          = decoder.decodeDijkstraBlockTransactionCbor(raw)
      const parse             = vi.spyOn(cbor, 'decodeCbor')

      try {

        const checked         = decoder.decodeDijkstraBlockTransactionCbor(raw, { validate: true })

        expect(parse).toHaveBeenCalledTimes(3)
        expect(checked).toEqual(baseline)
        expect(checked.body.fee.toFixed()).toBe('9007199254740993')
        expect(checked.body.fee.additionalInfo).toBe(27)
        expect(encodeDijkstraBlockTransactionCbor(checked, true).toString('hex')).toBe(raw)
      }

      finally { parse.mockRestore() }
    })

    it.each(['83a3008001800200a0f6', '84a3008001800200a0f5f6'])(
      `checks both authored submission envelopes in the ${model} model`, raw => {

        expect(validateDijkstraSubmissionCbor(raw)).toEqual([])
        expect(decoder.decodeDijkstraSubmissionCbor(raw, { validate: true })).toEqual(decoder.decodeDijkstraSubmissionCbor(raw))
        expect(() => decoder.decodeDijkstraSubmissionCbor(`${raw}00`, { validate: true })).toThrow()
      },
    )

    it.each([
      '84a3008001800200a100818241aa41bbf6f5', // Wrong parent witness lengths.
      '84a4008001800200178183a200800180a100818241aa41bbf6a0f6f5', // Wrong child witness lengths.
      '84a3008001800200a0a10061fff5', // Invalid authored UTF-8.
    ])(`enforces structural rules beyond framing in the ${model} model`, raw => {

      expect(validateDijkstraBlockTransactionCbor(raw)).not.toEqual([])
      expect(() => decoder.decodeDijkstraBlockTransactionCbor(raw)).not.toThrow()
      expect(() => decoder.decodeDijkstraBlockTransactionCbor(raw, { validate: true })).toThrow()
    })

    it.each([
      ['musashi-child', 'leios'], ['musashi-populated', 'leios'], ['dijkstranet-populated', 'praos'],
    ] as const)(`keeps ${model} block %s values, children, hashes and byte views`, (name, format) => {

      const raw               = readFileSync(new URL(`../../test-fixtures/dijkstra/${name}.cbor`, import.meta.url))
      const baseline          = decoder.decodeDijkstraBlockCbor(raw, format)
      const checked           = decoder.decodeDijkstraBlockCbor(raw, format, { validate: true })

      expect(checked).toEqual(baseline)

      for (const tx of checked.transactions) {

        expect(tx.txCbor.buffer).toBe(raw.buffer)
        expect(encodeDijkstraBlockTransactionCbor(tx, tx.txIsValid)).toEqual(tx.txCbor)
      }
    })
  }
})
