import {
  type CborHeader,
  type CborMajorType,
}                             from './values'

const BREAK_BYTE              = 0xff

export const readCborHeader   = (
  buffer:                     Buffer,
  offset:                     number
): CborHeader => {

  if (offset >= buffer.length) { throw new Error('CBOR: out of bounds') }

  const initial               = buffer[offset] as number
  const major                 = (initial >>> 5) as CborMajorType
  const ai                    = initial & 0x1f

  if (major === 7 && ai === 31) {

    return {
      major,
      ai,
      headerLength:           1,
      isIndefinite:           false,
      isBreak:                true
    }
  }

  if (ai < 24) {

    return {
      major,
      ai,
      headerLength:           1,
      value:                  ai,
      length:                 ai,
      isIndefinite:           false,
      isBreak:                false
    }
  }

  if (ai === 31) {

    return {
      major,
      ai,
      headerLength:           1,
      isIndefinite:           true,
      isBreak:                false
    }
  }

  const [ value, headerLength ] = readAdditionalValue(buffer, offset, ai)

  return {
    major,
    ai,
    headerLength,
    value,
    length:                   value,
    isIndefinite:             false,
    isBreak:                  false
  }
}

const readAdditionalValue     = (
  buffer:                     Buffer,
  offset:                     number,
  ai:                         number
): [number | bigint, number] => {

  if (ai === 24) {

    requireBytes(buffer, offset, 2)

    return [buffer[offset + 1] as number, 2]
  }

  if (ai === 25) {

    requireBytes(buffer, offset, 3)

    return [buffer.readUInt16BE(offset + 1), 3]
  }

  if (ai === 26) {

    requireBytes(buffer, offset, 5)

    return [buffer.readUInt32BE(offset + 1), 5]
  }

  if (ai === 27) {

    requireBytes(buffer, offset, 9)

    const v                  = buffer.readBigUInt64BE(offset + 1)

    return [ v, 9 ]
  }

  throw new Error(`CBOR: unsupported additional info: ${ai}`)
}

const requireBytes            = (
  buffer:                     Buffer,
  offset:                     number,
  length:                     number
): void => {

  if (offset + length > buffer.length) { throw new Error('CBOR: truncated') }
}

export const skipCborItem     = (
  buffer:                     Buffer,
  offset:                     number
): number => {

  // Frames describe pending children, keeping deeply nested ledger scripts off
  // the JavaScript call stack. A map consumes a pair before permitting a break.
  const frames                = [{ remaining: 1, map: false, hasKey: false }]

  while (frames.length) {

    const frame               = frames[frames.length - 1]!

    if (frame.remaining === 0 || (frame.remaining < 0 && !frame.hasKey && buffer[offset] === BREAK_BYTE)) {

      if (frame.remaining < 0) { offset++ }

      frames.pop()
      continue
    }

    const header              = readCborHeader(buffer, offset)

    if (header.isBreak)       { throw new Error('CBOR: unexpected break') }
    if (header.isIndefinite && (header.major < 2 || header.major > 5)) {

      throw new Error('CBOR: invalid indefinite item')
    }

    if (frame.map) { frame.hasKey = !frame.hasKey }
    if (!frame.hasKey && frame.remaining > 0) { frame.remaining-- }

    offset                   += header.headerLength

    switch (header.major) {

      case 0:
      case 1:
        break
      case 2:
      case 3: {

        if (header.isIndefinite) {

          for (;;) {

            if (offset >= buffer.length) { throw new Error('CBOR: truncated indefinite string') }
            if (buffer[offset] === BREAK_BYTE) { offset++; break }

            const chunk       = readCborHeader(buffer, offset)

            if (chunk.major !== header.major || chunk.isIndefinite) { throw new Error('CBOR: invalid indefinite string chunk') }

            const length      = toNumber(chunk.length)

            requireBytes(buffer, offset + chunk.headerLength, length)
            offset           += chunk.headerLength + length
          }
        }
        else {

          const length        = toNumber(header.length)

          requireBytes(buffer, offset, length)
          offset             += length
        }

        break
      }
      case 4:
      case 5:
      case 6:
        frames.push({
          remaining:          header.major === 6 ? 1 : header.isIndefinite ? -1 : toNumber(header.length),
          map:                header.major === 5,
          hasKey:             false,
        })
        break
      case 7:
        if (header.ai === 24 && Number(header.value) < 32) { throw new Error('CBOR: invalid extended simple value') }
        if (header.ai > 27)   { throw new Error(`CBOR: unsupported simple/float ai: ${header.ai}`) }
        break
    }
  }

  return offset
}

export const sliceCborItem    = (
  buffer:                     Buffer,
  offset:                     number
): Buffer => {

  const end                   = skipCborItem(buffer, offset)

  return buffer.subarray(offset, end)
}

export const readCborArrayItems = (
  buffer:                     Buffer,
  offset:                     number
): { items: Buffer[], nextOffset: number } => {

  const header                = readCborHeader(buffer, offset)

  if (header.major !== 4)     { throw new Error('CBOR: expected array') }

  offset                      += header.headerLength

  const items: Buffer[]       = []

  if (header.isIndefinite) {

    for (;;) {

      if (offset >= buffer.length) { throw new Error('CBOR: truncated indefinite array') }
      if (buffer[offset] === BREAK_BYTE) { return { items, nextOffset: offset + 1 } }

      const start             = offset

      offset                  = skipCborItem(buffer, offset)

      items.push(buffer.subarray(start, offset))
    }
  }

  const len                   = toNumber(header.length)

  for (let i = 0; i < len; i++) {

    const start               = offset

    offset                    = skipCborItem(buffer, offset)

    items.push(buffer.subarray(start, offset))
  }

  return { items, nextOffset: offset }
}

export const readCborUInt     = (
  buffer:                     Buffer,
  offset:                     number
): { value: number, nextOffset: number } => {

  const header                = readCborHeader(buffer, offset)

  if (header.major !== 0) {

    throw new Error('CBOR: expected uint')
  }

  const v                    = toNumber(header.value)

  return { value: v, nextOffset: offset + header.headerLength }
}

export const readCborMapUIntToItem = (
  buffer:                     Buffer,
  offset:                     number
): { map: Map<number, Buffer>, nextOffset: number } => {

  const header                = readCborHeader(buffer, offset)

  if (header.major !== 5) {

    throw new Error('CBOR: expected map')
  }

  offset                      += header.headerLength

  const map                   = new Map<number, Buffer>()

  if (header.isIndefinite) {

    for (;;) {

      if (offset >= buffer.length) { throw new Error('CBOR: truncated indefinite map') }
      if (buffer[offset] === BREAK_BYTE) { return { map, nextOffset: offset + 1 } }

      const key               = readCborUInt(buffer, offset)
      offset                  = key.nextOffset

      const start             = offset
      offset                  = skipCborItem(buffer, offset)

      map.set(key.value, buffer.subarray(start, offset))
    }
  }

  const pairs                 = toNumber(header.length)

  for (let i = 0; i < pairs; i++) {

    const key                 = readCborUInt(buffer, offset)
    offset                    = key.nextOffset

    const start               = offset
    offset                    = skipCborItem(buffer, offset)

    map.set(key.value, buffer.subarray(start, offset))
  }

  return { map, nextOffset: offset }
}

const toNumber                = (
  v:                          number | bigint | undefined
): number => {

  if (v === undefined)        { throw new Error('CBOR: missing value') }
  if (typeof v === 'number')  { return v }

  if (v > BigInt(Number.MAX_SAFE_INTEGER)) {

    throw new Error('CBOR: bigint exceeds safe integer range')
  }

  return Number(v)
}
