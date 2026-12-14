import { CBOR_TAG }           from '../encode/types'
import {
  type CborArray,
  type CborMap,
  type CborTag,
  type CborValue,
  type TagType,
  add,
  createCborArray,
  createCborMap,
  isCborArray,
  isCborMap,
  isCborTag,
  sub,
  updateEncodingInfo,
}                             from '../lib'
import { decodeTuple }        from '../lib/tuple-encoding'
import { attachBytes }        from './common'

type Factories<T> = {
  preserveEncoding?:          boolean
  leaf:                       (value: CborValue) => T
  list:                       (items: CborArray<T>) => T
  map:                        (items: CborMap<T, T>) => T
  constr?:                    (constructor: TagType, fields: CborArray<T>, tag: TagType) => T
}

type Frame<T> = { source: CborValue, index: number } & (
  | { kind: 'list', input: CborArray, output: CborArray<T> }
  | { kind: 'constr' | 'general-constr', input: CborArray, output: CborArray<T>, constructor: TagType, tag: TagType }
  | { kind: 'map', input: CborMap, output: CborMap<T, T>, key?: T }
)

const frameFor                = <T>(source: CborValue, factories: Factories<T>): Frame<T> | undefined => {

  if (factories.constr && isCborTag(source)) {

    const tag                 = source.tag

    // Bignum tags are byte-valued leaves in the existing semantic model.
    if (tag.eq(CBOR_TAG.TAG_BIG_UINT) || tag.eq(CBOR_TAG.TAG_BIG_NINT)) return

    const general             = tag.eq(CBOR_TAG.TAG_102)
    const value               = source.value as CborArray
    const constructor         = general ? add(value[0] as TagType, 7)
      : tag.gte(CBOR_TAG.TAG_121) && tag.lte(CBOR_TAG.TAG_127) ? sub(tag, CBOR_TAG.TAG_121) : tag
    const encoded             = (general ? value[1] : value) as CborArray | CborTag<CborArray>
    const input               = (isCborTag(encoded) ? encoded.value : encoded) as CborArray

    if (!isCborArray(input)) throw new Error('Expected Plutus constructor fields')

    const output              = createCborArray<T>()

    if (general && (value[0] as TagType).additionalInfo !== undefined) { constructor.additionalInfo = (value[0] as TagType).additionalInfo }

    if (isCborTag(encoded)) output.tag = encoded.tag

    updateEncodingInfo(output, input)
    return { source, index: 0, kind: general ? 'general-constr' : 'constr', input, output, constructor, tag }
  }

  if (isCborMap(source)) {

    const output              = factories.preserveEncoding === false ? [] as CborMap<T, T> : createCborMap<T, T>()

    if (factories.preserveEncoding !== false) updateEncodingInfo(output, source)
    return { source, index: 0, kind: 'map', input: source, output }
  }

  if (isCborArray(source)) {

    const output              = factories.preserveEncoding === false ? [] as CborArray<T> : createCborArray<T>()

    if (factories.preserveEncoding !== false) updateEncodingInfo(output, source)
    return { source, index: 0, kind: 'list', input: source, output }
  }
}

const childAt                 = <T>(frame: Frame<T>): CborValue => frame.kind === 'map'
  ? frame.input[Math.floor(frame.index / 2)]![frame.index % 2]
  : frame.input[frame.index]

const finish                  = <T>(frame: Frame<T>, factories: Factories<T>): T => {

  const result                = attachBytes(
    frame.kind === 'map' ? factories.map(frame.output)
      : frame.kind === 'list' ? factories.list(frame.output)
      : factories.constr!(frame.constructor, frame.output, frame.tag),
    factories.preserveEncoding === false ? undefined : frame.source
  )

  if (frame.kind === 'general-constr') {

    decodeTuple(result, (frame.source as CborTag).value)
  }

  return result
}

// Preserve map-pair order, duplicate keys and original encoding annotations.
// The explicit stack supports accepted-chain nesting beyond the JS call stack.
export const decodeNestedData = <T>(root: CborValue, factories: Factories<T>): T => {

  const pending               = [] as Frame<T>[]
  let source                  = root

  for (;;) {

    const frame               = frameFor(source, factories)
    let value: T

    if (frame && frame.input.length) {

      pending.push(frame)
      source                  = childAt(frame)
      continue
    }

    value                     = frame ? finish(frame, factories) : factories.leaf(source)

    for (;;) {

      const parent            = pending.at(-1)

      if (!parent)            { return value }

      if (parent.kind === 'map') {

        if (parent.index % 2 === 0) parent.key = value
        else parent.output.push([parent.key!, value])
      }
      else {

        parent.output.push(value)
      }

      parent.index++

      if (parent.index < parent.input.length * (parent.kind === 'map' ? 2 : 1)) {

        source                = childAt(parent)
        break
      }

      pending.pop()
      value                   = finish(parent, factories)
    }
  }
}
