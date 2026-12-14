import {
  UPLC_ERROR,
  UplcError,
}                             from '../error/uplc'
import {
  type UplcCodecOptions,
}                             from './types'

export const codecLimits      = (options: UplcCodecOptions) => {

  const maxBytes              = options.maxBytes ?? 1_048_576
  const maxDepth              = options.maxDepth ?? 512

  if (
    !Number.isSafeInteger(maxBytes) ||
    maxBytes < 1 ||
    !Number.isSafeInteger(maxDepth) ||
    maxDepth < 1 ||
    maxDepth > 1_024
  ) {

    throw new UplcError(UPLC_ERROR.LIMIT, 'invalid codec limits (maximum depth is 1024)')
  }

  if (options.format !== undefined && options.format !== 'flat' && options.format !== 'cbor') {

    throw new UplcError(UPLC_ERROR.INVALID, 'unknown script format')
  }

  return { maxBytes, maxDepth }
}

export const checkDepth       = (depth: number, maximum: number): void => {

  if (depth > maximum) {

    throw new UplcError(UPLC_ERROR.LIMIT, 'nesting depth')
  }
}

export const checkVersion     = (version: readonly number[]): void => {

  if (
    version.length !== 3 ||
    version[0] !== 1 ||
    (version[1] !== 0 && version[1] !== 1) ||
    version[2] !== 0
  ) {

    throw new UplcError(UPLC_ERROR.UNSUPPORTED, `program version ${version.join('.')}`)
  }
}

export class FlatReader {

  private offset = 0

  constructor(readonly bytes: Uint8Array) {}

  bits(count: number): number {

    if (this.offset + count > this.bytes.length * 8) {

      throw new UplcError(UPLC_ERROR.INVALID, 'truncated Flat input')
    }

    let value                 = 0

    for (let index = 0; index < count; index++) {

      value                   = value * 2 + ((this.bytes[this.offset >>> 3]! >>> (7 - (this.offset & 7))) & 1)
      this.offset++
    }

    return value
  }

  natural(maxBits = 8_192): bigint {

    let value                 = 0n
    let shift                 = 0n

    while (true) {

      const byte              = this.bits(8)

      if (shift >= BigInt(maxBits)) {

        throw new UplcError(UPLC_ERROR.LIMIT, 'integer size')
      }

      value |= BigInt(byte & 127) << shift

      if (byte < 128) {

        break
      }
      shift += 7n
    }

    if (value >= 1n << BigInt(maxBits)) {

      throw new UplcError(UPLC_ERROR.LIMIT, 'integer size')
    }

    return value
  }

  padding(allowExtended = false): void {

    if (allowExtended) {

      // The ledger's Filler decoder accepts extra zero bits before the final one.
      while (this.bits(1) === 0) {}

      if (this.offset & 7) {

        throw new UplcError(UPLC_ERROR.INVALID, 'unaligned Flat padding')
      }
      return
    }

    const count               = 8 - (this.offset & 7)

    if (this.bits(count) !== 1) {

      throw new UplcError(UPLC_ERROR.INVALID, 'Flat padding')
    }
  }

  byteString(allowExtendedPadding = false): Buffer {

    this.padding(allowExtendedPadding)

    const chunks: Buffer[]    = []

    while (true) {

      const length            = this.bits(8)

      if (length === 0) {

        return Buffer.concat(chunks)
      }

      if (this.offset + length * 8 > this.bytes.length * 8) {

        throw new UplcError(UPLC_ERROR.INVALID, 'truncated byte string')
      }

      chunks.push(Buffer.from(this.bytes.subarray(this.offset / 8, this.offset / 8 + length)))
      this.offset += length * 8
    }
  }

  list<T>(item: () => T): T[] {

    const values: T[]         = []

    while (this.bits(1)) {

      values.push(item())
    }

    return values
  }

  finish(allowExtendedPadding = false): void {

    this.padding(allowExtendedPadding)

    if (this.offset !== this.bytes.length * 8) {

      throw new UplcError(UPLC_ERROR.INVALID, 'trailing Flat bytes')
    }
  }
}

export class FlatWriter {

  private bytes: number[] = []
  private offset = 0

  constructor(private readonly maxBytes: number) {}

  bits(value: number, count: number): void {

    if (!Number.isInteger(value) || value < 0 || value >= 2 ** count) {

      throw new UplcError(UPLC_ERROR.INVALID, 'fixed-width integer')
    }

    if (this.offset + count > this.maxBytes * 8) {

      throw new UplcError(UPLC_ERROR.LIMIT, 'encoded script size')
    }

    for (let index = count - 1; index >= 0; index--) {

      const byte              = this.offset >>> 3

      this.bytes[byte]        = (this.bytes[byte] ?? 0) | (((value >>> index) & 1) << (7 - (this.offset & 7)))
      this.offset++
    }
  }

  natural(value: bigint, maxBits = 8_192): void {

    if (typeof value !== 'bigint' || value < 0n) {

      throw new UplcError(UPLC_ERROR.INVALID, 'natural number')
    }

    if (value >= 1n << BigInt(maxBits)) {

      throw new UplcError(UPLC_ERROR.LIMIT, 'integer size')
    }

    do {

      const byte              = Number(value & 127n)

      value >>= 7n
      this.bits(byte | (value > 0n ? 128 : 0), 8)
    } while (value > 0n)
  }

  padding(): void {

    this.bits(1, 8 - (this.offset & 7))
  }

  byteString(bytes: Uint8Array): void {

    this.padding()

    for (let start = 0; start < bytes.length; start += 255) {

      const length            = Math.min(255, bytes.length - start)

      this.bits(length, 8)
      for (let index = start; index < start + length; index++) {

        this.bits(bytes[index]!, 8)
      }
    }

    this.bits(0, 8)
  }

  list<T>(values: readonly T[], item: (value: T) => void): void {

    for (const value of values) {

      this.bits(1, 1)
      item(value)
    }

    this.bits(0, 1)
  }

  finish(): Buffer {

    this.padding()

    return Buffer.from(this.bytes)
  }
}
