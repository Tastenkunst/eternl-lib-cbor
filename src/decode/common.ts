import {
  type BufferState,
  type CborArray,
  type CborMap,
  type CborTag,
  type CborValue,
  type TagType,
  createCborArray,
  createCborMap,
  isCborTag,
  updateEncodingInfo,
}                             from '../lib'

// Governance action map keys use the shortest whole-byte uint16 suffix.
export const govActionIndexHex = (index: number): string => {

  if (!Number.isInteger(index) || index < 0 || index > 0xffff) {

    throw new RangeError('Governance action index must fit uint16')
  }

  return index.toString(16).padStart(index < 0x100 ? 2 : 4, '0')
}

export const attachBytes      = <T>(
  target:                     T,
  source:                     unknown
): T => {

  if (source === undefined       || source === null) { return target }
  if (typeof target !== 'object' || target === null) { return target }

  // There are Buffers with attached bytes. If the source is a Buffer, we use that directly.
  const sourceBytes           = Buffer.isBuffer(source) ? source : ((source as BufferState).bytes)

  if (Buffer.isBuffer(sourceBytes)) {

    (target as BufferState).bytes = sourceBytes
  }

  return target
}

export const decodeArray      = <T, S>(
  encodedArrayOrTag:          CborArray | CborTag<CborArray>,
  decodeItem:                 (item: S) => T
): CborArray<T> => {

  const decodedArray          = createCborArray<T>()

  if (isCborTag(encodedArrayOrTag)) {

    const tag                 = encodedArrayOrTag.tag as TagType

    if (tag !== undefined) {

      decodedArray.tag        = tag
    }

    encodedArrayOrTag         = <CborArray>encodedArrayOrTag.value
  }

  const _encodedArray         = encodedArrayOrTag as CborArray

  updateEncodingInfo(decodedArray, _encodedArray)

  for (const item of _encodedArray) {

    decodedArray.push(decodeItem(item as S))
  }

  return decodedArray
}

export const decodeMapArray   =<T, S, K extends CborValue, V extends CborValue>(
  encodedMapArrayOrTag:       CborMap | CborTag<CborMap>,
  decodeKey:                  (  key: K)          => T,
  decodeValue:                (value: V, key?: T) => S
): CborMap<T, S> => {

  const decodedMap            = createCborMap<T, S>()

  if (isCborTag(encodedMapArrayOrTag)) {

    const tag                 = encodedMapArrayOrTag.tag as TagType

    if (tag !== undefined) {

      decodedMap.tag          = tag
    }

    encodedMapArrayOrTag      = <CborMap>encodedMapArrayOrTag.value
  }

  const _encodedMapArray      = encodedMapArrayOrTag as CborMap

  updateEncodingInfo(decodedMap, _encodedMapArray)

  for (const [ key, value ] of _encodedMapArray) {

    const _key                = decodeKey(key as K)
    const _value              = decodeValue(value as V, _key)

    decodedMap.push([ _key, _value ])
  }

  return decodedMap
}
