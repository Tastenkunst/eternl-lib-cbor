import {
  UPLC_ERROR,
  UplcError,
}                             from '../error/uplc'
import {
  type CborValue,
  decodeCbor,
  isCborTag,
}                             from '../lib'
import { skipCborItem }       from '../lib/reader'
import { type FlatReader }    from '../uplc/flat'
import { plutusData }         from './dijkstra-scripts'

type ConstantType             = number | { list: ConstantType } | { pair: [ConstantType, ConstantType] }

const invalid                 = (detail: string): never => {

  throw new UplcError(UPLC_ERROR.INVALID, detail)
}

// Plutus 1.68, PV12: DefaultUni types and values. Strict.Vector uses Flat list framing.
export const checkPlutusConstant = (reader: FlatReader): void => {

  const tags: number[]        = []

  while (reader.bits(1)) {

    tags.push(reader.bits(4))

    if (tags.length > 32) {

      invalid('constant type exceeds PV12 header limit')
    }
  }
  let offset                  = 0
  const type                  = (): ConstantType => {

    const tag                 = tags[offset++]

    if (tag !== undefined && (tag <= 4 || (tag >= 8 && tag <= 11) || tag === 13)) {

      return tag
    }

    if (tag === 7 && (tags[offset] === 5 || tags[offset] === 12)) {

      offset++
      return { list: type() }
    }

    if (tag === 7 && tags[offset] === 7 && tags[offset + 1] === 6) {

      offset += 2
      return { pair: [type(), type()] }
    }

    return invalid('constant type or kind')
  }
  const constant              = type()

  if (offset !== tags.length) {

    invalid('trailing constant type tags')
  }

  const value                 = (type: ConstantType): void => {

    if (typeof type === 'object') {

      if ('list' in type) {

        while (reader.bits(1)) {

          value(type.list)
        }
      }

      else {

        value(type.pair[0])
        value(type.pair[1])
      }
      return
    }

    switch (type) {

      case 0:
        reader.natural()
        return
      case 1:
        reader.byteString(true)
        return
      case 2:
        new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(reader.byteString(true))
        return
      case 3:
        return
      case 4:
        reader.bits(1)
        return
      case 8: {

        const bytes           = reader.byteString(true)
        const data            = decodeCbor(bytes.subarray(0, skipCborItem(bytes, 0)))
        // FlatViaSerialise accepts a decoded Data item followed by extra CBOR bytes.
        plutusData(data, 'constant')
        const items: CborValue[] = [data]

        while (items.length) {

          const item          = items.pop()

          if (isCborTag(item)) {

            // cborg classifies only the single-byte c2/c3 headers as TypeInteger.
            if ((item.tag.eq(2) || item.tag.eq(3)) && item.tag.additionalInfo !== undefined) {

              invalid('non-minimal Data bignum tag')
            }
            items.push(item.value)
          }

          else if (Array.isArray(item)) {

            for (const child of item) {

              items.push(child)
            }
          }
        }
        return
      }
      case 13: {

        const key             = (previous: Buffer | undefined): Buffer => {

          const bytes         = reader.byteString(true)

          if (bytes.length > 32 || (previous && Buffer.compare(previous, bytes) >= 0)) {

            invalid('Value keys must be at most 32 bytes and strictly ascending')
          }
          return bytes
        }
        let currency: Buffer | undefined

        while (reader.bits(1)) {

          currency            = key(currency)
          let token: Buffer | undefined

          while (reader.bits(1)) {

            token             = key(token)
            const quantity    = reader.natural()

            if (quantity === 0n || quantity >= 1n << 128n) {

              invalid('Value quantity must be nonzero and fit signed 128 bits')
            }
          }

          if (token === undefined) {

            invalid('Value inner map must not be empty')
          }
        }
        return
      }
      default:
        invalid('BLS constants cannot be decoded directly')
    }
  }

  value(constant)
}
