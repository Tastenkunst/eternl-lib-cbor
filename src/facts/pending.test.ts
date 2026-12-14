import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  decodeDijkstraBlockFrames,
}                             from '../decode-buffer/dijkstra'
import { readCborArrayItems } from '../lib/reader'
import {
  extractDijkstraTransactionFacts,
  extractPendingTransactionFacts,
  extractTransactionFacts,
}                             from './index'

const fixture                 = (name: string) => readFileSync(new URL(`../../test-fixtures/dijkstra/${name}.cbor`, import.meta.url))

describe('pending transaction observations', () => {

  it('keeps exact live parent/child identities with no producer outcome in either submission form', () => {

    const tx                  = decodeDijkstraBlockFrames(fixture('musashi-child')).txFrames[0]!
    const parts               = readCborArrayItems(tx.txCbor, 0).items
    const canonical           = extractDijkstraTransactionFacts(tx.txCbor)

    for (const submission of [Buffer.concat([Buffer.from([0x83]), ...parts.slice(0, 3)]),
      Buffer.concat([Buffer.from([0x84]), parts[0]!, parts[1]!, Buffer.from([0xf5]), parts[2]!])]) {

      const observed          = extractPendingTransactionFacts(submission, 8)

      expect(observed.parent.transactionId).toBe(canonical.parent.transactionId)
      expect(observed.children[0]!.transactionId).toBe(canonical.children[0]!.transactionId)
      expect(observed.children[0]!.bodyCbor).toBe(canonical.children[0]!.bodyCbor)
      expect(observed.children[0]!.facts.inputs).toEqual(canonical.children[0]!.facts.inputs)
      expect(JSON.stringify(observed)).not.toMatch(/isValid|producerValid|applied|validitySource/)
    }
  })

  it('reuses all canonical appearances including both effect branches, certificates, deposits, guards and V4 references', () => {

    const submission          = fixture('semantic-coverage')
    const parts               = readCborArrayItems(submission, 0).items
    const canonical           = extractDijkstraTransactionFacts(Buffer.concat([Buffer.from([0x84]), ...parts, Buffer.from([0xf5])]))
    const observed            = extractPendingTransactionFacts(submission, 8)

    for (const [actual, expected] of [[observed.parent, canonical.parent], [observed.children[0]!, canonical.children[0]!]] as const) {

      for (const field of ['credentials', 'addresses', 'assets', 'events'] as const) {

        expect(actual.facts[field]).toEqual(expected.facts[field].map(fact => ({ ...fact, effect: 'observed' })))
      }
    }

    expect(() => extractPendingTransactionFacts(submission, 8, { maxFacts: 20 })).toThrow('budget')
    expect(() => extractPendingTransactionFacts(Buffer.concat([submission, Buffer.from([0])]), 8)).toThrow()
  })

  it('does not interpret legacy validity flags as outcomes or admit future fields in old eras', () => {

    // Shelley-family output and certificate appearances remain provisional.
    const tx                  = Buffer.from('84a3008001800200a0f4f6', 'hex')
    const result              = extractPendingTransactionFacts(tx, 7)

    expect(result.children).toEqual([])
    expect(result.parent.facts.inputs).toEqual(extractTransactionFacts(tx, 7).inputs)
    expect(result.parent.facts).not.toHaveProperty('isValid')
    expect(() => extractPendingTransactionFacts(fixture('semantic-coverage'), 7)).toThrow()
    expect(() => extractPendingTransactionFacts(tx, 1)).toThrow()
  })
})
