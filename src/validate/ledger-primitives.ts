import {
  type CborValue,
  isCborNumber,
  isCborTextString,
  isIndefinite,
}                             from '../lib'
import {
  conwayConstr,
  conwayPlutusData,
}                             from './conway-data'
import {
  array,
  check,
  integer,
  map,
  maxInt64,
  maxUint16,
  maxUint32,
  text,
  uint,
}                             from './dijkstra-value'
import {
  type LedgerValidationPolicy,
}                             from './ledger-validation-policy'

type Check                    = (value: CborValue, position: string) => void
export const createLedgerPrimitives = (policy: LedgerValidationPolicy) => {

  const { bytes, credential, exUnits, rational, nativeScript } = policy

  const fixedBytes            = (length: number): Check => (value, position) => { bytes(value, position, length) }
  const hash28                = fixedBytes(28)
  const hash32                = fixedBytes(32)
  const signature             = fixedBytes(64)
  const positiveCoin: Check   = (value, position) => { check(uint(value, position) > 0n, position, 'Expected positive coin') }
  const transactionInput: Check = (value, position) => {

    const pair                = array(value, position, 2)

    bytes(pair[0], `${position}.transactionId`, 32)
    uint(pair[1], `${position}.index`, maxUint16)
  }
  const multiasset            = (value: CborValue, position: string, mint = false): void => {

    const policies            = map(value, position, mint || policy.dijkstra)
    let assetCount            = 0

    for (const [policy, assets] of policies) {

      hash28(policy, `${position}.policy`)

      const entries           = map(assets, `${position}.assets`, true)

      assetCount               += entries.length

      // Cardano.Ledger.Mary.Value.isMultiAssetSmallEnough at the pinned ledger.
      check(44 * assetCount + 28 * policies.length <= 65535, position, 'Multiasset cannot fit compact representation')

      for (const [name, quantity] of entries) {

        bytes(name, `${position}.assetName`, undefined, 32)

        if (mint) {

          check(integer(quantity, position, -0x8000000000000000n, maxInt64) !== 0n, position, 'Mint quantity must be nonzero')
        }

        else { positiveCoin(quantity, position) }
      }
    }
  }
  const costModels: Check     = (value, position) => {

    for (const [language, costs] of map(value, position)) {

      uint(language, `${position}.language`, 255n)

      for (const cost of array(costs, position)) { integer(cost, position, -0x8000000000000000n, maxInt64) }
    }
  }
  const vkeyWitness: Check    = (value, position) => {

    const pair                = array(value, position, 2)

    hash32(pair[0], `${position}.key`)
    signature(pair[1], `${position}.signature`)
  }
  const bootstrapWitness: Check = (value, position) => {

    const items               = array(value, position, 4)

    hash32(items[0], `${position}.key`)
    signature(items[1], `${position}.signature`)
    bytes(items[2], `${position}.chainCode`, policy.dijkstra ? 32 : undefined)
    bytes(items[3], `${position}.attributes`)
  }

  return {
    hash28,
    hash32,
    transaction_id:             hash32,
    script_hash:                hash28,
    addr_keyhash:               hash28,
    pool_keyhash:               hash28,
    vrf_keyhash:                hash32,
    policy_id:                  hash28,
    guardrails_script_hash:     hash28,
    auxiliary_data_hash:        hash32,
    script_data_hash:           hash32,
    vkey:                       hash32,
    kes_vkey:                   hash32,
    vrf_vkey:                   hash32,
    signature,
    asset_name:                 (value, position) => { bytes(value, position, undefined, 32) },
    coin:                       (value, position) => { uint(value, position) },
    positive_coin:              positiveCoin,
    nonzero_int64:              (value, position) => { check(integer(value, position, -0x8000000000000000n, maxInt64) !== 0n, position, 'Expected nonzero int64') },
    credential,
    stake_credential:           credential,
    drep_credential:            credential,
    committee_cold_credential:  credential,
    committee_hot_credential:   credential,
    unit_interval:              (value, position) => rational(value, position, 'unit'),
    nonnegative_interval:      (value, position) => rational(value, position, 'nonnegative'),
    cost_models:                costModels,
    ex_units:                   exUnits,
    protocol_version:           (value, position) => {

      const pair              = array(value, position, 2)

      uint(pair[0], `${position}.major`, policy.dijkstra ? 13n : 12n)
      uint(pair[1], `${position}.minor`, maxUint32)
    },
    network_id:                 (value, position) => { uint(value, position, 1n) },
    transaction_input:          transactionInput,
    gov_action_id:              (value, position) => {

      const pair              = array(value, position, 2)

      check(policy.dijkstra || !isIndefinite(pair), position, 'Expected definite governance action ID')
      transactionInput(pair, position)
    },
    '%multiasset<positive_coin>': multiasset,
    mint:                       (value, position) => multiasset(value, position, true),
    value:                      (value, position) => {

      if (isCborNumber(value)) { uint(value, position); return }

      const pair              = array(value, position, 2)

      check(policy.dijkstra || !isIndefinite(pair), position, 'Expected definite value tuple')
      uint(pair[0], `${position}.coin`)
      multiasset(pair[1], `${position}.assets`)
    },
    anchor:                     (value, position) => {

      const pair              = array(value, position, 2)

      check(policy.dijkstra || !isIndefinite(pair), position, 'Expected definite anchor tuple')
      check(policy.dijkstra || !isCborTextString(pair[0]), position, 'Expected definite anchor URL')
      text(pair[0], `${position}.url`, 128)
      hash32(pair[1], `${position}.hash`)
    },
    native_script:              nativeScript,
    plutus_data:                conwayPlutusData,
    '%constr<plutus_data>':      (value, position) => {

      conwayConstr(value, position)
      conwayPlutusData(value, position)
    },
    plutus_v1_script:            (value, position) => { bytes(value, position) },
    plutus_v2_script:            (value, position) => { bytes(value, position) },
    plutus_v3_script:            (value, position) => { bytes(value, position) },
    vkeywitness:                vkeyWitness,
    bootstrap_witness:          bootstrapWitness,
  } satisfies Record<string, Check>
}
