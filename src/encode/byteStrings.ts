import {
  type CborArray,
  type CborValue,
  CborString,
  isCborByteString,
  isCborTag,
  isCborTextString,
  updateEncodingInfo,
}                             from '../codec'

// Compare byte/text payloads independently of chunk boundaries or byte-length
// headers. Keep all other encoding choices, including set tags and map order.
// Used only when an authored child no longer round-trips through its model.
export const normalizeByteStrings = (value: CborValue): CborValue => {

  if (Buffer.isBuffer(value)) {

    return value.subarray(0)
  }

  if (isCborByteString(value)) {

    return Buffer.concat(value.chunks)
  }

  if (isCborTextString(value)) {

    return new CborString(value.chunks.join(''), false)
  }

  if (isCborTag(value)) {

    return { ...value, value: normalizeByteStrings(value.value) }
  }

  if (Array.isArray(value)) {

    const result              = value.map(normalizeByteStrings) as CborArray
    updateEncodingInfo(result, value)
    return result
  }

  return value
}
