import {
  describe,
  expect,
  it,
}                             from 'vitest'

import { Big }                from '@eternl/big'

import {
  createAccountRegistrationDepositCertificate,
  createAlonzoAuxiliaryData,
  createCredential,
  createDatumHash,
  createDelegationToDRepCertificate,
  createDRepAbstain,
  createEnterpriseAddress,
  createInlineDatum,
  createPlutusInteger,
  createSubTransaction,
  createSubTransactionBody,
  createTransaction,
  createTransactionBody,
  createTransactionInput,
  createTransactionOutput,
  createTransactionWitnessSet,
  createValue,
  createVKeyWitness,
  createWithdrawal,
}                             from '../decode'
import { encodeTransaction }  from '../encode'
import {
  CREDENTIAL_TYPE,
  ERA,
}                             from '../encode/types'
import { cn, createCborMap }  from '../lib'
import {
  ensureTransactionEraStyle,
  ensureTransactionOutputFormat,
  getMinimumTransactionEra,
  pickHigherEra,
}                             from './era'

const getAddress             = () => createEnterpriseAddress(
  6 as never,
  1 as never,
  createCredential(CREDENTIAL_TYPE.KEY, '11'.repeat(28) as never)
)

const createBaseTransaction  = () => {

  const body                 = createTransactionBody(
    [ createTransactionInput('aa'.repeat(32) as never, cn(0)) ],
    [ createTransactionOutput(getAddress(), createValue(Big(1_000_000))) ],
    Big(170_000)
  )
  const witnessSet           = createTransactionWitnessSet()

  witnessSet.vKeyWitness     = [ createVKeyWitness('bb'.repeat(32) as never, 'cc'.repeat(64) as never) ]

  return createTransaction(body, witnessSet)
}

describe('validate/era', () => {

  it('ensures output map format from explicit datum type', () => {

    const hashOutput         = createTransactionOutput(
      getAddress(),
      createValue(Big(1_000_000)),
      createDatumHash('22'.repeat(32) as never)
    )
    const inlineOutput       = createTransactionOutput(
      getAddress(),
      createValue(Big(1_000_000)),
      createInlineDatum('d87980' as never)
    )

    ensureTransactionOutputFormat(hashOutput)
    ensureTransactionOutputFormat(inlineOutput)

    expect(hashOutput.isMap).toBeUndefined()
    expect(inlineOutput.isMap).toBe(true)
  })

  it('picks higher eras using shared ERA ordering', () => {

    expect(pickHigherEra(ERA.SHELLEY, ERA.ALONZO)).toBe(ERA.ALONZO)
    expect(pickHigherEra(ERA.BABBAGE, ERA.MARY)).toBe(ERA.BABBAGE)
  })

  it('detects alonzo era from datum hash outputs', () => {

    const tx                 = createBaseTransaction()

    tx.body.outputs[0]!.datum = createDatumHash('22'.repeat(32) as never)

    expect(getMinimumTransactionEra(tx)).toBe(ERA.ALONZO)
    expect(encodeTransaction(tx, { targetEra: ERA.CONWAY })).toHaveLength(4)
  })

  it('upgrades set-tag style for conway transactions', () => {

    const tx                 = createBaseTransaction()

    tx.body.treasuryDonation = Big(1)

    ensureTransactionEraStyle(tx)

    expect((tx.body.inputs as { tag?: { toString: () => string } }).tag?.toString()).toBe('258')
    expect(tx.witnessSet.vKeyWitness?.tag?.toString()).toBe('258')
    expect(getMinimumTransactionEra(tx)).toBe(ERA.CONWAY)
  })

  it('detects conway era from DRep delegation certificates', () => {

    const tx                 = createBaseTransaction()
    const stakeCredential    = createCredential(CREDENTIAL_TYPE.KEY, '33'.repeat(28) as never)

    tx.body.certificates     = [
      createDelegationToDRepCertificate(stakeCredential, createDRepAbstain())
    ]

    ensureTransactionEraStyle(tx)

    expect((tx.body.inputs as { tag?: { toString: () => string } }).tag?.toString()).toBe('258')
    expect(tx.witnessSet.vKeyWitness?.tag?.toString()).toBe('258')
    expect(getMinimumTransactionEra(tx)).toBe(ERA.CONWAY)
  })

  it('detects conway era from deposit-based stake certificates', () => {

    const tx                 = createBaseTransaction()
    const stakeCredential    = createCredential(CREDENTIAL_TYPE.KEY, '44'.repeat(28) as never)

    tx.body.certificates     = [
      createAccountRegistrationDepositCertificate(stakeCredential, Big(2_000_000))
    ]

    ensureTransactionEraStyle(tx)

    expect((tx.body.inputs as { tag?: { toString: () => string } }).tag?.toString()).toBe('258')
    expect(tx.witnessSet.vKeyWitness?.tag?.toString()).toBe('258')
    expect(getMinimumTransactionEra(tx)).toBe(ERA.CONWAY)
  })

  it('detects dijkstra era from sub-transactions', () => {

    const tx                 = createBaseTransaction()
    const subBody            = createSubTransactionBody(
      [ createTransactionInput('dd'.repeat(32) as never, cn(1)) ],
      [ createTransactionOutput(getAddress(), createValue(Big(2_000_000))) ]
    )
    const subWitnessSet      = createTransactionWitnessSet()

    subWitnessSet.vKeyWitness = [ createVKeyWitness('ee'.repeat(32) as never, 'ff'.repeat(64) as never) ]
    tx.body.subTransactions   = [ createSubTransaction(subBody, subWitnessSet, null) ]

    expect(getMinimumTransactionEra(tx)).toBe(ERA.DIJKSTRA)
  })

  it('detects dijkstra era from plutus v4 witness scripts', () => {

    const tx                 = createBaseTransaction()

    tx.witnessSet.plutusV4Script = [ 'aa' as never ]

    expect(getMinimumTransactionEra(tx)).toBe(ERA.DIJKSTRA)
  })

  it('detects dijkstra era from plutus v4 auxiliary scripts', () => {

    const tx                 = createBaseTransaction()

    tx.auxiliaryData         = createAlonzoAuxiliaryData(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      [ 'bb' as never ]
    )

    expect(getMinimumTransactionEra(tx)).toBe(ERA.DIJKSTRA)
  })

  it('detects dijkstra era from direct deposits and account balance intervals', () => {

    const tx                 = createBaseTransaction()
    const accountBalanceIntervals = createCborMap()

    tx.body.directDeposits   = [ createWithdrawal('aa'.repeat(29) as never, Big(3)) ]
    accountBalanceIntervals.push([
      'e0' + '12'.repeat(28),
      [ Big(1), null ]
    ])
    tx.body.accountBalanceIntervals = accountBalanceIntervals as never

    expect(getMinimumTransactionEra(tx)).toBe(ERA.DIJKSTRA)
  })

  it('detects dijkstra era from required top-level guards in sub-transactions', () => {

    const tx                 = createBaseTransaction()
    const subBody            = createSubTransactionBody(
      [ createTransactionInput('dd'.repeat(32) as never, cn(1)) ],
      [ createTransactionOutput(getAddress(), createValue(Big(2_000_000))) ]
    )
    const requiredTopLevelGuards = createCborMap()

    requiredTopLevelGuards.push([
      createCredential(CREDENTIAL_TYPE.SCRIPT, '13'.repeat(28) as never),
      createPlutusInteger(cn(9))
    ])
    subBody.requiredTopLevelGuards = requiredTopLevelGuards as never
    tx.body.subTransactions  = [ createSubTransaction(subBody, createTransactionWitnessSet(), null) ]

    expect(getMinimumTransactionEra(tx)).toBe(ERA.DIJKSTRA)
  })
})
