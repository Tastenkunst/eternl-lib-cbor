import {
  type CborValue,
  isCborTextString,
  isIndefinite,
}                             from '../lib'
import {
  certificateIdentity,
}                             from './dijkstra-ledger'
import {
  array,
  check,
  fields,
  map,
  maxUint16,
  maxUint32,
  set,
  text                        as checkText,
  uint,
  unique,
}                             from './dijkstra-value'
import {
  createLedgerPrimitives,
}                             from './ledger-primitives'
import {
  type LedgerValidationPolicy,
}                             from './ledger-validation-policy'

export const createLedgerGovernance = (
  policy: LedgerValidationPolicy,
  primitive: ReturnType<typeof createLedgerPrimitives>,
) => {

  const { bytes, credential } = policy

  const text                  = (value: CborValue, position: string): void => {

    check(policy.dijkstra || !isCborTextString(value), position, 'Expected definite text')
    checkText(value, position, 128)
  }

  const rewardAccount         = (value: CborValue, position: string): void => {

    const account             = bytes(value, position, 29)

    check((account[0]! >>> 4 === 14 || account[0]! >>> 4 === 15) && (account[0]! & 15) <= 1, position, 'Invalid reward-account header')
  }

  const poolMetadata          = (value: CborValue, position: string): void => {

    const pair                = array(value, position, 2)

    text(pair[0], `${position}.url`)
    bytes(pair[1], `${position}.hash`)
  }

  const dRep                  = (value: CborValue, position: string): void => {

    const items               = array(value, position)
    const kind                = uint(items[0], `${position}.type`, 3n)

    array(items, position, kind < 2n ? 2 : 1)

    if (kind < 2n) { bytes(items[1], `${position}.hash`, 28) }
  }

  const relay                 = (value: CborValue, position: string): void => {

    const items               = array(value, position)
    const kind                = uint(items[0], `${position}.type`, 2n)

    array(items, position, kind === 0n ? 4 : kind === 1n ? 3 : 2)

    if (kind !== 2n && items[1] !== null) { uint(items[1], `${position}.port`, maxUint16) }

    if (kind === 0n) {

      if (items[2] !== null) { bytes(items[2], `${position}.ipv4`, 4) }
      if (items[3] !== null) { bytes(items[3], `${position}.ipv6`, 16) }
    }

    else { text(items[kind === 1n ? 2 : 1], `${position}.dns`) }
  }

  const certificate           = (value: CborValue, position: string): void => {

    const items               = array(value, position)
    const kind                = Number(uint(items[0], `${position}.type`, 18n))

    check(kind !== 5 && kind !== 6 && (!policy.dijkstra || kind >= 2), position, 'Certificate is not supported in this era')

    if (kind === 3) {

      check(items.length === 10 || (policy.dijkstra && items.length === 11), position, 'Incorrect pool registration length')
      bytes(items[1], `${position}.pool`, 28)
      bytes(items[2], `${position}.vrf`, 32)
      const offset            = items.length === 11 ? 1 : 0

      if (offset && items[3] !== null) {

        const bls             = array(items[3], `${position}.bls`, 2)

        bytes(bls[0], `${position}.bls.key`, 96)
        bytes(bls[1], `${position}.bls.proof`, 48)
      }

      uint(items[3 + offset], `${position}.pledge`)
      uint(items[4 + offset], `${position}.cost`)
      primitive.unit_interval(items[5 + offset], `${position}.margin`)
      rewardAccount(items[6 + offset], `${position}.account`)

      for (const owner of set(items[7 + offset], `${position}.owners`, false)) { bytes(owner, `${position}.owner`, 28) }
      for (const item of array(items[8 + offset], `${position}.relays`)) { relay(item, `${position}.relay`) }

      if (items[9 + offset] !== null) { poolMetadata(items[9 + offset], `${position}.metadata`) }

      return
    }

    array(items, position, kind < 2 ? 2 : kind === 13 ? 5 : [10, 11, 12, 16].includes(kind) ? 4 : 3)

    if (kind === 4) {

      bytes(items[1], `${position}.pool`, 28)
      uint(items[2], `${position}.epoch`)
      return
    }

    credential(items[1], `${position}.credential`)

    if ([2, 10, 11, 13].includes(kind)) { bytes(items[2], `${position}.pool`, 28) }
    if ([7, 8, 16, 17].includes(kind)) { uint(items[2], `${position}.coin`) }
    if ([9, 12].includes(kind)) { dRep(items[2], `${position}.drep`) }
    if ([10, 13].includes(kind)) { dRep(items[3], `${position}.drep`) }
    if ([11, 12, 13].includes(kind)) { uint(items[kind === 13 ? 4 : 3], `${position}.deposit`) }
    if (kind === 14) { credential(items[2], `${position}.hotCredential`) }
    if ([15, 16, 18].includes(kind)) {

      const anchor            = items[kind === 16 ? 3 : 2]

      if (anchor !== null) { primitive.anchor(anchor, `${position}.anchor`) }
    }
  }

  const certificates          = (value: CborValue, position: string): void => {

    const items               = set(value, position, true, false)

    for (const item of items) { certificate(item, position) }

    unique(items, position, certificateIdentity)
  }

  const withdrawals           = (value: CborValue, position: string, nonempty = true): void => {

    for (const [account, coin] of map(value, position, nonempty)) {

      rewardAccount(account, `${position}.account`)
      uint(coin, `${position}.coin`)
    }
  }

  const rationalTuple         = (value: CborValue, position: string, length: number, unit: boolean): void => {

    const items               = array(value, position, length)

    if (length === 2) { check(policy.dijkstra || !isIndefinite(items), position, 'Expected definite price tuple') }

    for (const item of items) { (unit ? primitive.unit_interval : primitive.nonnegative_interval)(item, position) }
  }

  const protocolParameters    = (value: CborValue, position: string): void => {

    const allowed             = Array.from({ length: policy.dijkstra ? 40 : 34 }, (_, key) => key).filter(key => key < 12 || key > 15)

    for (const [key, item] of fields(value, position, allowed)) {

      const path              = `${position}.${key}`

      if ([4, 8, 23, 24, 27].includes(key)) { uint(item, path, maxUint16) }

      else if ([2, 3, 7, 22, 28, 29, 32].includes(key)) { uint(item, path, maxUint32) }

      else if ([9, 33].includes(key)) { primitive.nonnegative_interval(item, path) }

      else if ([10, 11].includes(key)) { primitive.unit_interval(item, path) }

      else if ([20, 21].includes(key)) { primitive.ex_units(item, path) }

      else if (key === 18) { primitive.cost_models(item, path) }

      else if ([19, 25, 26].includes(key)) { rationalTuple(item, path, key === 19 ? 2 : key === 25 ? 5 : 10, key !== 19) }

      else if (key === 34 || key === 35) { uint(item, path, maxUint32) }

      else if (key === 36) { check(uint(item, path, maxUint32) > 0n, path, 'Expected positive stride') }

      else if (key === 37) { policy.rational(item, path, 'positive') }

      else if (key === 38) { if (item !== null) { primitive.nonnegative_interval(item, path) } }

      else if (key === 39) { primitive.unit_interval(item, path) }

      else { uint(item, path) }
    }
  }

  const nullableHash          = (value: CborValue, position: string): void => {

    if (value !== null) { bytes(value, position, 28) }
  }

  const constitution          = (value: CborValue, position: string): void => {

    const pair                = array(value, position, 2)

    check(policy.dijkstra || !isIndefinite(pair), position, 'Expected definite constitution')
    primitive.anchor(pair[0], `${position}.anchor`)
    nullableHash(pair[1], `${position}.scriptHash`)
  }

  const govAction             = (value: CborValue, position: string): void => {

    const items               = array(value, position)
    const kind                = Number(uint(items[0], `${position}.type`, 6n))

    array(items, position, [4, 3, 3, 2, 5, 3, 1][kind]!)

    if (kind !== 2 && kind !== 6 && items[1] !== null) { primitive.gov_action_id(items[1], `${position}.previous`) }

    if (kind === 0) {

      protocolParameters(items[2], `${position}.parameters`)
      nullableHash(items[3], `${position}.guardrails`)
    }

    else if (kind === 1) { primitive.protocol_version(items[2], `${position}.version`) }

    else if (kind === 2) {

      withdrawals(items[1], `${position}.withdrawals`, false)
      nullableHash(items[2], `${position}.guardrails`)
    }

    else if (kind === 4) {

      for (const member of set(items[2], `${position}.remove`, false)) { credential(member, `${position}.member`) }
      for (const [member, epoch] of map(items[3], `${position}.add`)) {

        credential(member, `${position}.member`)
        uint(epoch, `${position}.epoch`)
      }

      primitive.unit_interval(items[4], `${position}.quorum`)
    }

    else if (kind === 5) { constitution(items[2], `${position}.constitution`) }
  }

  const voter                 = (value: CborValue, position: string): void => {

    const pair                = array(value, position, 2)

    uint(pair[0], `${position}.type`, 4n)
    bytes(pair[1], `${position}.credential`, 28)
  }

  const votingProcedure       = (value: CborValue, position: string): void => {

    const pair                = array(value, position, 2)

    check(policy.dijkstra || !isIndefinite(pair), position, 'Expected definite voting procedure')
    uint(pair[0], `${position}.vote`, 2n)

    if (pair[1] !== null) { primitive.anchor(pair[1], `${position}.anchor`) }
  }

  const votes                 = (value: CborValue, position: string): void => {

    for (const [voterKey, actions] of map(value, position, true)) {

      voter(voterKey, `${position}.voter`)

      for (const [id, vote] of map(actions, `${position}.actions`, true)) {

        primitive.gov_action_id(id, `${position}.id`)
        votingProcedure(vote, `${position}.vote`)
      }
    }
  }

  const proposal              = (value: CborValue, position: string): void => {

    const items               = array(value, position, 4)

    check(policy.dijkstra || !isIndefinite(items), position, 'Expected definite proposal')
    uint(items[0], `${position}.deposit`)
    rewardAccount(items[1], `${position}.account`)
    govAction(items[2], `${position}.action`)
    primitive.anchor(items[3], `${position}.anchor`)
  }

  const proposals             = (value: CborValue, position: string): void => {

    for (const item of set(value, position)) { proposal(item, position) }
  }

  return {
    text,
    rewardAccount,
    poolMetadata,
    dRep,
    relay,
    certificate,
    certificates,
    withdrawals,
    rationalTuple,
    protocolParameters,
    constitution,
    govAction,
    voter,
    votingProcedure,
    votes,
    proposal,
    proposals,
  }
}
