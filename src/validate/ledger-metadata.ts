import {
  type CborValue,
  isCborArray,
  isCborByteString,
  isCborMap,
  isCborNumber,
  isCborString,
  isCborTag,
  isCborTextString,
}                             from '../lib'
import {
  array,
  bytes,
  check,
  fields,
  integer,
  map,
  tagged,
  text,
  uint,
}                             from './dijkstra-value'
import {
  type LedgerValidationPolicy,
}                             from './ledger-validation-policy'

export const metadatum        = (root: CborValue, position: string): void => {

  const pending               = [root]

  while (pending.length) {

    const value               = pending.pop()

    if (isCborNumber(value)) { integer(value, position) }

    else if (Buffer.isBuffer(value) || isCborByteString(value)) { bytes(value, position, undefined, 64) }

    else if (isCborString(value) || isCborTextString(value)) { text(value, position, 64) }

    else if (isCborMap(value)) {

      // Metadatum maps are ordered pairs, not ledger Maps: duplicate keys remain valid.
      for (const [key, item] of value) { pending.push(key, item) }
    }

    else {

      for (const item of array(value, position)) { pending.push(item) }
    }
  }
}

export const metadata         = (value: CborValue, position: string): void => {

  for (const [label, datum] of map(value, position)) {

    uint(label, `${position}.label`)
    metadatum(datum, `${position}.value`)
  }
}

export const createLedgerAuxiliary = (policy: LedgerValidationPolicy) => {

  const auxiliaryScripts      = (value: CborValue, position: string): void => {

    for (const script of array(value, position)) { policy.nativeScript(script, position) }
  }

  const auxiliaryArray        = (value: CborValue, position: string): void => {

    const pair                = array(value, position, 2)

    metadata(pair[0], `${position}.metadata`)
    auxiliaryScripts(pair[1], `${position}.scripts`)
  }

  const auxiliaryMap          = (value: CborValue, position: string): void => {

    for (const [key, item] of fields(tagged(value, position, 259), position, (policy.dijkstra ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]))) {

      if (key === 0) { metadata(item, position) }

      else if (key === 1) { auxiliaryScripts(item, position) }

      else {

        for (const script of array(item, position)) { policy.bytes(script, position) }
      }
    }
  }

  const auxiliaryData         = (value: CborValue, position: string): void => {

    if (isCborTag(value)) { auxiliaryMap(value, position) }

    else if (isCborMap(value)) { metadata(value, position) }

    else {

      check(isCborArray(value), position, 'Expected auxiliary-data map, array or tag 259')
      auxiliaryArray(value, position)
    }
  }

  return {
    auxiliaryScripts,
    auxiliaryArray,
    auxiliaryMap,
    auxiliaryData,
  }
}
