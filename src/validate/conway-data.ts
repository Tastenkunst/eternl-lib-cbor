import {
  type CborValue,
  isCborByteString,
  isCborMap,
  isCborNumber,
  isCborTag,
}                             from '../lib'
import {
  conwayBytes                 as bytes,
}                             from './conway-value'
import {
  array,
  check,
  integer,
  uint,
}                             from './dijkstra-value'
import {
  createNativeScriptValidator,
}                             from './ledger-native-script'

export const conwayNativeScript = createNativeScriptValidator(bytes)

export const conwayBoundedBytes = (value: CborValue, position: string): void => {

  if (isCborByteString(value)) {

    for (const chunk of value.chunks) { bytes(chunk, position, undefined, 64) }
  }

  else {

    bytes(value, position, undefined, 64)
  }
}

export const conwayConstr     = (value: CborValue, position: string): CborValue[] => {

  check(isCborTag(value), position, 'Expected Plutus constructor tag')

  if (!isCborTag(value)) throw new Error('Expected constructor')

  const tag                   = Number(uint(value.tag, position, 1400n))

  check(tag === 102 || (tag >= 121 && tag <= 127) || (tag >= 1280 && tag <= 1400), position, 'Unsupported constructor tag')

  if (tag === 102) {

    const pair                = array(value.value, position, 2)

    uint(pair[0], position)
    return array(pair[1], position)
  }

  return array(value.value, position)
}

export const conwayPlutusData = (root: CborValue, position: string): void => {

  const pending               = [root]

  while (pending.length) {

    const value               = pending.pop()

    if (isCborNumber(value)) {

      integer(value, position)
    }

    else if (Buffer.isBuffer(value) || isCborByteString(value)) {

      conwayBoundedBytes(value, position)
    }

    else if (isCborTag(value)) {

      if (value.tag.eq(2) || value.tag.eq(3)) {

        check(value.tag.additionalInfo === undefined, position, 'Plutus bignum tag must use its single-byte head')
        conwayBoundedBytes(value.value, position)
      }

      else {

        for (const field of conwayConstr(value, position)) { pending.push(field) }
      }
    }

    else if (isCborMap(value)) {

      // Plutus maps retain order and allow duplicate keys.
      for (const [key, item] of value) { pending.push(key, item) }
    }

    else {

      for (const item of array(value, position)) { pending.push(item) }
    }
  }
}

export const conwayBigInt     = (value: CborValue, position: string): void => {

  check(isCborNumber(value) || (isCborTag(value) && (value.tag.eq(2) || value.tag.eq(3))), position, 'Expected Plutus integer')
  conwayPlutusData(value, position)
}
