import {
  decodeByronAddressNetwork,
}                             from '../decode/byron'
import {
  type CborValue,
  decodeCbor,
  isIndefinite,
}                             from '../lib'
import { skipCborItem }       from '../lib/reader'
import {
  conwayBytes                 as bytes,
}                             from './conway-value'
import {
  array,
  check,
  map,
  maxUint16,
  maxUint32,
  tagged,
  uint,
}                             from './dijkstra-value'

export const conwayAddress    = (value: CborValue, position: string): void => {

  const address               = bytes(value, position)
  const kind                  = address[0]! >>> 4

  check(address.length > 0, position, 'Empty address')

  if (kind === 8) {

    decodeByronAddressNetwork(address) // Includes CRC and full envelope/payload consumption.

    const envelope            = array(decodeCbor(address), position, 2)
    const payload             = array(decodeCbor(bytes(tagged(envelope[0], position, 24), position)), position, 3)
    const attributes          = map(payload[1], position)
    const type                = uint(payload[2], position, 2n)

    check(type !== 1n && !isIndefinite(payload) && !isIndefinite(attributes), position, 'Invalid Byron address form')

    let previous              = -1n

    for (const [key, item] of attributes) {

      const index             = uint(key, position, 255n)
      const encoded           = bytes(item, position)

      check(index > previous, position, 'Byron attribute keys must be increasing')
      previous                = index

      if (index === 1n || index === 2n) {

        check(skipCborItem(encoded, 0) === encoded.length, position, 'Trailing Byron attribute bytes')

        const decoded         = decodeCbor(encoded)

        if (index === 1n) { bytes(decoded, position) }
        else { uint(decoded, position, maxUint32) }
      }
    }

    return
  }

  check(kind <= 7 && (address[0]! & 15) <= 1, position, 'Invalid payment address header')

  if (kind <= 3) { check(address.length === 57, position, 'Incorrect base address length'); return }
  if (kind >= 6) { check(address.length === 29, position, 'Incorrect enterprise address length'); return }

  check(address.length >= 32, position, 'Truncated pointer address')

  let offset                  = 29

  for (const maximum of [maxUint32, maxUint16, maxUint16]) {

    let number                = 0n
    let byte: number

    do {

      check(offset < address.length, position, 'Truncated pointer')
      byte                    = address[offset++]!
      number                  = (number << 7n) | BigInt(byte & 127)
      check(number <= maximum, position, 'Pointer component exceeds ledger bound')
    } while (byte & 128)
  }

  check(offset === address.length, position, 'Trailing pointer bytes')
}
