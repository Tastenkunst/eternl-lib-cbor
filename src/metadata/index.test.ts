import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  AUXILIARY_DATA_FORMAT,
  METADATUM_TYPE,
}                             from '../encode/types'
import {
  checkAndTrimTxMessageLineList,
  checkTxMetadataFromStringArray,
  createSimpleMetadataJson,
  getCIP149Metadata,
  getMetadataFromJSON,
  getMilkomedaMetadata,
  getTxMetadataFromAuxData,
  getTxMetadataFromJson,
  getTxMetadataFromStringArray,
  MetadataJsonSchema,
}                             from './index'

describe('metadata', () => {

  it('returns null for empty metadata entry list', () => {

    expect(getMetadataFromJSON([])).toBeNull()
  })

  it('accepts numeric-string labels and rejects invalid labels', () => {

    expect(getMetadataFromJSON([{ label: '674', metadatum: 'hello' }])?.metadata?.[0]?.[0]?.toString()).toBe('674')
    expect(() => getMetadataFromJSON([{ label: '-1', metadatum: 'hello' }])).toThrow('Invalid metadata label')
    expect(() => getMetadataFromJSON([{ label: '1.5', metadatum: 'hello' }])).toThrow('Invalid metadata label')
    expect(() => getMetadataFromJSON([{ label: '18446744073709551616', metadatum: 'hello' }])).toThrow('Invalid metadata label')
  })

  it('converts NoConversions objects to metadata maps', () => {

    const auxData            = getMetadataFromJSON([{
      label:                  1,
      metadatum:              { msg: [ 'hello' ] }
    }], MetadataJsonSchema.NoConversions)!
    const metadataMap        = auxData.metadata!

    expect(auxData.format).toBe(AUXILIARY_DATA_FORMAT.SHELLEY)
    expect(metadataMap[0]?.[1]).toMatchObject({
      type:                   METADATUM_TYPE.MAP
    })
  })

  it('converts BasicConversions hex strings and integer keys', () => {

    const auxData            = getMetadataFromJSON([{
      label:                  2,
      metadatum:              {
        '7':                  '0x0aff',
        text:                 'hello'
      }
    }], MetadataJsonSchema.BasicConversions)!
    const map                = auxData.metadata![0]?.[1]

    expect(map).toMatchObject({
      type:                   METADATUM_TYPE.MAP
    })
    expect('map' in map! && map.map[0]?.[0]).toMatchObject({
      type:                   METADATUM_TYPE.INTEGER
    })
    expect('map' in map! && map.map[0]?.[1]).toMatchObject({
      type:                   METADATUM_TYPE.BYTES
    })
    expect('map' in map! && map.map[0]?.[1] && 'bytes' in map.map[0]![1] && map.map[0]![1].bytes?.toString()).toBe('0aff')
  })

  it('converts DetailedSchema tagged values', () => {

    const auxData            = getMetadataFromJSON([{
      label:                  3,
      metadatum:              {
        map: [
          {
            k:                { int: 7 },
            v:                { bytes: '0aff' }
          }
        ]
      }
    }], MetadataJsonSchema.DetailedSchema)!
    const map                = auxData.metadata![0]?.[1]

    expect(map).toMatchObject({
      type:                   METADATUM_TYPE.MAP
    })
    expect('map' in map! && map.map[0]?.[0]).toMatchObject({
      type:                   METADATUM_TYPE.INTEGER
    })
    expect('map' in map! && map.map[0]?.[1]).toMatchObject({
      type:                   METADATUM_TYPE.BYTES
    })
    expect('map' in map! && map.map[0]?.[1] && 'bytes' in map.map[0]![1] && map.map[0]![1].bytes?.toString()).toBe('0aff')
  })

  it('decodes raw metadatum cbor hex entries', () => {

    const auxData            = getMetadataFromJSON([{
      label:                  4,
      bytes:                  '6568656c6c6f'
    }])!
    const metadataMap        = auxData.metadata!

    expect(metadataMap[0]?.[1]).toMatchObject({
      type:                   METADATUM_TYPE.TEXT
    })
    expect(metadataMap[0]?.[1] && 'text' in metadataMap[0]![1] && metadataMap[0]![1].text.toString()).toBe('hello')
  })

  it('trims and validates message line lists in place', () => {

    const lines              = [ '  hello  ', '   ', 'world' ]

    expect(checkAndTrimTxMessageLineList(lines)).toBe(true)
    expect(lines).toEqual([ 'hello', 'world' ])
    expect(() => checkAndTrimTxMessageLineList([ 'x'.repeat(65) ])).toThrow('ErrorBuildTx.messageLineTooLong')
  })

  it('validates metadata message byte length with multibyte strings', () => {

    expect(checkTxMetadataFromStringArray([ 'ä'.repeat(32) ])).toBe(true)
    expect(() => checkTxMetadataFromStringArray([ 'ä'.repeat(33) ])).toThrow('row: 1, bytes: 66')
  })

  it('builds tx metadata from message arrays with default label and encryption', () => {

    const metadata           = getTxMetadataFromStringArray([ ' hello ', ' ', 'world' ], undefined, 'pgp')!
    const payload            = metadata.metadata![0]?.[1]

    expect(payload).toMatchObject({
      type:                   METADATUM_TYPE.MAP
    })
  })

  it('returns null for empty message arrays after filtering blanks', () => {

    expect(getTxMetadataFromStringArray([ ' ', '\n' ])).toBeNull()
  })

  it('passes auxiliary data through unchanged', () => {

    const auxData            = getTxMetadataFromJson('{"msg":["hello"]}', 9)!

    expect(getTxMetadataFromAuxData(auxData)).toBe(auxData)
  })

  it('creates Milkomeda metadata with two labels', () => {

    const metadata           = getMilkomedaMetadata([ 100, 101 ], [ 'a', 'b' ])!
    const metadataMap        = metadata.metadata!

    expect(metadataMap[0]?.[1]).toMatchObject({ type: METADATUM_TYPE.TEXT })
    expect(metadataMap[1]?.[1]).toMatchObject({ type: METADATUM_TYPE.TEXT })
    expect(metadataMap[0]?.[1] && 'text' in metadataMap[0]![1] && metadataMap[0]![1].text.toString()).toBe('a')
    expect(metadataMap[1]?.[1] && 'text' in metadataMap[1]![1] && metadataMap[1]![1].text.toString()).toBe('b')
  })

  it('creates CIP149 metadata only for positive basis points', () => {

    expect(getCIP149Metadata(0)).toBeNull()

    const metadata           = getCIP149Metadata(25)!

    expect(metadata.metadata![0]?.[1]).toMatchObject({
      type:                   METADATUM_TYPE.MAP
    })
  })

  it('serializes simple metadata messages', () => {

    expect(createSimpleMetadataJson('hello')).toBe('{"msg":["hello"]}')
    expect(createSimpleMetadataJson([ 'hello' ], 'enc')).toBe('{"msg":["hello"],"enc":"enc"}')
  })
})
