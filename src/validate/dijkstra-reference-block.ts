import { type CborValue }     from '../lib'
import {
  referencePrimitives,
}                             from './dijkstra-reference-common'
import {
  referenceTransaction,
}                             from './dijkstra-reference-transaction'
import {
  array,
  bytes,
  check,
  maxUint16,
  maxUint32,
  set,
  uint,
}                             from './dijkstra-value'

export const referenceOperationalCert = (value: CborValue, position: string): void => {

  const items                 = array(value, position, 4)

  bytes(items[0], `${position}.key`, 32)
  uint(items[1], `${position}.sequence`)
  uint(items[2], `${position}.period`)
  bytes(items[3], `${position}.signature`, 64)
}

export const referenceAnnouncement = (value: CborValue, position: string): void => {

  const pair                  = array(value, position, 2)

  bytes(pair[0], `${position}.hash`, 32)
  uint(pair[1], `${position}.size`, maxUint32)
}

export const referenceHeaderBody = (value: CborValue, position: string): void => {

  const items                 = array(value, position, 12)

  uint(items[0], `${position}.blockNo`)
  uint(items[1], `${position}.slot`)

  if (items[2] !== null) { bytes(items[2], `${position}.previous`, 32) }

  bytes(items[3], `${position}.issuer`, 32)
  bytes(items[4], `${position}.vrfKey`, 32)

  const vrf                   = array(items[5], `${position}.vrf`, 2)

  bytes(vrf[0], `${position}.vrf.output`, 64)
  bytes(vrf[1], `${position}.vrf.proof`, 80)
  uint(items[6], `${position}.bodySize`, maxUint32)
  bytes(items[7], `${position}.bodyHash`, 32)
  referenceOperationalCert(items[8], `${position}.operationalCert`)
  referencePrimitives.protocol_version(items[9], `${position}.version`)
  check(typeof items[10] === 'boolean', `${position}.containsCertificate`, 'Expected boolean')

  if (items[11] !== null) { referenceAnnouncement(items[11], `${position}.announcement`) }
}

export const referenceHeader  = (value: CborValue, position: string): void => {

  const pair                  = array(value, position, 2)

  referenceHeaderBody(pair[0], `${position}.body`)
  bytes(pair[1], `${position}.signature`, 448)
}

export const referenceBlockBody = (value: CborValue, position: string): void => {

  const items                 = array(value, position, 4)
  const transactions          = array(items[1], `${position}.transactions`)

  for (const transaction of transactions) {

    array(transaction, position, 3)
    referenceTransaction(transaction, `${position}.transaction`)
  }

  if (items[0] !== null) {

    for (const index of set(items[0], `${position}.invalid`)) {

      check(uint(index, position, maxUint16) < BigInt(transactions.length), position, 'Invalid transaction index out of bounds')
    }
  }

  if (items[2] !== null) {

    const certificate         = array(items[2], `${position}.leios`, 2)

    bytes(certificate[0], `${position}.leios.signers`, undefined, 8192)
    bytes(certificate[1], `${position}.leios.signature`, 48)
  }

  if (items[3] !== null) { bytes(items[3], `${position}.peras`) }
}

export const referenceBlock   = (value: CborValue, position: string): void => {

  const pair                  = array(value, position, 2)

  referenceHeader(pair[0], `${position}.header`)
  referenceBlockBody(pair[1], `${position}.body`)
}
