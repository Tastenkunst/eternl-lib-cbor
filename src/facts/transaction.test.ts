import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  type CborValue,
  cn,
  createCborArray,
  createCborMap,
  createCborTag,
  encodeCborBuffer,
}                             from '../lib'
import {
  extractOutputFacts,
  extractTransactionFacts,
}                             from './index'

const hash                    = (value: number, length = 28) => Buffer.alloc(length, value)
const key                     = hash(0x11)
const script                  = hash(0x33)
const reward                  = Buffer.concat([Buffer.from([0xe0]), key])
const address                 = Buffer.concat([Buffer.from([0x20]), key, script])
const array                   = (...values: CborValue[]) => Object.assign(createCborArray<CborValue>(), values)
const map                     = (...entries: [CborValue, CborValue][]) => Object.assign(createCborMap<CborValue, CborValue>(), entries)
const tag                     = (number: number, value: CborValue) => createCborTag(value, cn(number))
const credential              = (kind = 0, value = key) => array(cn(kind), value)
const anchor                  = array('https://example.test/anchor', hash(7, 32))
const output                  = array(address, cn('9007199254740993'))
const native                  = array(cn(0), key)
const transaction             = (fields: [number, CborValue][] = [], witnesses = map(), auxiliary: CborValue = null, valid = true) => {

  const body                  = map([cn(0), array()], [cn(1), array(output)], [cn(2), cn(10)], ...fields.map(([k, v]): [CborValue, CborValue] => [cn(k), v]))
  return encodeCborBuffer(array(body, witnesses, valid, auxiliary))
}

describe('neutral transaction facts', () => {

  it('preserves exact assets, input roles, validity branches and resolved-output provenance', () => {

    const assets              = map([script, map([Buffer.from('asset'), cn('9007199254740993')], [Buffer.alloc(0), cn(0)])])
    const returnOutput        = array(address, array(cn(3), assets))
    const input               = array(hash(1, 32), cn(2))
    const bytes               = transaction([[13, array(input)], [16, returnOutput], [18, array(input)], [9, assets]], map(), null, false)
    const original            = Buffer.from(bytes)
    const facts               = extractTransactionFacts(bytes, 7)
    expect(bytes.equals(original)).toBe(true)
    expect(facts.isValid).toBe(false)
    expect(facts.inputs.map(input => input.role)).toEqual(['collateral', 'reference'])
    expect(facts.credentials.find(fact => fact.path === '/body/outputs/0/address/payment')).toMatchObject({ kind: 'key', role: 'payment', effect: 'unapplied' })
    expect(facts.credentials.find(fact => fact.path === '/body/collateralReturn/address/stake')).toMatchObject({ kind: 'script', role: 'stake', effect: 'applied' })
    expect(facts.assets.map(asset => asset.quantity)).toEqual(['9007199254740993', '0', '9007199254740993', '0'])
    expect(() => JSON.stringify(facts)).not.toThrow()
    const resolved            = extractOutputFacts(encodeCborBuffer(returnOutput), 6, { path: '/resolved/reference/2', reason: 'reference-input', effect: 'observed' })
    expect(resolved.credentials.find(fact => fact.role === 'payment')).toMatchObject({ path: '/resolved/reference/2/address/payment', reason: 'reference-input', effect: 'observed' })
  })

  it('hashes actual key witnesses and original native-script bytes without attributing ownership', () => {

    const witnesses           = map([cn(0), array(array(hash(0x22, 32), hash(0, 64)))], [cn(1), array(native)])
    const facts               = extractTransactionFacts(transaction([[14, array(key)]], witnesses), 7)
    expect(facts.credentials.find(fact => fact.reason === 'key-witness')).toMatchObject({ hash: '313318dd5b51b0376278ee8f2ad38cdf9466d483e60c312428964faf', role: 'unspecified', effect: 'observed' })
    expect(facts.credentials.find(fact => fact.reason === 'native-script')).toMatchObject({ hash: '5334c8c55ec6518f2e262da617d3170bf0722f43813d64dbaf0ff0b9', kind: 'script' })
    expect(facts.credentials.find(fact => fact.reason === 'native-script-signer')).toMatchObject({ hash: key.toString('hex'), kind: 'key', role: 'unspecified' })
    expect(facts.credentials.find(fact => fact.reason === 'required-signer')).toMatchObject({ hash: key.toString('hex'), effect: 'applied' })
    const nested              = array(cn(3), cn(1), array(array(cn(1), array(native)), array(cn(2), array(native)), array(cn(4), cn(1)), array(cn(5), cn(2))))
    expect(extractTransactionFacts(transaction([], map([cn(1), array(nested)])), 7).credentials.filter(fact => fact.reason === 'native-script-signer')).toHaveLength(2)
  })

  it('finds datum/redeemer map keys and values, but excludes bignums and byte substrings', () => {

    const data                = map([key, array(script, tag(2, hash(0x55)), Buffer.concat([Buffer.from([1]), key]))])
    const inline              = map([cn(0), address], [cn(1), cn(1)], [cn(2), array(cn(1), tag(24, encodeCborBuffer(data)))],
      [cn(3), tag(24, encodeCborBuffer(array(cn(0), native)))])
    const witnesses           = map([cn(4), array(data)], [cn(5), map([array(cn(0), cn(0)), array(data, array(cn(1), cn(2)))])],
      [cn(3), array(Buffer.concat([key, hash(4)]))])
    const encoded             = transaction([], witnesses)
    const facts               = extractTransactionFacts(encoded, 7)
    const references          = facts.credentials.filter(fact => fact.kind === 'unknown')
    expect(references).toHaveLength(4)
    expect(new Set(references.map(fact => fact.hash))).toEqual(new Set([key.toString('hex'), script.toString('hex')]))
    expect(references.every(fact => fact.effect === 'observed' && fact.role === 'unspecified')).toBe(true)
    expect(references.some(fact => fact.path.endsWith('/map/0/key'))).toBe(true)
    const inlineFacts         = extractOutputFacts(encodeCborBuffer(inline), 6, { path: '/output', reason: 'output', effect: 'applied' })
    expect(inlineFacts.credentials.filter(fact => fact.reason === 'inline-datum-bytes')).toHaveLength(2)
    expect(inlineFacts.credentials.some(fact => fact.reason === 'native-script-signer')).toBe(true)
  })

  it('preserves non-canonical native bytes and hashes chunked Plutus reference bytes as one script', () => {

    const reference           = (cbor: Buffer) => encodeCborBuffer(map([cn(0), address], [cn(1), cn(1)], [cn(3), tag(24, cbor)]))
    const location            = { path: '/output', reason: 'output', effect: 'applied' as const }
    const indefinite          = Buffer.from(`82009f00581c${key.toString('hex')}ff`, 'hex')
    expect(extractOutputFacts(reference(indefinite), 6, location).credentials.find(fact => fact.reason === 'native-script')?.hash)
      .toBe('f188502cd4c4d89962632ec8b9da1ae77805fd31f33f699829825110')
    const chunked             = extractOutputFacts(reference(Buffer.from('82015f4101420203ff', 'hex')), 6, location)
    const definite            = extractOutputFacts(reference(Buffer.from('820143010203', 'hex')), 6, location)
    expect(chunked).toEqual(definite)
  })

  it('records every Shelley–Conway certificate family and typed credential roles', () => {

    const stake               = credential()
    const drep                = credential(1, script)
    const certificates        = array(
      array(cn(0), stake), array(cn(1), stake), array(cn(2), stake, key),
      array(cn(3), key, hash(2, 32), cn(1), cn(2), tag(30, array(cn(1), cn(2))), reward, array(key), array(), null),
      array(cn(4), key, cn(2)), array(cn(5), key, script, hash(2, 32)), array(cn(6), array(cn(0), map([stake, cn(2)]))),
      array(cn(7), stake, cn(2)), array(cn(8), stake, cn(2)), array(cn(9), stake, drep), array(cn(10), stake, key, drep),
      array(cn(11), stake, key, cn(2)), array(cn(12), stake, drep, cn(2)), array(cn(13), stake, key, drep, cn(2)),
      array(cn(14), stake, drep), array(cn(15), stake, null), array(cn(16), drep, cn(2), null), array(cn(17), drep, cn(2)), array(cn(18), drep, null),
    )
    const facts               = extractTransactionFacts(transaction([[4, certificates], [5, map([reward, cn('9007199254740993')])]]), 7)
    expect(facts.events.map(event => event.type)).toEqual([...Array.from({ length: 19 }, (_, index) => `certificate:${index}`), 'withdrawals'])
    certificates.forEach((certificate, index) => expect(facts.events[index]!.cbor).toBe(encodeCborBuffer(certificate).toString('hex')))
    expect(new Set(facts.credentials.map(fact => fact.role))).toEqual(new Set(['payment', 'stake', 'pool', 'genesis', 'drep', 'committee-cold', 'committee-hot']))
    expect(facts.credentials.find(fact => fact.reason === 'mir-recipient')).toMatchObject({ role: 'stake', hash: key.toString('hex') })
    expect(facts.credentials.find(fact => fact.reason === 'withdrawal')).toMatchObject({ role: 'stake', effect: 'applied' })
  })

  it('records all governance action/voter families without treating proposals as payouts', () => {

    const actions             = [array(cn(0), null, map(), script), array(cn(1), null, array(cn(10), cn(0))),
      array(cn(2), map([reward, cn(3)]), script), array(cn(3), null),
      array(cn(4), null, array(credential()), map([credential(1, script), cn(4)]), tag(30, array(cn(1), cn(2)))),
      array(cn(5), null, array(anchor, script)), array(cn(6))]
    const votes               = map(...Array.from({ length: 5 }, (_, type): [CborValue, CborValue] =>
      [array(cn(type), key), map([array(hash(1, 32), cn(0)), array(cn(1), null)])]))
    const proposals           = array(...actions.map(action => array(cn(100), reward, action, anchor)))
    const facts               = extractTransactionFacts(transaction([[19, votes], [20, proposals]]), 7)
    expect(facts.events.map(event => event.type)).toEqual(['votes', ...actions.map((_, index) => `proposal:${index}`)])
    expect(facts.credentials.filter(fact => fact.reason === 'vote').map(fact => [fact.kind, fact.role])).toEqual([
      ['key', 'committee-hot'], ['script', 'committee-hot'], ['key', 'drep'], ['script', 'drep'], ['key', 'pool'],
    ])
    expect(facts.credentials.filter(fact => fact.reason === 'proposal-deposit-return')).toHaveLength(7)
    expect(facts.credentials.find(fact => fact.reason === 'proposed-treasury-recipient')).toMatchObject({ role: 'stake' })
    expect(facts.credentials.find(fact => fact.reason === 'proposed-committee-addition')).toMatchObject({ kind: 'script', role: 'committee-cold' })
    expect(facts.credentials.find(fact => fact.reason === 'constitution-script')).toMatchObject({ kind: 'script' })
  })

  it('keeps metadata labels and text paths, and preserves byte references as unclassified evidence', () => {

    const metadata            = map([cn(674), map(['msg', array('first line', 'second line')])], [cn('18446744073709551615'), key])
    const facts               = extractTransactionFacts(transaction([], map(), metadata), 7)
    expect(facts.metadataLabels).toEqual(['674', '18446744073709551615'])
    expect(new Set(facts.metadataText.map(fact => fact.text))).toEqual(new Set(['msg', 'first line', 'second line']))
    expect(facts.credentials.find(fact => fact.reason === 'metadata-bytes')).toMatchObject({ kind: 'unknown', role: 'unspecified', effect: 'observed' })
  })

  it('fails explicitly rather than returning a truncated or future-era history', () => {

    expect(() => extractTransactionFacts(transaction(), 8)).toThrow('Unsupported')
    expect(() => extractTransactionFacts(transaction(), 7, { maxFacts: 1 })).toThrow('budget exceeded')
    expect(() => extractTransactionFacts(transaction(), 7, { maxFacts: 0 })).toThrow('budget')
    expect(() => extractTransactionFacts(transaction([[25, map([reward, cn(1)])]]), 7)).toThrow('future')
  })
})
