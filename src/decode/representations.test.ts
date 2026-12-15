import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import cliVectors             from '../../test-fixtures/dijkstra/chunked-cli.json'
import hashes                 from '../../test-fixtures/dijkstra/chunked-semantic.json'
import * as buffers           from '../decode-buffer'
import * as bufferFrames      from '../decode-buffer/dijkstra'
import { dijkstraBytes }      from '../decode-buffer/dijkstra-wire'
import * as bufferScripts     from '../decode-buffer/script'
import {
  encodeSubTransactionBody,
}                             from '../encode'
import {
  encodeDijkstraSubmissionCbor,
}                             from '../encode/dijkstra'
import {
  cn,
  decodeCbor,
  encodeCborBuffer,
  encodeTransactionHash,
  isCborByteString,
  isCborNumber,
}                             from '../lib'
import { readCborArrayItems } from '../lib/reader'
import {
  validateDijkstraSubmissionCbor,
}                             from '../validate/dijkstra'
import * as frames            from './dijkstra'
import * as strings           from './index'
import * as stringScripts     from './script'

const fixture                 = (name: string) =>
  readFileSync(new URL(`../../test-fixtures/dijkstra/${name}.cbor`, import.meta.url))
const source                  = fixture('semantic-coverage')
const chunked                 = fixture('chunked-semantic')
// Ignore encoding caches only; compare every semantic field to the independent specimen.
const semantic                = (value: unknown): unknown => {

  if (Buffer.isBuffer(value)) return value.toString('hex')

  if (value instanceof String) return value.toString()

  if (isCborNumber(value)) return value.toFixed()

  if (Array.isArray(value)) return value.map(semantic)

  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value)
        .filter(
          ([key, item]) =>
            item !== undefined &&
            !['encoding', 'isMap', 'keyOrder', 'additionalInfo', 'tupleEncoding', 'govActionIdEncoding', 'urlAdditionalInfo', 'hashAdditionalInfo', 'hashByteChunks', 'byteAdditionalInfo', 'networkIdAdditionalInfo', 'tagAdditionalInfo', 'chunkEncoding', 'chunkSizes', 'chunkAdditionalInfo', 'keyEncoding', 'valueEncoding'].includes(key) &&
            (key !== 'bytes' || ('type' in value && value.type === 'bytes')),
        )
        .map(([key, item]) => [key, semantic(item)]),
    )
  return value
}

describe('Dijkstra chunked byte and text representations', () => {

  it('is structurally valid independently of semantic decoding', () => {

    expect(validateDijkstraSubmissionCbor(chunked)).toEqual([])
  })

  for (const [name, codec, framed] of [
    ['string', strings, frames],
    ['buffer', buffers, bufferFrames],
  ] as const) {

    for (const vector of cliVectors) {

      it(`${name}: agrees with the Haskell CLI on chunked ${vector.name}`, () => {

        const original        = readFileSync(
          new URL(
            `../../test-fixtures/dijkstra/targeted/${vector.name}/submission.cbor`,
            import.meta.url,
          ),
        )
        expect(semantic(codec.decodeTransactionCbor(vector.cborHex))).toEqual(
          semantic(codec.decodeTransactionCbor(original)),
        )
        expect(framed.decodeDijkstraSubmissionCbor(vector.cborHex).txHash.toString('hex')).toBe(
          vector.cliBodyId,
        )
        expect(vector.cliBodyId).toBe(vector.parentBodyId)
      })
    }

    it(`${name}: interprets every chunked field like its definite counterpart`, () => {

      const expected          = semantic(codec.decodeTransactionCbor(source))
      for (const trackPositions of [false, true]) {

        const tx              = codec.decodeTransactionCbor(chunked, { trackPositions })!
        expect(semantic(tx)).toEqual(expected)
        expect(semantic(codec.decodeTransactionCbor(encodeDijkstraSubmissionCbor(tx)))).toEqual(expected)
      }
    })

    it(`${name}: retains original parent/child bytes and independent hashes`, () => {

      const tx                = framed.decodeDijkstraSubmissionCbor(chunked)
      expect(tx.body.bytes.buffer).toBe(chunked.buffer)
      expect(tx.txHash.toString('hex')).toBe(hashes.parentBodyId)
      expect(tx.subTransactions[0]!.txHash.toString('hex')).toBe(hashes.childBodyId)
      expect(encodeTransactionHash(tx.body)).toBe(hashes.parentBodyId)
      expect(encodeTransactionHash(tx.body.subTransactions![0]!.body)).toBe(hashes.childBodyId)
      expect(tx.txBodyCbor).toEqual(readCborArrayItems(chunked, 0).items[0])

      const child             = tx.body.subTransactions![0]!
      expect(encodeCborBuffer(encodeSubTransactionBody(child.body))).toEqual(
        tx.subTransactions[0]!.txBodyCbor,
      )
      child.body.ttl          = cn(77)
      expect(encodeCborBuffer(encodeSubTransactionBody(child.body))).not.toEqual(
        tx.subTransactions[0]!.txBodyCbor,
      )
    })

    it(`${name}: decodes chunked Plutus payloads inside reference scripts`, () => {

      const script            = codec.decodeScriptRef(decodeCbor('d8184c82035f4244014200004161ff') as never)!
      const decoded           = (name === 'string' ? stringScripts : bufferScripts).decodeScript(script as never)!
      expect(semantic(decoded.script)).toBe('4401000061')
      const definite          = codec.decodeScriptRef(decodeCbor('d818488203454401000061') as never)!
      const control           = (name === 'string' ? stringScripts : bufferScripts).decodeScript(definite as never)!
      expect(semantic(decoded)).toEqual(semantic(control))
    })

    it(`${name}: decodes chunked block headers and certificate containers`, () => {

      const block             = framed.decodeDijkstraBlockCbor(fixture('chunked-semantic-block'))
      expect(block.headerHash.toString('hex')).toBe(hashes.headerHash)
      expect(semantic(block.header.blockBodyHash)).toBe(hashes.blockBodyHash)
      expect(block.header.blockBodySize).toBe(hashes.blockBodySize)
      expect(semantic(block.header.issuerVKey)).toBe('b0'.repeat(32))
      expect(semantic(block.header.bodySignature)).toBe('b7'.repeat(448))
      expect(semantic(block.leiosCertificate!.signers)).toBe('01ff')
      expect(semantic(block.perasCertificate)).toBe('00ff')
      expect(block.transactions[0]!.txHash.toString('hex')).toBe(hashes.parentBodyId)
    })

    it(`${name}: joins independently valid UTF-8 chunks and empty anchor text`, () => {

      for (const [text, raw] of [
        ['é🙂', '7f62c3a964f09f9982ff'],
        ['', '7fff'],
      ]) {

        const anchor          = codec.decodeAnchor(decodeCbor('82' + raw + '5820' + '11'.repeat(32)) as never)!
        expect(anchor.url).toBe(text)
      }
    })
  }

  it('keeps definite buffers and single chunks as views', () => {

    const definite            = decodeCbor('581c' + '11'.repeat(28)) as Buffer
    const single              = decodeCbor('5f581c' + '11'.repeat(28) + 'ff')

    if (!isCborByteString(single) || !single.chunks[0]) { throw new Error('Expected a chunked byte string') }

    const chunk               = single.chunks[0]
    const preserved           = buffers.decodeHashNoNull(single)

    expect(buffers.decodeHashNoNull(definite)).toBe(definite)
    // A separate view carries outer chunk metadata without mutating the raw
    // tree's definite child. Its payload remains zero-copy.
    expect(preserved.buffer).toBe(chunk.buffer)
    expect(preserved.byteOffset).toBe(chunk.byteOffset)
    expect(preserved.length).toBe(chunk.length)
    expect(chunk.byteChunks).toBeUndefined()
    expect(buffers.decodeHashNoNull(decodeCbor('5fff') as never).equals(Buffer.alloc(0))).toBe(true)
    expect(strings.decodeHashNoNull(decodeCbor('5fff') as never).toString()).toBe('')
  })

  it('keeps raw byte framing strict while accepting legal chunks', () => {

    expect(dijkstraBytes(Buffer.from('5f4101420203ff', 'hex'), 3)).toEqual(Buffer.from('010203', 'hex'))
    expect(dijkstraBytes(Buffer.from('5fff', 'hex'), 0)).toEqual(Buffer.alloc(0))
    for (const raw of ['5f5fffff', '5f6161ff', '5f4201ff', '5fff00']) {

      expect(() => dijkstraBytes(Buffer.from(raw, 'hex'))).toThrow()
    }
    expect(() => dijkstraBytes(Buffer.from('5f4101ff', 'hex'), 2)).toThrow()
  })
})
