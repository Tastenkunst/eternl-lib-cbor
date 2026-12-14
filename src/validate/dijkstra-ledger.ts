import {
  type CborValue,
  isCborTag,
}                             from '../lib'
import {
  array,
  bytes,
  check,
  credential,
  exUnits,
  fields,
  identity,
  integer,
  map,
  maxInt64,
  maxUint16,
  maxUint32,
  rational,
  rewardAccount,
  set,
  text,
  uint,
  unique,
}                             from './dijkstra-value'

// These nested collections are ledger Sets, so tag presence and order do not
// distinguish otherwise equal certificates or proposals.
const setIdentity             = (value: CborValue): CborValue =>
  ((isCborTag(value) ? value.value : value) as CborValue[]).map(identity).sort()

export const certificateIdentity = (value: CborValue): string => {

  const items                 = value as CborValue[]

  if (Number(items[0]) !== 3) {

    return identity(value)
  }

  const normalized            = [...items]

  if (normalized.length === 10) {

    normalized.splice(3, 0, null)
  }

  normalized[8]               = setIdentity(normalized[8])

  return identity(normalized)
}

const proposalIdentity        = (value: CborValue): string => {

  const items                 = value as CborValue[]
  const action                = items[2] as CborValue[]

  if (Number(action[0]) !== 4) {

    return identity(value)
  }

  const normalized            = [...action]

  normalized[2]               = setIdentity(action[2])

  return identity([items[0], items[1], normalized, items[3]])
}

const nullableHash            = (value: CborValue, position: string): void => {

  if (value !== null) {

    bytes(value, position, 28)
  }
}

export const anchor           = (value: CborValue, position: string, nullable = false): void => {

  if (nullable && value === null) {

    return
  }

  const pair                  = array(value, position, 2)

  text(pair[0], `${position}.url`, 128)
  bytes(pair[1], `${position}.hash`, 32)
}

export const withdrawals      = (value: CborValue, position: string, nonempty = true): void => {

  for (const [index, [account, coin]] of map(value, position, nonempty).entries()) {

    rewardAccount(account, `${position}[${index}].account`)
    uint(coin, `${position}[${index}].coin`)
  }
}

const drep                    = (value: CborValue, position: string): void => {

  const items                 = array(value, position)
  const type                  = uint(items[0], `${position}.type`, 3n)

  array(items, position, type < 2n ? 2 : 1)

  if (type < 2n) {

    bytes(items[1], `${position}.hash`, 28)
  }
}

const relay                   = (value: CborValue, position: string): void => {

  const items                 = array(value, position)
  const type                  = uint(items[0], `${position}.type`, 2n)

  array(items, position, type === 0n ? 4 : type === 1n ? 3 : 2)

  if (type !== 2n && items[1] !== null) {

    uint(items[1], `${position}.port`, maxUint16)
  }

  if (type === 0n) {

    if (items[2] !== null) {

      bytes(items[2], `${position}.ipv4`, 4)
    }

    if (items[3] !== null) {

      bytes(items[3], `${position}.ipv6`, 16)
    }
  }

  else {

    text(items[type === 1n ? 2 : 1], `${position}.dns`, 128)
  }
}

export const certificate      = (value: CborValue, position: string): void => {

  const items                 = array(value, position)
  const type                  = Number(uint(items[0], `${position}.type`, 18n))

  check(
    [2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].includes(type),
    position,
    'Certificate is not supported in Dijkstra',
  )

  if (type === 3) {

    check(items.length === 10 || items.length === 11, position, 'Incorrect pool registration length')
    bytes(items[1], `${position}.operator`, 28)
    bytes(items[2], `${position}.vrfKeyHash`, 32)

    const extra               = items.length === 11 ? 1 : 0

    if (extra && items[3] !== null) {

      const bls               = array(items[3], `${position}.bls`, 2)

      const key               = bytes(bls[0], `${position}.bls.key`)

      // Retain prototype transaction fixtures alongside w49's uncompressed
      // key/PoP pair; never accept a mixed pair of the two representations.
      check(key.length === 96 || key.length === 192, `${position}.bls.key`, 'Incorrect BLS key length')
      bytes(bls[1], `${position}.bls.proof`, key.length / 2)
    }

    uint(items[3 + extra], `${position}.pledge`)
    uint(items[4 + extra], `${position}.cost`)
    rational(items[5 + extra], `${position}.margin`, 'unit')
    rewardAccount(items[6 + extra], `${position}.rewardAccount`)

    for (const owner of set(items[7 + extra], `${position}.owners`, false)) {

      bytes(owner, `${position}.owner`, 28)
    }
    for (const [index, item] of array(items[8 + extra], `${position}.relays`).entries()) {

      relay(item, `${position}.relays[${index}]`)
    }

    if (items[9 + extra] !== null) {

      const metadata          = array(items[9 + extra], `${position}.metadata`, 2)

      text(metadata[0], `${position}.metadata.url`, 128)
      bytes(metadata[1], `${position}.metadata.hash`)
    }

    return
  }

  array(items, position, type === 13 ? 5 : [10, 11, 12, 16].includes(type) ? 4 : 3)

  if (type === 4) {

    bytes(items[1], `${position}.pool`, 28)
    uint(items[2], `${position}.epoch`)

    return
  }

  credential(items[1], `${position}.credential`)

  if ([2, 10, 11, 13].includes(type)) {

    bytes(items[2], `${position}.pool`, 28)
  }

  if ([7, 8, 16, 17].includes(type)) {

    uint(items[2], `${position}.coin`)
  }

  if ([9, 12].includes(type)) {

    drep(items[2], `${position}.drep`)
  }

  if ([10, 13].includes(type)) {

    drep(items[3], `${position}.drep`)
  }

  if ([11, 12, 13].includes(type)) {

    uint(items[type === 13 ? 4 : 3], `${position}.deposit`)
  }

  if (type === 14) {

    credential(items[2], `${position}.hotCredential`)
  }

  if ([15, 16, 18].includes(type)) {

    anchor(items[type === 16 ? 3 : 2], `${position}.anchor`, true)
  }
}

export const protocolParameters = (value: CborValue, position: string): void => {

  const allowed               = Array.from({ length: 57 }, (_, key) => key).filter((key) => key < 12 || key > 15)

  for (const [key, item] of fields(value, position, allowed)) {

    const path                = `${position}.${key}`

    if ((key === 38 || key === 53) && item === null) {

      continue
    }

    if ([4, 8, 23, 24, 27, 43, 51, 52].includes(key)) {

      uint(item, path, maxUint16)
    }

    else if ([2, 3, 7, 22, 28, 29, 32, 34, 35, 40, 41, 42, 45, 46, 48, 49, 53].includes(key)) {

      uint(item, path, maxUint32)
    }

    else if (key === 36) {

      check(uint(item, path, maxUint32) > 0n, path, 'Expected positive stride')
    }

    else if ([9, 33, 38].includes(key)) {

      rational(item, path, 'nonnegative')
    }

    else if ([10, 11, 39, 44, 54].includes(key)) {

      rational(item, path, 'unit')
    }

    else if ([37, 50].includes(key)) {

      rational(item, path, 'positive')
    }

    else if ([20, 21, 47].includes(key)) {

      exUnits(item, path)
    }

    else if (key === 18) {

      for (const [language, costs] of map(item, path)) {

        uint(language, `${path}.language`, 255n)

        for (const [index, cost] of array(costs, path).entries()) {

          integer(cost, `${path}[${index}]`, -0x8000000000000000n, maxInt64)
        }
      }
    }

    else if (key === 19 || key === 25 || key === 26) {

      const entries           = array(item, path, key === 19 ? 2 : key === 25 ? 5 : 10)

      for (const [index, interval] of entries.entries()) {

        rational(interval, `${path}[${index}]`, key === 19 ? 'nonnegative' : 'unit')
      }
    }

    else {

      uint(item, path)
    }
  }
}

const govActionId             = (value: CborValue, position: string, nullable = true): void => {

  if (nullable && value === null) {

    return
  }

  const pair                  = array(value, position, 2)

  bytes(pair[0], `${position}.txId`, 32)
  uint(pair[1], `${position}.index`, maxUint16)
}

export const govAction        = (value: CborValue, position: string): void => {

  const items                 = array(value, position)
  const type                  = Number(uint(items[0], `${position}.type`, 6n))

  array(items, position, [4, 3, 3, 2, 5, 3, 1][type]!)

  if (type !== 2 && type !== 6) {

    govActionId(items[1], `${position}.previous`)
  }

  if (type === 0) {

    protocolParameters(items[2], `${position}.parameters`)
    nullableHash(items[3], `${position}.guardrails`)
  }

  else if (type === 1) {

    const pair                = array(items[2], `${position}.version`, 2)

    uint(pair[0], `${position}.version.major`, 13n)
    uint(pair[1], `${position}.version.minor`, maxUint32)
  }

  else if (type === 2) {

    withdrawals(items[1], `${position}.withdrawals`, false)
    nullableHash(items[2], `${position}.guardrails`)
  }

  else if (type === 4) {

    for (const member of set(items[2], `${position}.remove`, false)) {

      credential(member, `${position}.remove`)
    }

    for (const [member, epoch] of map(items[3], `${position}.add`)) {

      credential(member, `${position}.add.credential`)
      uint(epoch, `${position}.add.epoch`)
    }

    rational(items[4], `${position}.quorum`, 'unit')
  }

  else if (type === 5) {

    const pair                = array(items[2], `${position}.constitution`, 2)

    anchor(pair[0], `${position}.constitution.anchor`)
    nullableHash(pair[1], `${position}.constitution.guardrails`)
  }
}

export const votes            = (value: CborValue, position: string): void => {

  for (const [index, [voter, actions]] of map(value, position, true).entries()) {

    const path                = `${position}[${index}]`
    const pair                = array(voter, `${path}.voter`, 2)

    uint(pair[0], `${path}.voter.type`, 4n)
    bytes(pair[1], `${path}.voter.credential`, 28)

    for (const [id, vote] of map(actions, `${path}.actions`, true)) {

      govActionId(id, `${path}.action`, false)

      const choice            = array(vote, `${path}.vote`, 2)

      uint(choice[0], `${path}.vote`, 2n)
      anchor(choice[1], `${path}.anchor`, true)
    }
  }
}

export const proposals        = (value: CborValue, position: string): void => {

  const entries               = set(value, position, true, false)

  for (const [index, proposal] of entries.entries()) {

    const path                = `${position}[${index}]`
    const items               = array(proposal, path, 4)

    uint(items[0], `${path}.deposit`)
    rewardAccount(items[1], `${path}.account`)
    govAction(items[2], `${path}.action`)
    anchor(items[3], `${path}.anchor`)
  }

  unique(entries, position, proposalIdentity)
}
