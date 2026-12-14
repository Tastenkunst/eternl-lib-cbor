import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import expected               from '../../test-fixtures/dijkstra/musashi-child.json'
import coverage               from '../../test-fixtures/dijkstra/semantic-coverage.json'
import {
  decodeDijkstraBlockFrames,
}                             from '../decode-buffer/dijkstra'
import {
  readCborArrayItems,
  readCborMapUIntToItem,
}                             from '../lib/reader'
import {
  extractDijkstraTransactionFacts,
  extractOutputFacts,
  extractTransactionFacts,
  TRANSACTION_FACTS_VERSION,
}                             from './index'

const fixture                = (name: string) => readFileSync(new URL(`../../test-fixtures/dijkstra/${name}.cbor`, import.meta.url))
const submission             = fixture('semantic-coverage')
const parts                  = readCborArrayItems(submission, 0).items
const blockTuple             = (valid = true) => Buffer.concat([Buffer.from([0x84]), ...parts, Buffer.from([valid ? 0xf5 : 0xf4])])
const bodyFields             = readCborMapUIntToItem(parts[0]!, 0).map

describe('Dijkstra inclusion facts', () => {

  it('preserves independent live body identities and separates child attribution from parent fields', () => {

    const frame               = decodeDijkstraBlockFrames(fixture('musashi-child')).txFrames[0]!
    const original            = Buffer.from(frame.txCbor)
    const result              = extractDijkstraTransactionFacts(frame.txCbor)

    expect(result).toMatchObject({ version: 2, era: 8, producerValid: true })
    expect(result.parent).toMatchObject({ transactionId: expected.parent.bodyId, bodyCbor: expected.parent.bodyHex,
      childIndex: null, envelope: 'dijkstra-parent', envelopePath: '', validitySource: 'producer' })
    expect(result.children).toHaveLength(1)
    expect(result.children[0]).toMatchObject({ transactionId: expected.child.bodyId, bodyCbor: expected.child.bodyHex,
      childIndex: 0, envelope: 'dijkstra-child', envelopePath: '/body/subTransactions/0', validitySource: 'parent-producer' })
    expect(result.children[0]!.facts.inputs.map(input => [input.role, input.transactionId, String(input.outputIndex)]))
      .toEqual(expected.child.inputs.map(input => ['normal', input.transactionId, input.index]))
    expect(result.parent.facts.inputs.map(input => [input.role, input.transactionId, String(input.outputIndex)]))
      .toEqual([...expected.parent.inputs.map(input => ['normal', input.transactionId, input.index]),
        ...expected.referenceInputs.map(input => ['reference', input.transactionId, input.index])])
    expect(result.children[0]!.facts.credentials.find(fact => fact.role === 'payment')?.path).toBe('/body/outputs/0/address/payment')
    expect(frame.txCbor).toEqual(original)
    expect(() => JSON.stringify(result)).not.toThrow()
  })

  it('covers independent semantic fields, exact event bytes, guards, V4 scripts and account assertions', () => {

    const result              = extractDijkstraTransactionFacts(blockTuple())

    expect(result.parent.transactionId).toBe(coverage.parentBodyId)
    expect(result.children[0]!.transactionId).toBe(coverage.childBodyId)
    for (const body of [result.parent, ...result.children]) expect(body).not.toHaveProperty('variantId')
    for (const { facts } of [result.parent, ...result.children]) {

      expect(facts.version).toBe(2)
      expect(facts.credentials.filter(fact => fact.reason === 'guard').map(fact => fact.kind)).toEqual(['key', 'script'])
      expect(facts.credentials.filter(fact => fact.reason === 'required-top-level-guard').map(fact => fact.kind)).toEqual(['key', 'script'])
      expect(facts.credentials.filter(fact => fact.reason === 'direct-deposit').map(fact => [fact.hash, fact.kind, fact.role, fact.effect]))
        .toEqual([['33'.repeat(28), 'key', 'stake', 'applied'], ['44'.repeat(28), 'script', 'stake', 'applied']])
      expect(facts.credentials.filter(fact => fact.reason === 'account-balance-assertion').every(fact => fact.effect === 'observed')).toBe(true)
      expect(facts.events.filter(event => event.type.startsWith('certificate:')).map(event => Number(event.type.split(':')[1])))
        .toEqual(coverage.certificateTags)
      expect(facts.events.filter(event => event.type.startsWith('proposal:'))).toHaveLength(7)
      expect(facts.credentials.some(fact => fact.reason === 'plutus-v4-script' && fact.path.includes('/scriptRef'))).toBe(true)
      expect(facts.credentials.filter(fact => fact.reason === 'plutus-v4-script').map(fact => [fact.path, fact.hash]))
        .toEqual([
          ['/body/outputs/3/scriptRef', 'a7d3256ee1ac10cfc3460a4dd0abec39738e937cab19b14813ff6cc1'],
          ['/body/outputs/8/scriptRef', '10d1dde84280626aef38c974c0a2d8c98cdde96c5f23f9c4b4ca3999'],
          ['/witnessSet/plutusV4Script/0', 'a7d3256ee1ac10cfc3460a4dd0abec39738e937cab19b14813ff6cc1'],
          ['/auxiliaryData/plutusV4Scripts/0', 'a7d3256ee1ac10cfc3460a4dd0abec39738e937cab19b14813ff6cc1'],
        ])
      expect(facts.credentials.find(fact => fact.reason === 'native-script' && fact.path === '/witnessSet/nativeScript/6')?.hash)
        .toBe('d8df122b56b767747810baea3f7748865a9cf79e53789123d151f17b')
      expect(facts.credentials.some(fact => fact.reason === 'native-script-guard' && fact.hash === '22'.repeat(28) && fact.effect === 'observed')).toBe(true)
      expect(facts.metadataLabels).toContain('18446744073709551615')
      expect(facts.assets.some(fact => fact.quantity === '9007199254740993')).toBe(true)
      expect(facts.credentials.every(fact => fact.hash.length === 56)).toBe(true)
    }
    expect(result.parent.facts.events.find(event => event.type === 'direct-deposits')?.cbor).toBe(bodyFields.get(25)!.toString('hex'))
    expect(result.parent.facts.events.find(event => event.type === 'account-balance-assertion')?.cbor).toBe(bodyFields.get(26)!.toString('hex'))
    expect(result.parent.facts.events.find(event => event.type === 'starting-account-balance-assertion'))
      .toMatchObject({ cbor: bodyFields.get(27)!.toString('hex'), effect: 'observed' })
    expect(result.children[0]!.facts.events.some(event => event.type === 'starting-account-balance-assertion')).toBe(false)
  })

  it('inherits producer failure for children without changing their body IDs or exact body bytes', () => {

    const valid               = extractDijkstraTransactionFacts(blockTuple())
    const invalid             = extractDijkstraTransactionFacts(blockTuple(false))

    expect(invalid.producerValid).toBe(false)
    expect(invalid.parent.transactionId).toBe(valid.parent.transactionId)
    expect(invalid.parent.bodyCbor).toBe(valid.parent.bodyCbor)
    expect(invalid.children[0]!.transactionId).toBe(valid.children[0]!.transactionId)
    expect(invalid.children[0]!.bodyCbor).toBe(valid.children[0]!.bodyCbor)
    expect(invalid.children[0]!.facts).not.toEqual(valid.children[0]!.facts)
    for (const { facts } of [invalid.parent, ...invalid.children]) {

      expect(facts.isValid).toBe(false)
      expect(facts.credentials.filter(fact => fact.reason === 'direct-deposit').every(fact => fact.effect === 'unapplied')).toBe(true)
      expect(facts.credentials.filter(fact => fact.reason === 'output').every(fact => fact.effect === 'unapplied')).toBe(true)
      expect(facts.credentials.filter(fact => fact.reason === 'native-script-guard').every(fact => fact.effect === 'observed')).toBe(true)
    }
    expect(invalid.parent.facts.credentials.find(fact => fact.path === '/body/collateralReturn/address/payment')?.effect).toBe('applied')
    expect(invalid.children[0]!.facts.events.find(event => event.type === 'account-balance-assertion')?.effect).toBe('observed')
  })

  it('supports V4 creating-output evidence without widening the historical transaction format', () => {

    const outputs             = readCborArrayItems(bodyFields.get(1)!, 0).items
    const location            = { path: '/resolved/normal/0', reason: 'normal-input', effect: 'applied' as const }
    const facts               = extractOutputFacts(outputs[3]!, 8, location)

    expect(facts.credentials.find(fact => fact.reason === 'plutus-v4-script')?.path).toBe('/resolved/normal/0/scriptRef')
    expect(() => extractOutputFacts(outputs[3]!, 7, location)).toThrow('Unsupported Plutus')
    expect(TRANSACTION_FACTS_VERSION).toBe(1)
    expect(() => extractTransactionFacts(blockTuple(), 8)).toThrow('Unsupported')
  })

  it('rejects submissions, standalone children and unsupported witness fields instead of inventing producer outcomes', () => {

    expect(() => extractDijkstraTransactionFacts(submission)).toThrow()
    const legacySubmission    = Buffer.concat([Buffer.from([0x84]), parts[0]!, parts[1]!, Buffer.from([0xf5]), parts[2]!])

    expect(() => extractDijkstraTransactionFacts(legacySubmission)).toThrow()
    expect(() => extractDijkstraTransactionFacts(Buffer.from('83a200800180a0f6', 'hex'))).toThrow()
    expect(() => extractDijkstraTransactionFacts(Buffer.from('84a3008001800200a10980f6f5', 'hex'))).toThrow('Unknown TransactionWitnessSet field key: 9')
  })

  it('shares one traversal budget across the parent and all children and never returns a partial bundle', () => {

    const minimal             = Buffer.from('84a4008001800200178183a200800180a0f6a0f6f5', 'hex')

    expect(extractDijkstraTransactionFacts(minimal, { maxFacts: 2 }).children).toHaveLength(1)
    expect(() => extractDijkstraTransactionFacts(minimal, { maxFacts: 1 })).toThrow('budget exceeded')
    expect(() => extractDijkstraTransactionFacts(minimal, { maxFacts: 0 })).toThrow('Invalid transaction facts budget')
  })

  it('keeps opaque guard data separate from typed guards and rejects unsafe input indices', () => {

    const tuple               = Buffer.from(`84a40080018002001818a18201581c${'22'.repeat(28)}581c${'77'.repeat(28)}a0f6f5`, 'hex')
    const facts               = extractDijkstraTransactionFacts(tuple).parent.facts

    expect(facts.credentials).toEqual([
      { hash: '22'.repeat(28), kind: 'script', role: 'unspecified', path: '/body/requiredTopLevelGuards/0/credential',
        reason: 'required-top-level-guard', effect: 'applied' },
      { hash: '77'.repeat(28), kind: 'unknown', role: 'unspecified', path: '/body/requiredTopLevelGuards/0/data',
        reason: 'guard-data-bytes', effect: 'observed' },
    ])
    const unsafe              = Buffer.from(`84a30081825820${'11'.repeat(32)}1b002000000000000101800200a0f6f5`, 'hex')

    expect(() => extractDijkstraTransactionFacts(unsafe)).toThrow('Invalid input fact output index')
  })
})
