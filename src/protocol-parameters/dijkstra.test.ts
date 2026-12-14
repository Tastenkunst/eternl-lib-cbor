import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import historicalVectors      from '../../test-fixtures/dijkstra/protocol-parameters.json'
import * as strings           from '../decode'
import * as buffers           from '../decode-buffer'
import * as bufferDijkstra    from '../decode-buffer/dijkstra'
import * as stringDijkstra    from '../decode/dijkstra'
import {
  encodeGovAction,
  encodeProtocolParamUpdate,
}                             from '../encode'
import {
  type EncodedProtocolParamUpdate,
  PROTOCOL_PARAM_UPDATE_MAP_KEY,
}                             from '../encode/types'
import {
  type BufferState,
  type CborValue,
  cn,
  createCborMap,
  createCborTag,
  decodeCbor,
  encodeCborBuffer,
  isCborNumber,
}                             from '../lib'

// w49 retains tag 55 and its coin encoding but changes its unit from per-policy
// to per-byte. Keep the earlier serializer bytes and provenance intact.
const vectors                 = { ...historicalVectors, entries: historicalVectors.entries.map(entry => ({ ...entry,
  name: entry.name === 'refInputsCostPerMultiAssetPolicy' ? 'refInputsCostPerMultiAssetByte' : entry.name,
})) }

const rawMap                  = 'b3' + vectors.entries.map(({ key, hex }) => '18' + key.toString(16) + hex).join('')
const parse                   = (hex: string) =>
  decodeCbor(hex, { trackPositions: true }) as EncodedProtocolParamUpdate & BufferState
const single                  = (key: number, hex: string) => parse('a118' + key.toString(16) + hex)
const normalize               = (value: unknown): unknown => {

  if (isCborNumber(value)) {

    return value.toFixed()
  }

  if (Array.isArray(value)) {

    return value.map(normalize)
  }

  return value
}
const expected                = Object.fromEntries(vectors.entries.map(({ name, expected }) => [name, expected]))
const map                     = (...entries: Array<[number, CborValue]>) => {

  const value                 = createCborMap<CborValue, CborValue>()

  value.push(...entries.map(([key, item]) => [cn(key), item] as [CborValue, CborValue]))

  return value
}

describe.each([
  { name: 'string', codec: strings, dijkstra: stringDijkstra },
  { name: 'buffer', codec: buffers, dijkstra: bufferDijkstra },
])('Dijkstra parameters in the $name model', ({ codec, dijkstra }) => {

  it('decodes every independent vector exactly and retains the original map bytes', () => {

    const encoded             = parse(rawMap)
    const decoded             = codec.decodeProtocolParamUpdate(encoded)

    expect(
      Object.fromEntries(
        Object.entries(decoded)
          .filter(([name]) => !['bytes', 'encoding', 'additionalInfo', 'isMap', 'keyOrder'].includes(name))
          .map(([name, value]) => [name, normalize(value)]),
      ),
    ).toEqual(expected)
    expect(decoded.bytes).toBe(encoded.bytes)
    expect(decoded.bytes!.toString('hex')).toBe(rawMap)
    expect(encodeCborBuffer(encodeProtocolParamUpdate(decoded)).toString('hex')).toBe(rawMap)

    for (const { key, name, expected } of vectors.entries) {

      const entry             = vectors.entries.find((item) => item.key === key)!
      const sparse            = codec.decodeProtocolParamUpdate(single(key, entry.hex))

      expect(normalize(sparse[name as keyof typeof sparse])).toEqual(expected)
      expect(Object.keys(sparse).filter((key) => !['bytes', 'encoding', 'additionalInfo', 'isMap', 'keyOrder'].includes(key))).toEqual([name])
    }
  })

  it('distinguishes absence, null and zero and serializes actual edits', () => {

    const empty               = codec.decodeProtocolParamUpdate(parse('a0'))
    const cleared             = codec.decodeProtocolParamUpdate(parse('a21826f61835f6'))

    expect(empty.maxPledgeLeverage).toBeUndefined()
    expect(empty.perasBootstrapRound).toBeUndefined()
    expect(cleared.maxPledgeLeverage).toBeNull()
    expect(cleared.perasBootstrapRound).toBeNull()
    expect(encodeCborBuffer(encodeProtocolParamUpdate(cleared)).toString('hex')).toBe('a21826f61835f6')

    cleared.maxPledgeLeverage = [cn(0), cn(1)]
    cleared.perasBootstrapRound = cn(0)

    expect(encodeCborBuffer(encodeProtocolParamUpdate(cleared)).toString('hex')).toBe(
      'a21826d81e820001183500',
    )

    delete cleared.maxPledgeLeverage
    cleared.perasBootstrapRound = cn(4294967295)

    expect(encodeCborBuffer(encodeProtocolParamUpdate(cleared)).toString('hex')).toBe('a118351affffffff')
  })

  it('decodes indefinite maps and pairs without normalizing the authored bytes', () => {

    const raw                 = 'bf1827d81e9f18021804ff18281800ff'
    const decoded             = codec.decodeProtocolParamUpdate(parse(raw))

    expect(normalize(decoded.minPoolMargin)).toEqual(['2', '4'])
    expect(normalize(decoded.leiosAnnouncementPeriodLength)).toBe('0')
    expect(decoded.bytes!.toString('hex')).toBe(raw)
  })

  it.each([40, 41, 42, 45, 46, 48, 49, 53])('retains uint32 boundary values for key %i', (key) => {

    const name                = vectors.entries.find((entry) => entry.key === key)!.name

    for (const [hex, expected] of [
      ['00', '0'],
      ['1affffffff', '4294967295'],
    ] as const) {

      const encoded           = single(key, hex)
      const decoded           = codec.decodeProtocolParamUpdate(encoded)
      const value             = decoded[name as keyof typeof decoded]

      expect(normalize(value)).toBe(expected)
      expect(value).toBe(encoded[0]![1])
      expect(encodeCborBuffer(encodeProtocolParamUpdate(decoded)).toString('hex')).toBe(
        encoded.bytes!.toString('hex'),
      )
    }
  })

  it.each([43, 51, 52])('retains uint16 boundary values for key %i', (key) => {

    const name                = vectors.entries.find((entry) => entry.key === key)!.name

    for (const [hex, expected] of [
      ['00', '0'],
      ['19ffff', '65535'],
    ] as const) {

      const encoded           = single(key, hex)
      const decoded           = codec.decodeProtocolParamUpdate(encoded)
      const value             = decoded[name as keyof typeof decoded]

      expect(normalize(value)).toBe(expected)
      expect(value).toBe(encoded[0]![1])
      expect(encodeCborBuffer(encodeProtocolParamUpdate(decoded)).toString('hex')).toBe(
        encoded.bytes!.toString('hex'),
      )
    }
  })

  it.each([38, 39, 44, 50, 54])('preserves exact rational values for key %i', (key) => {

    const name                = vectors.entries.find((entry) => entry.key === key)!.name
    const cases: Array<[string, string[]]> = [
      ['d81e820101', ['1', '1']],
      ['d81e820204', ['2', '4']],
    ]

    if (key !== 50) {

      cases.push(['d81e820001', ['0', '1']])
    }

    if (key === 38 || key === 50) {

      cases.push(['d81e820201', ['2', '1']])
    }

    for (const [hex, expected] of cases) {

      const encoded           = single(key, hex)
      const decoded           = codec.decodeProtocolParamUpdate(encoded)

      expect(normalize(decoded[name as keyof typeof decoded])).toEqual(expected)
      expect(encodeCborBuffer(encodeProtocolParamUpdate(decoded)).toString('hex')).toBe(
        encoded.bytes!.toString('hex'),
      )
    }
  })

  it('retains execution-unit arrays and exact boundary values without copying', () => {

    for (const [hex, expected] of [
      ['820000', ['0', '0']],
      ['821b7fffffffffffffff1b7fffffffffffffff', ['9223372036854775807', '9223372036854775807']],
    ] as const) {

      const encoded           = single(47, hex)
      const decoded           = codec.decodeProtocolParamUpdate(encoded)
      const reencoded         = encodeProtocolParamUpdate(decoded)

      expect(normalize(decoded.maxEndorserBlockExUnits)).toEqual(expected)
      expect(decoded.maxEndorserBlockExUnits).toBe(encoded[0]![1])
      expect(reencoded[0]![1]).toBe(decoded.maxEndorserBlockExUnits)
      expect(encodeCborBuffer(reencoded).toString('hex')).toBe(encoded.bytes!.toString('hex'))
    }
  })

  it('preserves historical fields while adding Dijkstra fields', () => {

    const decoded             = codec.decodeProtocolParamUpdate(parse('a5000101010ad81e820102182218401827d81e820001'))

    expect(decoded.minfeeA!.toFixed()).toBe('1')
    expect(decoded.minfeeB!.toFixed()).toBe('1')
    expect(normalize(decoded.expansionRate)).toEqual(['1', '2'])
    expect(decoded.maxRefScriptSizePerBlock!.toFixed()).toBe('64')
    expect(normalize(decoded.minPoolMargin)).toEqual(['0', '1'])
  })

  it('retains parameters in parent and child proposals in submissions and full blocks', () => {

    const parameters          = parse(rawMap)
    const proposal            = [
      cn(1),
      Buffer.from('e0' + '11'.repeat(28), 'hex'),
      [cn(0), null, parameters, null],
      ['https://example.com', Buffer.alloc(32, 2)],
    ]
    const childBody           = map([0, []], [1, []], [20, createCborTag([proposal], cn(258))])
    const body                = map(
      [0, []],
      [1, []],
      [2, cn(1)],
      [20, createCborTag([proposal], cn(258))],
      [23, createCborTag([[childBody, map(), null]], cn(258))],
    )
    const submission          = dijkstra.decodeDijkstraSubmissionCbor(encodeCborBuffer([body, map(), null]))
    const block               = decodeCbor(
      readFileSync(new URL('../../test-fixtures/dijkstra/musashi-empty.cbor', import.meta.url)),
    ) as CborValue[][]
    const inner               = block[1] as CborValue[][]
    const header              = inner[0]![0] as CborValue[]

    inner[1]                  = [[[body, map(), null, true]], null, null]
    header[6]                 = cn(encodeCborBuffer(inner[1]).length)

    const included            = dijkstra.decodeDijkstraBlockCbor(encodeCborBuffer(block)).transactions[0]!

    for (const transaction of [submission, included]) {

      for (const txBody of [transaction.body, transaction.body.subTransactions[0]!.body]) {

        const action          = txBody.proposalProcedures![0]!.govAction

        if (!('protocolParamUpdate' in action)) {

          throw new Error('Expected parameter-change action')
        }

        const update          = action.protocolParamUpdate

        expect(update.bytes!.toString('hex')).toBe(rawMap)
        expect(update.bytes!.buffer).toBe(transaction.txCbor.buffer)
        expect(normalize(update.maxEndorserBlockExUnits)).toEqual(expected.maxEndorserBlockExUnits)
        expect(update.refInputsCostPerDatumByte!.toFixed()).toBe('9007199254740993')
        expect(encodeCborBuffer(encodeGovAction(action)).toString('hex')).toBe('8400f6' + rawMap + 'f6')
      }
    }
  })
})

describe('Dijkstra parameter encoding', () => {

  it('exports the specified keys', () => {

    expect(
      Object.values(PROTOCOL_PARAM_UPDATE_MAP_KEY)
        .filter((key) => key.gte(38))
        .map((key) => key.toNumber()),
    ).toEqual(Array.from({ length: 19 }, (_, i) => i + 38))
  })
})
