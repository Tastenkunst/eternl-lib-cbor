import { createHash }         from 'node:crypto'

import { readFileSync }       from 'node:fs'

import { expect, it }         from 'vitest'

import manifest               from '../../test-fixtures/preprod/deep-native-script.json'
import * as buffers           from '../decode-buffer'
import { ERA }                from '../encode/types'
import {
  extractTransactionFacts,
}                             from '../facts'
import {
  encodeScriptHashBuffer,
  encodeTransactionHash,
}                             from '../lib'
import { readCborArrayItems } from '../lib/reader'
import {
  getMinimumTransactionEra,
}                             from '../validate/era'
import * as strings           from './index'

const raw                     = readFileSync(new URL('../../test-fixtures/preprod/deep-native-script.cbor', import.meta.url))

for (const [name, codec] of [['buffer', buffers], ['string', strings]] as const) {

  it(`${name}: decodes the deeply nested preprod witness without dropping scripts or changing bytes`, () => {

    expect(createHash('sha256').update(raw).digest('hex')).toBe(manifest.sha256)

    for (const trackPositions of [true, false]) {

      const tx                = codec.decodeTransactionCbor(raw, { trackPositions })!
      const root              = tx.witnessSet.nativeScript![0]!
      let script              = root
      let depth               = 0

      while ('scripts' in script) {

        expect(script.type.toNumber()).toBe(1)
        expect(script.scripts).toHaveLength(1)
        script                = script.scripts[0]!
        depth++
      }

      expect(depth).toBe(manifest.allOfDepth)
      expect(script.type.toNumber()).toBe(0)
      if (!('keyHash' in script)) throw new Error('Expected pubkey leaf')

      expect(Buffer.isBuffer(script.keyHash) ? script.keyHash.toString('hex') : script.keyHash.toString()).toBe(manifest.keyHash)
      expect(tx.isValid).toBe(true)

      if (trackPositions) {

        expect(tx.body.bytes!.equals(readCborArrayItems(raw, 0).items[0]!)).toBe(true)
        expect(tx.body.bytes!.buffer).toBe(raw.buffer)
        expect(encodeTransactionHash(tx.body)).toBe(manifest.transactionHash)
        expect(encodeScriptHashBuffer(root, 0).toString('hex')).toBe(manifest.scriptHash)
      }
    }
  })
}

it('extracts the native script and its deepest signer for credential history', () => {

  const facts                 = extractTransactionFacts(raw, manifest.block.era)

  expect(facts.isValid).toBe(true)
  expect(facts.credentials.filter(fact => fact.reason === 'native-script')).toMatchObject([
    { hash: manifest.scriptHash, kind: 'script', effect: 'observed' },
  ])
  expect(facts.credentials.filter(fact => fact.reason === 'native-script-signer')).toMatchObject([
    { hash: manifest.keyHash, kind: 'key', effect: 'observed' },
  ])
})

it('detects the transaction era through deeply nested native scripts, including a deepest Dijkstra guard', () => {

  for (const codec of [buffers, strings]) {

    const tx                  = codec.decodeTransactionCbor(raw)!
    const before              = getMinimumTransactionEra(tx)
    let script                = tx.witnessSet.nativeScript![0]!

    while ('scripts' in script && script.scripts[0] && 'scripts' in script.scripts[0]) {

      script                  = script.scripts[0]
    }

    expect(before).not.toBe(ERA.DIJKSTRA)
    if (!('scripts' in script)) throw new Error('Expected parent of pubkey leaf')

    script.scripts[0]          = buffers.createScriptRequireGuard(buffers.createCredential(0 as never, Buffer.alloc(28))) as never
    expect(getMinimumTransactionEra(tx)).toBe(ERA.DIJKSTRA)
  }
})
