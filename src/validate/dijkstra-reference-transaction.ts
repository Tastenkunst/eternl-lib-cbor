import {
  type CborValue,
  isCborByteString,
  isCborNumber,
}                             from '../lib'
import { conwayPlutusData }   from './conway-data'
import {
  referenceAuxiliary,
  referenceGovernance         as governance,
  referencePrimitives         as primitive,
  referenceScripts,
}                             from './dijkstra-reference-common'
import {
  array,
  bytes,
  check,
  credential,
  fields,
  map,
  set,
  uint,
}                             from './dijkstra-value'

export const referenceBalance = (value: CborValue, position: string): void => {

  if (isCborNumber(value)) { uint(value, position); return }

  const pair                  = array(value, position, 2)

  check(pair[0] !== null || pair[1] !== null, position, 'Balance interval must have a bound')

  for (const bound of pair) { if (bound !== null) { uint(bound, position) } }
}

export const referenceBalances = (value: CborValue, position: string): void => {

  for (const [account, interval] of map(value, position, true)) {

    credential(account, `${position}.credential`)
    referenceBalance(interval, `${position}.interval`)
  }
}

export const referenceBody    = (value: CborValue, position: string, child = false): void => {

  const common                = [0, 1, 3, 4, 5, 7, 8, 9, 11, 14, 15, 18, 19, 20, 21, 22, 24, 25, 26]
  const allowed               = child ? common : [...common, 2, 13, 16, 17, 23, 27]

  for (const [key, item] of fields(value, position, allowed, child ? [0, 1] : [0, 1, 2])) {

    const path                = `${position}.${key}`

    if ([0, 13, 18].includes(key)) {

      for (const input of set(item, path, key !== 0)) { primitive.transaction_input(input, path) }
    }

    else if (key === 1) { for (const output of array(item, path)) { referenceScripts.output(output, path) } }
    else if (key === 4) { governance.certificates(item, path) }
    else if (key === 5 || key === 25) { governance.withdrawals(item, path) }
    else if (key === 7 || key === 11) { bytes(item, path, 32) }
    else if (key === 9) { primitive.mint(item, path) }

    else if (key === 14) {

      const guards            = set(item, path)
      const legacyHashes      = Buffer.isBuffer(guards[0]) || isCborByteString(guards[0])

      for (const guard of guards) {

        if (legacyHashes) { bytes(guard, path, 28) }
        else { credential(guard, path) }
      }
    }

    else if (key === 15) { primitive.network_id(item, path) }
    else if (key === 16) { referenceScripts.output(item, path) }
    else if (key === 19) { governance.votes(item, path) }
    else if (key === 20) { governance.proposals(item, path) }
    else if (key === 22) { primitive.positive_coin(item, path) }

    else if (key === 23) {

      for (const transaction of set(item, path)) { referenceTransaction(transaction, path, true) }
    }

    else if (key === 24) {

      for (const [guard, datum] of map(item, path, true)) {

        credential(guard, path)

        if (datum !== null) { conwayPlutusData(datum, path) }
      }
    }

    else if (key === 26 || key === 27) { referenceBalances(item, path) }
    else { uint(item, path) }
  }
}

export const referenceTransaction = (value: CborValue, position: string, child = false): void => {

  const items                 = array(value, position)

  check(items.length === 3 || (!child && items.length === 4), position, 'Incorrect transaction length')
  referenceBody(items[0], `${position}.body`, child)
  referenceScripts.witnessSet(items[1], `${position}.witnesses`)

  if (items.length === 4) { check(items[2] === true, position, 'Legacy validity flag must be true') }

  const auxiliary             = items[items.length - 1]

  if (auxiliary !== null) { referenceAuxiliary.auxiliaryData(auxiliary, `${position}.auxiliary`) }
}
