import {
  type CborValue,
  type EncodingInfo,
  decodeCbor,
  isCborByteString,
  isCborMap,
  isCborNumber,
  isCborTag,
}                             from '../lib'
import { skipCborItem }       from '../lib/reader'
import {
  array,
  bytes,
  check,
  credential,
  exUnits,
  fields,
  integer,
  map,
  maxInt64,
  maxUint32,
  set,
  tagged,
  text,
  uint,
  unique,
}                             from './dijkstra-value'

export const nativeScript     = (value: CborValue, position: string): void => {

  const script                = array(value, position)
  const type                  = Number(uint(script[0], `${position}.type`, 6n))

  array(script, position, type === 3 ? 3 : 2)

  if (type === 0) {

    bytes(script[1], `${position}.keyHash`, 28)
  }

  else if (type === 4 || type === 5) {

    uint(script[1], `${position}.slot`)
  }

  else if (type === 6) {

    credential(script[1], `${position}.credential`)
  }

  else {

    if (type === 3) {

      integer(script[1], `${position}.required`, -0x8000000000000000n, maxInt64)
    }

    for (const [index, child] of array(script[type === 3 ? 2 : 1], `${position}.scripts`).entries()) {

      nativeScript(child, `${position}.scripts[${index}]`)
    }
  }
}

const boundedBytes            = (value: CborValue, position: string): void => {

  if (isCborByteString(value)) {

    for (const chunk of value.chunks) {

      bytes(chunk, position, undefined, 64)
    }
  }

  else {

    bytes(value, position, undefined, 64)
  }
}

export const plutusData       = (value: CborValue, position: string): void => {

  if (isCborNumber(value)) {

    integer(value, position)
    return
  }

  if (Buffer.isBuffer(value) || isCborByteString(value)) {

    boundedBytes(value, position)
    return
  }

  if (isCborTag(value)) {

    const tag                 = Number(uint(value.tag, `${position}.tag`, 1400n))

    if (tag === 2 || tag === 3) {

      boundedBytes(value.value, position)
      return
    }

    check(
      tag === 102 || (tag >= 121 && tag <= 127) || (tag >= 1280 && tag <= 1400),
      position,
      'Unsupported Plutus data tag',
    )

    if (tag === 102) {

      const constr            = array(value.value, position, 2)

      uint(constr[0], `${position}.constructor`)

      for (const [index, field] of array(constr[1], `${position}.fields`).entries()) {

        plutusData(field, `${position}.fields[${index}]`)
      }
    }

    else {

      for (const [index, field] of array(value.value, `${position}.fields`).entries()) {

        plutusData(field, `${position}.fields[${index}]`)
      }
    }

    return
  }

  if (isCborMap(value)) {

    // Plutus maps are ordered lists of pairs and may contain duplicate keys.
    for (const [index, [key, item]] of map(value, position, false, false).entries()) {

      plutusData(key, `${position}[${index}].key`)
      plutusData(item, `${position}[${index}].value`)
    }

    return
  }

  for (const [index, item] of array(value, position).entries()) {

    plutusData(item, `${position}[${index}]`)
  }
}

const metadatum               = (value: CborValue, position: string): void => {

  if (isCborNumber(value)) {

    integer(value, position)
    return
  }

  if (Buffer.isBuffer(value) || isCborByteString(value)) {

    bytes(value, position, undefined, 64)
    return
  }

  if (isCborMap(value)) {

    for (const [index, [key, item]] of map(value, position, false, false).entries()) {

      metadatum(key, `${position}[${index}].key`)
      metadatum(item, `${position}[${index}].value`)
    }

    return
  }

  if (Array.isArray(value)) {

    for (const [index, item] of value.entries()) {

      metadatum(item, `${position}[${index}]`)
    }

    return
  }

  text(value, position, 64)
}

const metadata                = (value: CborValue, position: string): void => {

  for (const [key, item] of map(value, position)) {

    const label               = uint(key, `${position}.label`)

    metadatum(item, `${position}.${label}`)
  }
}

export const auxiliaryData    = (value: CborValue, position: string): void => {

  if (value === null) {

    return
  }

  if (isCborMap(value)) {

    metadata(value, position)
    return
  }

  if (isCborTag(value)) {

    for (const [key, item] of fields(tagged(value, position, 259), position, [0, 1, 2, 3, 4, 5])) {

      if (key === 0) {

        metadata(item, `${position}.0`)
        continue
      }

      for (const [index, script] of array(item, `${position}.${key}`).entries()) {

        if (key === 1) {

          nativeScript(script, `${position}.${key}[${index}]`)
        }

        else {

          bytes(script, `${position}.${key}[${index}]`)
        }
      }
    }

    return
  }

  const items                 = array(value, position, 2)

  metadata(items[0], `${position}.metadata`)

  for (const [index, script] of array(items[1], `${position}.scripts`).entries()) {

    nativeScript(script, `${position}.scripts[${index}]`)
  }
}

export const witnessSet       = (value: CborValue, position: string): void => {

  for (const [key, item] of fields(value, position, [0, 1, 2, 3, 4, 5, 6, 7, 8])) {

    const path                = `${position}.${key}`

    if (key === 5) {

      for (const [index, [pointer, payload]] of map(item, path, true).entries()) {

        const location        = `${path}[${index}]`
        const pair            = array(pointer, location, 2)
        const redeemer        = array(payload, location, 2)

        uint(pair[0], `${location}.tag`, 6n)
        uint(pair[1], `${location}.index`, maxUint32)
        plutusData(redeemer[0], `${location}.data`)
        exUnits(redeemer[1], `${location}.exUnits`)
      }

      continue
    }

    const entries             = set(item, path, true, false)

    for (const [index, entry] of entries.entries()) {

      const location          = `${path}[${index}]`

      if (key === 0 || key === 2) {

        const witness         = array(entry, location, key === 0 ? 2 : 4)

        bytes(witness[0], `${location}.key`, 32)
        bytes(witness[1], `${location}.signature`, 64)

        if (key === 2) {

          bytes(witness[2], `${location}.chainCode`, 32)
          bytes(witness[3], `${location}.attributes`)
        }
      }

      else if (key === 1) {

        nativeScript(entry, location)
      }

      else if (key === 4) {

        plutusData(entry, location)
      }

      else {

        bytes(entry, location)
      }
    }

    if (key === 0 || key === 2) {

      unique(entries, path, (entry) => bytes((entry as CborValue[])[0], path).toString('hex'))
    }

    else if (key === 1 || key === 4) {

      // Native-script and datum hashes commit to original serialized bytes.
      unique(entries, path, (entry) => (entry as EncodingInfo).bytes!.toString('hex'))
    }

    else {

      unique(entries, path)
    }
  }
}

export const embeddedData     = (value: CborValue, position: string, script = false): void => {

  const encoded               = bytes(tagged(value, position, 24), position)

  check(skipCborItem(encoded, 0) === encoded.length, position, 'Trailing embedded CBOR bytes')

  const decoded               = decodeCbor(encoded)

  if (!script) {

    plutusData(decoded, position)
    return
  }

  const pair                  = array(decoded, position, 2)
  const language              = uint(pair[0], `${position}.language`, 4n)

  if (language === 0n) {

    nativeScript(pair[1], position)
  }

  else {

    bytes(pair[1], position)
  }
}
