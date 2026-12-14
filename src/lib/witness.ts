import { type CborHex }       from '@eternl/primitives'

import {
  type TransactionWitnessSet,
}                             from '../decode'
import {
  type EncodedTransactionWitnessSet,
  CBOR_TAG,
  encodeTransactionWitnessSet,
  WITNESS_SET_MAP_KEY,
}                             from '../encode'
import {
  type CborArray,
  type CborMap,
  type CborNumber,
  type CborTag,
  type CborValue,
  createCborArray,
  createCborTag,
  decodeCbor,
  encodeCbor,
  encodeCborBuffer,
  getCborBytes,
  isCborMap,
  isCborTag,
  updateEncodingInfo,
}                             from './index'

// const getWitnessVKeyHex       = (
//   witness:                    VKeyWitness
// ): string => {
//
//   return witness.vkey.toString()
// }

// const mergeVKeyWitnessListsByVKey = (
//   targetWitnesses:            VKeyWitness[],
//   sourceWitnesses:            VKeyWitness[]
// ): VKeyWitness[] => {
//
//   const mergedWitnesses       = createCborArray<VKeyWitness>()
//   const vKeySet               = new Set<string>()
//
//   for (const witness of targetWitnesses) {
//
//     const vKeyHex             = getWitnessVKeyHex(witness)
//
//     if (vKeySet.has(vKeyHex)) { continue }
//
//     mergedWitnesses.push(witness)
//     vKeySet.add(vKeyHex)
//   }
//
//   for (const witness of sourceWitnesses) {
//
//     const vKeyHex             = getWitnessVKeyHex(witness)
//
//     if (vKeySet.has(vKeyHex)) { continue }
//
//     mergedWitnesses.push(witness)
//     vKeySet.add(vKeyHex)
//   }
//
//   return mergedWitnesses
// }
//
// const getTxArrayItems         = (
//   txCbor:                     CborHex
// ): CborArray<CborValue> => {
//
//   const tx                    = decodeCbor(txCbor)
//
//   if (!Array.isArray(tx) || tx.length < 2) {
//
//     throw new Error('Invalid transaction CBOR')
//   }
//
//   return tx as CborArray<CborValue>
// }
//
// export const decodeTransactionWitnessSetCbor = (
//   witnessSetHex?:             CborHex | null
// ): TransactionWitnessSet => {
//
//   if (!witnessSetHex) {
//
//     return createTransactionWitnessSet()
//   }
//
//   return decodeTransactionWitnessSet(decodeCbor(witnessSetHex) as EncodedTransactionWitnessSet)
// }

export const encodeTransactionWitnessSetCbor = (
  witnessSet:                 TransactionWitnessSet
): CborHex => {

  return encodeCbor(encodeTransactionWitnessSet(witnessSet))
}

const isMapKey               = (
  key:                        CborValue,
  expected:                   CborNumber
) => {

  return typeof (key as CborNumber)?.eq === 'function' &&
         (key as CborNumber).eq(expected)
}

const findMapEntryIndex      = (
  map:                        CborMap<CborValue, CborValue>,
  key:                        CborNumber
) => map.findIndex(entry => Array.isArray(entry) && isMapKey(entry[0], key))

const getListItemKey         = (
  item:                       CborValue
) => {

  if (!Array.isArray(item))   { return encodeCbor(item) }

  const first                = item[0]

  return Buffer.isBuffer(first)
    ? first.toString('hex')
    : encodeCbor(first as CborValue)
}

const isTag258               = (
  value:                      CborNumber | undefined
) => {

  return typeof value?.eq === 'function' &&
         value.eq(CBOR_TAG.TAG_258)
}

const hasTag258              = (
  value:                      CborValue | undefined
): boolean => {

  const pending               = [value]

  while (pending.length) {

    const current             = pending.pop()

    if (current === null || current === undefined || Buffer.isBuffer(current)) { continue }

    if (isCborTag(current)) {

      if (isTag258(current.tag)) { return true }

      pending.push(current.value)
    }
    else if (Array.isArray(current)) {

      if (isTag258((current as CborArray<CborValue>).tag)) { return true }

      for (const item of current) pending.push(item as CborValue)
    }
  }

  return false
}

const getWitnessList         = (
  value:                      CborValue | undefined
) => {

  const list                 = isCborTag(value)
    ? value.value
    : value

  return Array.isArray(list)
    ? list as CborArray<CborValue>
    : undefined
}

const wrapWitnessList        = (
  list:                       CborArray<CborValue>,
  target:                     CborValue | undefined,
  useTag258:                  boolean
): CborValue => {

  const tag                  = isCborTag(target)
    ? target.tag
    : useTag258
      ? CBOR_TAG.TAG_258
      : undefined

  if (!tag)                  { return list }

  const tagged               = createCborTag(list, tag) as CborTag<CborArray<CborValue>>

  if (isCborTag(target) && target.additionalInfo !== undefined) {

    tagged.additionalInfo    = target.additionalInfo
  }

  return tagged
}

const mergeWitnessList       = (
  target:                     CborValue | undefined,
  source:                     CborValue | undefined,
  useTag258:                  boolean
): {
  changed:                    boolean
  value:                      CborValue | undefined
} => {

  const sourceList           = getWitnessList(source)
  const targetList           = getWitnessList(target)

  if (!sourceList || sourceList.length === 0) {

    return {
      changed:               false,
      value:                 target
    }
  }

  if (!targetList || targetList.length === 0) {

    return {
      changed:               true,
      value:                 wrapWitnessList(sourceList, target, useTag258)
    }
  }

  const merged               = createCborArray<CborValue>()

  updateEncodingInfo(merged, targetList)

  const seen                 = new Set<string>()
  let changed                = false

  for (const item of targetList) {

    const key                = getListItemKey(item as CborValue)

    if (seen.has(key))       { continue }

    seen.add(key)
    merged.push(item as CborValue)
  }

  for (const item of sourceList) {

    const key                = getListItemKey(item as CborValue)

    if (seen.has(key))       { continue }

    changed                  = true
    seen.add(key)
    merged.push(item as CborValue)
  }

  return {
    changed,
    value:                   changed
      ? wrapWitnessList(merged, target, useTag258)
      : target
  }
}

const insertMapEntry         = (
  map:                        CborMap<CborValue, CborValue>,
  key:                        CborNumber,
  value:                      CborValue
) => {

  const entry: [ CborValue, CborValue ] = [ key, value ]
  const nextIndex           = map.findIndex(item =>
    Array.isArray(item) &&
    typeof (item[0] as CborNumber)?.gt === 'function' &&
    (item[0] as CborNumber).gt(key)
  )

  if (nextIndex < 0)          { map.push(entry); return }

  map.splice(nextIndex, 0, entry)
}

const mergeWitnessSetEntry   = (
  target:                     CborMap<CborValue, CborValue>,
  source:                     CborMap<CborValue, CborValue>,
  key:                        CborNumber,
  useTag258:                  boolean
) => {

  const sourceIndex          = findMapEntryIndex(source, key)

  if (sourceIndex < 0)        { return false }

  const sourceValue          = source[sourceIndex]?.[1]

  if (!sourceValue)           { return false }

  const targetIndex          = findMapEntryIndex(target, key)

  if (targetIndex < 0) {

    const witnessList        = getWitnessList(sourceValue)

    if (!witnessList || witnessList.length === 0) { return false }

    insertMapEntry(target, key, wrapWitnessList(witnessList, undefined, useTag258))

    return true
  }

  const merged               = mergeWitnessList(target[targetIndex]![1], sourceValue, useTag258)

  if (!merged.changed)       { return false }

  target[targetIndex]![1]     = merged.value!

  return true
}

export const mergeTransactionWitnessSetIntoTransactionCbor = (
  txCbor:                     CborHex,
  witnessSet:                 TransactionWitnessSet
): CborHex => {

  const tx                    = decodeCbor(txCbor, { trackPositions: true })

  if (!Array.isArray(tx) || tx.length < 3) {

    throw new Error('Invalid transaction CBOR')
  }

  const targetWitnessSet      = tx[1]

  if (!isCborMap(targetWitnessSet)) {

    throw new Error('Invalid transaction CBOR: expected witness set map')
  }

  const sourceWitnessSet      = encodeTransactionWitnessSet(witnessSet) as EncodedTransactionWitnessSet
  const useTag258             = hasTag258(tx as CborValue)
  const hasVKeyChange         = mergeWitnessSetEntry(targetWitnessSet, sourceWitnessSet as CborMap<CborValue, CborValue>, WITNESS_SET_MAP_KEY.VKEY_WITNESS, useTag258)
  const hasBootstrapChange    = mergeWitnessSetEntry(targetWitnessSet, sourceWitnessSet as CborMap<CborValue, CborValue>, WITNESS_SET_MAP_KEY.BOOTSTRAP_WITNESS, useTag258)

  if (!hasVKeyChange && !hasBootstrapChange) { return txCbor }

  // Only replace the witness map. Re-encoding the body can normalize legal CBOR
  // representations and invalidate existing parent or child signatures.
  const original             = getCborBytes(tx, 'Transaction')
  const witnessBytes         = getCborBytes(targetWitnessSet, 'Witness set')
  const offset               = witnessBytes.byteOffset - original.byteOffset

  return Buffer.concat([
    original.subarray(0, offset),
    encodeCborBuffer(targetWitnessSet),
    original.subarray(offset + witnessBytes.length),
  ]).toString('hex')
}

// export const decodeVKeyWitnessCbor = (
//   vKeyWitnessHex:             CborHex
// ): VKeyWitness => {
//
//   return decodeVKeyWitness(decodeCbor(vKeyWitnessHex) as EncodedVKeyWitness)
// }
//
// export const createVKeyWitnessFromHex = (
//   vKeyHex:                    string,
//   signatureHex:               string
// ): VKeyWitness => {
//
//   return createVKeyWitness(vKeyHex, signatureHex)
// }
//
// // TODO: necessary?
// export const mergeTransactionWitnessSetsByVKey = (
//   targetWitnessSet:           TransactionWitnessSet,
//   sourceWitnessSet:           TransactionWitnessSet
// ): TransactionWitnessSet => {
//
//   const mergedWitnessSet      = {
//     ...sourceWitnessSet,
//     ...targetWitnessSet,
//   } as TransactionWitnessSet
//
//   const targetVKeys           = [ ...(targetWitnessSet.vKeyWitness ?? []) ]
//   const sourceVKeys           = [ ...(sourceWitnessSet.vKeyWitness ?? []) ]
//   const mergedVKeys           = mergeVKeyWitnessListsByVKey(targetVKeys, sourceVKeys)
//
//   if (mergedVKeys.length > 0) {
//
//     mergedWitnessSet.vKeyWitness = mergedVKeys as any
//
//   } else {
//
//     delete mergedWitnessSet.vKeyWitness
//   }
//
//   mergedWitnessSet.isMap      = true
//
//   return mergedWitnessSet
// }

// // TODO: necessary?
// export const addVKeyWitnessHexToWitnessSetCbor = (
//   vKeyWitnessHex:             CborHex,
//   witnessSetHex?:             CborHex | null
// ): CborHex => {
//
//   const witnessSet            = decodeTransactionWitnessSetCbor(witnessSetHex)
//   const witness               = decodeVKeyWitnessCbor(vKeyWitnessHex)
//   const sourceWitnessSet      = createTransactionWitnessSet()
//
//   sourceWitnessSet.vKeyWitness = createCborArray<VKeyWitness>()
//   sourceWitnessSet.vKeyWitness.push(witness)
//
//   return encodeTransactionWitnessSetCbor(mergeTransactionWitnessSetsByVKey(witnessSet, sourceWitnessSet))
// }
//
// // TODO: necessary?
// export const addVKeyWitnessToWitnessSetCbor = (
//   witness:                    VKeyWitness,
//   witnessSetHex?:             CborHex | null
// ): CborHex => {
//
//   const witnessSet            = decodeTransactionWitnessSetCbor(witnessSetHex)
//   const sourceWitnessSet      = createTransactionWitnessSet()
//
//   sourceWitnessSet.vKeyWitness = createCborArray<VKeyWitness>()
//   sourceWitnessSet.vKeyWitness.push(witness)
//
//   return encodeTransactionWitnessSetCbor(mergeTransactionWitnessSetsByVKey(witnessSet, sourceWitnessSet))
// }
//
// // TODO: necessary?
// export const mergeTransactionWitnessSetCborByVKey = (
//   targetWitnessSetHex?:       CborHex | null,
//   sourceWitnessSetHex?:       CborHex | null
// ): CborHex => {
//
//   const targetWitnessSet      = decodeTransactionWitnessSetCbor(targetWitnessSetHex)
//   const sourceWitnessSet      = decodeTransactionWitnessSetCbor(sourceWitnessSetHex)
//
//   return encodeTransactionWitnessSetCbor(mergeTransactionWitnessSetsByVKey(targetWitnessSet, sourceWitnessSet))
// }

// export const getTxWitnessSetCborFromTransactionCbor = (
//   txCbor:                     CborHex
// ): CborHex | null => {
//
//   return encodeCbor(getTxArrayItems(txCbor)[1] as CborValue)
// }
//
// // TODO: necessary?
// export const replaceTransactionWitnessSetCbor = (
//   txCbor:                     CborHex,
//   witnessSetHex:              CborHex
// ): CborHex => {
//
//   const tx                    = getTxArrayItems(txCbor)
//
//   tx[1]                       = decodeCbor(witnessSetHex)
//
//   return encodeCbor(tx)
// }
//
// // TODO: necessary?
// export const getTxWithUpdatedWitnessSetBuffer = (
//   txCbor:                     CborHex,
//   witnessSetHex:              CborHex
// ): Buffer => {
//
//   const tx                    = getTxArrayItems(txCbor)
//
//   tx[1]                       = decodeCbor(witnessSetHex)
//
//   return encodeCborBuffer(tx)
// }
//
// // TODO: necessary?
// export const mergeVKeyWitnessesIntoTransactionCbor = (
//   txCbor:                     CborHex,
//   sourceWitnessSetHex:        CborHex
// ): CborHex => {
//
//   const targetWitnessSetHex   = getTxWitnessSetCborFromTransactionCbor(txCbor)
//
//   return replaceTransactionWitnessSetCbor(
//     txCbor,
//     mergeTransactionWitnessSetCborByVKey(targetWitnessSetHex, sourceWitnessSetHex)
//   )
// }
