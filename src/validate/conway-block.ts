import {
  type CborValue,
  isIndefinite,
}                             from '../lib'
import {
  conwayAuxiliaryData,
}                             from './conway-metadata'
import {
  conwayPrimitives            as primitive,
}                             from './conway-primitives'
import {
  conwayBody,
  conwayWitnessSet,
}                             from './conway-transaction'
import {
  conwayBytes                 as bytes,
}                             from './conway-value'
import {
  array,
  check,
  map,
  maxUint16,
  maxUint32,
  uint,
}                             from './dijkstra-value'

export const conwayOperationalCert = (value: CborValue, position: string): void => {

  const items                 = array(value, position, 4)

  bytes(items[0], `${position}.key`, 32)
  uint(items[1], `${position}.sequence`)
  uint(items[2], `${position}.period`)
  bytes(items[3], `${position}.signature`, 64)
}

export const conwayHeaderBody = (value: CborValue, position: string): void => {

  const items                 = array(value, position, 10)

  uint(items[0], `${position}.blockNo`)
  uint(items[1], `${position}.slot`)

  if (items[2] !== null) { bytes(items[2], `${position}.previous`, 32) }

  bytes(items[3], `${position}.issuer`, 32)
  bytes(items[4], `${position}.vrfKey`, 32)

  const vrf                   = array(items[5], `${position}.vrf`, 2)

  check(!isIndefinite(vrf), position, 'Expected definite VRF result')
  bytes(vrf[0], `${position}.vrf.output`)
  bytes(vrf[1], `${position}.vrf.proof`, 80)
  uint(items[6], `${position}.bodySize`, maxUint32)
  bytes(items[7], `${position}.bodyHash`, 32)
  conwayOperationalCert(items[8], `${position}.operationalCert`)
  primitive.protocol_version(items[9], `${position}.version`)
}

export const conwayHeader     = (value: CborValue, position: string): void => {

  const pair                  = array(value, position, 2)

  conwayHeaderBody(pair[0], `${position}.body`)
  bytes(pair[1], `${position}.signature`, 448)
}

export const conwayBlock      = (value: CborValue, position: string): void => {

  const items                 = array(value, position, 5)

  conwayHeader(items[0], `${position}.header`)

  const bodies                = array(items[1], `${position}.bodies`)
  const witnesses             = array(items[2], `${position}.witnesses`)

  check(bodies.length === witnesses.length, position, 'Body/witness counts differ')

  for (const body of bodies) { conwayBody(body, `${position}.body`) }
  for (const witness of witnesses) { conwayWitnessSet(witness, `${position}.witness`) }
  for (const [index, auxiliary] of map(items[3], `${position}.auxiliary`)) {

    check(uint(index, position, maxUint16) < BigInt(bodies.length), position, 'Auxiliary index out of bounds')
    conwayAuxiliaryData(auxiliary, `${position}.auxiliary`)
  }

  const invalid               = array(items[4], `${position}.invalid`)

  let previous                = -1n

  for (const index of invalid) {

    const number              = uint(index, position, maxUint16)

    check(number > previous && number < BigInt(bodies.length), position, 'Invalid transaction indices must be increasing and in bounds')
    previous                  = number
  }
}
