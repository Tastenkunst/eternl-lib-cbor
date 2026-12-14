import { type PlutusData }    from '../decode'
import {
  UPLC_ERROR,
  UplcError,
}                             from '../error/uplc'
import {
  decodeUplcData,
  encodeUplcData,
}                             from './data'
import {
  type FlatReader,
  type FlatWriter,
  checkDepth,
}                             from './flat'
import {
  type UplcConstantType,
  type UplcConstantValue,
}                             from './types'

const primitiveTypes          = ['integer', 'bytestring', 'string', 'unit', 'boolean'] as const

export const readConstantType = (reader: FlatReader, maxDepth: number): UplcConstantType => {

  const tags                  = reader.list(() => reader.bits(4))
  let offset                  = 0

  const read                  = (depth: number): UplcConstantType => {

    checkDepth(depth, maxDepth)

    const tag                 = tags[offset++]

    if (tag !== undefined && tag <= 4) { return primitiveTypes[tag]! }
    if (tag === 8)             { return 'data' }

    if (tag === 7 && tags[offset] === 5) {

      offset++
      return { list: read(depth + 1) }
    }

    if (tag === 7 && tags[offset] === 7 && tags[offset + 1] === 6) {

      offset                 += 2
      return { pair: [read(depth + 1), read(depth + 1)] }
    }

    throw new UplcError(UPLC_ERROR.UNSUPPORTED, 'constant type')
  }

  const type                  = read(0)

  if (offset !== tags.length) { throw new UplcError(UPLC_ERROR.INVALID, 'trailing constant type tags') }

  return type
}

export const writeConstantType = (writer: FlatWriter, type: UplcConstantType, maxDepth: number): void => {

  const tags: number[]        = []
  const visit                 = (type: UplcConstantType, depth: number): void => {

    checkDepth(depth, maxDepth)

    if (typeof type === 'string') {

      const tag               = type === 'data' ? 8 : primitiveTypes.findIndex(value => value === type)

      if (tag < 0) { throw new UplcError(UPLC_ERROR.UNSUPPORTED, 'constant type') }
      tags.push(tag)

    } else if (type && 'list' in type) {

      tags.push(7, 5)
      visit(type.list, depth + 1)

    } else if (type && 'pair' in type && type.pair.length === 2) {

      tags.push(7, 7, 6)
      visit(type.pair[0], depth + 1)
      visit(type.pair[1], depth + 1)

    } else { throw new UplcError(UPLC_ERROR.INVALID, 'constant type') }
  }

  visit(type, 0)
  writer.list(tags, tag => writer.bits(tag, 4))
}

export const readConstantValue = (
  reader:                     FlatReader,
  type:                       UplcConstantType,
  maxDepth:                   number,
  depth                       = 0
): UplcConstantValue => {

  checkDepth(depth, maxDepth)

  if (typeof type === 'object') {

    if ('list' in type) { return reader.list(() => readConstantValue(reader, type.list, maxDepth, depth + 1)) }

    return type.pair.map(item => readConstantValue(reader, item, maxDepth, depth + 1))
  }

  switch (type) {

    case 'integer': {

      const natural           = reader.natural()

      return natural % 2n === 0n ? natural / 2n : -(natural + 1n) / 2n
    }
    case 'bytestring': return reader.byteString()
    case 'string': return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(reader.byteString())
    case 'unit': return undefined
    case 'boolean': return reader.bits(1) === 1
    case 'data': return decodeUplcData(reader.byteString(), maxDepth - depth)
  }
}

export const writeConstantValue = (
  writer:                     FlatWriter,
  type:                       UplcConstantType,
  value:                      UplcConstantValue,
  maxDepth:                   number,
  depth                       = 0
): void => {

  checkDepth(depth, maxDepth)

  const fail                  = (): never => { throw new UplcError(UPLC_ERROR.INVALID, 'constant value does not match its type') }

  if (typeof type === 'object') {

    if (!Array.isArray(value)) { return fail() }

    if ('list' in type) {

      writer.list(value, item => writeConstantValue(writer, type.list, item, maxDepth, depth + 1))

    } else {

      if (value.length !== 2) { return fail() }
      writeConstantValue(writer, type.pair[0], value[0], maxDepth, depth + 1)
      writeConstantValue(writer, type.pair[1], value[1], maxDepth, depth + 1)
    }

    return
  }

  switch (type) {

    case 'integer': {

      if (typeof value !== 'bigint') { return fail() }
      writer.natural(value >= 0n ? value * 2n : -value * 2n - 1n)
      return
    }
    case 'bytestring': {

      if (!(value instanceof Uint8Array)) { return fail() }
      writer.byteString(value)
      return
    }
    case 'string': {

      if (typeof value !== 'string' || /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(value)) { return fail() }
      writer.byteString(Buffer.from(value, 'utf8'))
      return
    }
    case 'unit': {

      if (value !== undefined) { return fail() }
      return
    }
    case 'boolean': {

      if (typeof value !== 'boolean') { return fail() }
      writer.bits(value ? 1 : 0, 1)
      return
    }
    case 'data': {

      writer.byteString(encodeUplcData(value as PlutusData, maxDepth - depth))
      return
    }
  }
}
