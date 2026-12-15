import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  type TransactionInput,
  decodeHash,
  decodeHashNoNull,
  decodeTransactionCbor,
}                             from './decode'
import {
  type EncodedGuards,
  type EncodedSubTransactions,
  type EncodedTransaction,
  encodeCborHexTag,
  encodeHash,
  encodeHashNoNull,
}                             from './encode'
import {
  ADDRESS_TYPE,
  attachBytes,
  CBOR_TAG,
  createAccountRegistrationDelegationToDRepCertificate,
  createAccountRegistrationDelegationToStakePoolAndDRepCertificate,
  createAccountRegistrationDelegationToStakePoolCertificate,
  createAccountRegistrationDepositCertificate,
  createAccountUnregistrationDepositCertificate,
  createAnchor,
  createCborArray,
  createCborMap,
  createCommitteeAuthorizationCertificate,
  createCommitteeResignationCertificate,
  createCredential,
  createDelegationToDRepCertificate,
  createDelegationToStakePoolAndDRepCertificate,
  createDelegationToStakePoolCertificate,
  createDRepKeyHash,
  createDRepRegistrationCertificate,
  createDRepUnregistrationCertificate,
  createDRepUpdateCertificate,
  createEnterpriseAddress,
  createPlutusConstr,
  createPlutusInteger,
  createPoolParams,
  createPoolRegistrationCertificate,
  createPoolRetirementCertificate,
  createRedeemer,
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
  CREDENTIAL_TYPE,
  decodeCertificate,
  decodeGuards,
  encodeCborBuffer,
  encodeCertificate,
  encodeTransaction,
  encodeTransactionBody,
  ERA,
  mergeTransactionWitnessSetIntoTransactionCbor,
  REDEEMER_TAG,
}                             from './index'
import {
  type CborArray,
  type CborNumber,
  type CborValue,
  CborHexString,
  cn,
  decodeCbor,
  encodeCbor,
  isCborMap,
  isCborNumber,
  isCborTag,
}                             from './lib'

describe('cbor', () => {

  it.each([
    [18446744073709551616n, 'c249010000000000000000'],
    [-18446744073709551617n, 'c349010000000000000000'],
    [-18446744073709551616n, '3bffffffffffffffff'],
    [-340282366920938463463374607431768211457n, 'c3510100000000000000000000000000000000']
  ])('encodes signed integer %s with the correct bignum sign', (value, expected) => {

    expect(encodeCborBuffer(cn(value!)).toString('hex')).toBe(expected)
  })

  const createTxCbor         = () => {

    const txBody             = createCborMap<CborNumber, CborValue>()
    const inputs             = createCborArray<CborValue>()
    const input              = createCborArray<CborValue>()
    const outputs            = createCborArray<CborValue>()
    const output             = createCborArray<CborValue>()
    const witnessSet         = createCborMap<CborNumber, CborValue>()
    const vKeyWitnesses      = createCborArray<CborValue>()
    const vKeyWitness        = createCborArray<CborValue>()
    const tx                 = createCborArray<CborValue>()

    input.push(Buffer.alloc(32, 0x01))
    input.push(cn(0))
    inputs.push(input)

    output.push(Buffer.concat([ Buffer.from([ 0x61 ]), Buffer.alloc(28, 0x02) ]))
    output.push(cn(5))
    outputs.push(output)

    txBody.push([ cn(0), inputs ])
    txBody.push([ cn(1), outputs ])
    txBody.push([ cn(2), cn(2) ])

    vKeyWitness.push(Buffer.alloc(32, 0xaa))
    vKeyWitness.push(Buffer.alloc(64, 0xbb))
    vKeyWitnesses.push(vKeyWitness)
    witnessSet.push([ cn(0), vKeyWitnesses ])

    tx.push(txBody)
    tx.push(witnessSet)
    tx.push(null)

    return encodeCborBuffer(tx).toString('hex')
  }

  const createStakeCredential = (
    hash:                     string,
    credentialType:           typeof CREDENTIAL_TYPE[keyof typeof CREDENTIAL_TYPE] = CREDENTIAL_TYPE.KEY
  ) => createCredential(credentialType, hash as never)

  const createTestAddress    = () => createEnterpriseAddress(
    ADDRESS_TYPE.ENTERPRISE_KEY,
    1,
    createStakeCredential('11'.repeat(28))
  )

  const createGuardedBody    = (
    guardType:                typeof CREDENTIAL_TYPE[keyof typeof CREDENTIAL_TYPE] = CREDENTIAL_TYPE.KEY
  ) => {

    const body               = createTransactionBody(
      [ createTransactionInput('aa'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(2_000_000))) ],
      cn(170_000)
    )

    body.guards              = [
      createCredential(guardType, '22'.repeat(28) as never)
    ]

    return body
  }

  const getEncodedGuards     = (
    body:                     ReturnType<typeof createGuardedBody>,
    targetEra?:               typeof ERA[keyof typeof ERA]
  ) => {

    const encodedBody        = encodeTransactionBody(body, targetEra === undefined ? undefined : { targetEra })
    const field              = encodedBody.find(item => item?.[0]?.eq(cn(14)))
    const guards             = field?.[1] as EncodedGuards

    if (!Array.isArray(guards)) { throw new Error('Expected untagged guards') }

    return guards
  }

  it('encodes and decodes primitive cbor values', () => {

    const numberCbor         = encodeCbor(cn(42))
    const trueCbor           = encodeCbor(true)
    const nullCbor           = encodeCbor(null)

    expect(numberCbor).toBe('182a')
    expect(trueCbor).toBe('f5')
    expect(nullCbor).toBe('f6')

    const decodedNumber       = decodeCbor(numberCbor)

    expect(isCborNumber(decodedNumber)).toBe(true)
    expect((decodedNumber as CborNumber).toNumber()).toBe(42)
    expect(decodeCbor(trueCbor)).toBe(true)
    expect(decodeCbor(nullCbor)).toBe(null)
  })

  it('encodes Conway guards as required signer key hashes', () => {

    const guards             = getEncodedGuards(createGuardedBody(), ERA.CONWAY)

    expect(Buffer.isBuffer(guards[0])).toBe(true)
    expect(Array.isArray(guards[0])).toBe(false)

    const decoded            = decodeGuards(guards)

    expect(decoded?.[0]?.type.eq(CREDENTIAL_TYPE.KEY)).toBe(true)
    expect(decoded?.[0]?.hash.toString()).toBe('22'.repeat(28))
  })

  it('defaults transaction body guard encoding to Conway form', () => {

    const guards             = getEncodedGuards(createGuardedBody())

    expect(Buffer.isBuffer(guards[0])).toBe(true)
  })

  it('encodes Dijkstra guards as credentials', () => {

    const guards             = getEncodedGuards(createGuardedBody(), ERA.DIJKSTRA)

    if (!Array.isArray(guards[0])) { throw new Error('Expected a credential tuple') }

    expect(guards[0][0].eq(CREDENTIAL_TYPE.KEY)).toBe(true)
  })

  it('rejects script guards before Dijkstra', () => {

    expect(() => getEncodedGuards(createGuardedBody(CREDENTIAL_TYPE.SCRIPT), ERA.CONWAY))
      .toThrow('Script guards require Dijkstra target era')
  })

  it('roundtrips hash helper conversion', () => {

    const hash               = new CborHexString('a1b2c3')
    const encoded            = encodeHash(hash)
    const decoded            = decodeHash(encoded)

    expect(encoded).not.toBeNull()
    expect(encoded!.toString('hex')).toBe('a1b2c3')
    expect(decoded?.toString()).toBe('a1b2c3')
  })

  it('throws for no-null hash helper variants', () => {

    expect(() => encodeHashNoNull(null)).toThrow('cannot be null')
    expect(() => decodeHashNoNull(null)).toThrow('null or undefined')
  })

  it('accepts buffer-first encode interop inputs', () => {

    const hashBuffer          = Buffer.from('a1b2c3', 'hex')
    const cborBuffer          = Buffer.from('a100', 'hex')

    expect(encodeHash(hashBuffer)).toBe(hashBuffer)

    const tag                 = encodeCborHexTag(cborBuffer)

    expect((tag.tag as CborNumber).toNumber()).toBe(24)
    expect(Buffer.isBuffer(tag.value)).toBe(true)
    expect((tag.value as Buffer).toString('hex')).toBe('a100')
  })

  it('exports attachBytes for object and buffer sources', () => {

    const bytes              = Buffer.from('a1b2', 'hex')
    const attachedFromObject = attachBytes({}, { bytes })
    const attachedFromBuffer = attachBytes({}, bytes)

    expect((attachedFromObject as { bytes?: Buffer }).bytes).toBe(bytes)
    expect((attachedFromBuffer as { bytes?: Buffer }).bytes).toBe(bytes)
  })

  // it('merges witness sets by vkey and keeps the target entry on duplicates', () => {
  //
  //   const vKeyA              = 'aa'.repeat(32)
  //   const vKeyB              = 'bb'.repeat(32)
  //   const sigA               = '11'.repeat(64)
  //   const sigA2              = '22'.repeat(64)
  //   const sigB               = '33'.repeat(64)
  //
  //   const targetWitSet       = addVKeyWitnessToWitnessSetCbor(createVKeyWitnessFromHex(vKeyA, sigA))
  //   let sourceWitSet         = addVKeyWitnessToWitnessSetCbor(createVKeyWitnessFromHex(vKeyA, sigA2))
  //
  //   sourceWitSet             = addVKeyWitnessToWitnessSetCbor(createVKeyWitnessFromHex(vKeyB, sigB), sourceWitSet)
  //
  //   const mergedHex          = mergeTransactionWitnessSetCborByVKey(targetWitSet, sourceWitSet)
  //   const merged             = decodeTransactionWitnessSetCbor(mergedHex)
  //
  //   expect(merged.vKeyWitness?.length).toBe(2)
  //   expect(merged.vKeyWitness?.[0]?.vkey.toString()).toBe(vKeyA)
  //   expect(merged.vKeyWitness?.[0]?.signature.toString()).toBe(sigA)
  //   expect(merged.vKeyWitness?.[1]?.vkey.toString()).toBe(vKeyB)
  //   expect(merged.vKeyWitness?.[1]?.signature.toString()).toBe(sigB)
  // })

  // it('injects and replaces tx witness sets while preserving tx body hash', () => {
  //
  //   const txCbor             = createTxCbor()
  //   const txBefore           = decodeTransactionCbor(txCbor)!
  //   const bodyHashBefore     = encodeTransactionHash(txBefore.body)
  //   const vKeyC              = 'cc'.repeat(32)
  //   const sigC               = '44'.repeat(64)
  //   const sourceWitnessSet   = addVKeyWitnessToWitnessSetCbor(createVKeyWitnessFromHex(vKeyC, sigC))
  //
  //   const mergedTxCbor       = mergeVKeyWitnessesIntoTransactionCbor(txCbor, sourceWitnessSet)
  //   const txAfterMerge       = decodeTransactionCbor(mergedTxCbor)!
  //   const bodyHashAfterMerge = encodeTransactionHash(txAfterMerge.body)
  //
  //   expect(bodyHashAfterMerge).toBe(bodyHashBefore)
  //   expect(txAfterMerge.witnessSet.vKeyWitness?.length).toBe(2)
  //
  //   const replacedTxCbor     = replaceTransactionWitnessSetCbor(txCbor, sourceWitnessSet)
  //   const txAfterReplace     = decodeTransactionCbor(replacedTxCbor)!
  //
  //   expect(txAfterReplace.witnessSet.vKeyWitness?.length).toBe(1)
  //   expect(txAfterReplace.witnessSet.vKeyWitness?.[0]?.vkey.toString()).toBe(vKeyC)
  // })

  it('roundtrips dijkstra-aligned certificates', () => {

    const stakeCredential    = createStakeCredential('21'.repeat(28))
    const committeeColdCred  = createStakeCredential('22'.repeat(28))
    const committeeHotCred   = createStakeCredential('23'.repeat(28))
    const drepCredential     = createStakeCredential('24'.repeat(28), CREDENTIAL_TYPE.SCRIPT)
    const drep               = createDRepKeyHash('25'.repeat(28) as never)
    const anchor             = createAnchor('https://eternl.io', '31'.repeat(32) as never)
    const poolOwners         = [ '26'.repeat(28) as never ]
    const margin             = [ cn(1), cn(2) ] as never
    const certificates       = [
      createDelegationToStakePoolCertificate(stakeCredential, '27'.repeat(28) as never),
      createPoolRegistrationCertificate(
        createPoolParams(
          '28'.repeat(28) as never,
          '32'.repeat(32) as never,
          cn(1000),
          cn(500),
          margin,
          '01'.repeat(29) as never,
          poolOwners,
          []
        )
      ),
      createPoolRetirementCertificate('29'.repeat(28) as never, cn(99)),
      createAccountRegistrationDepositCertificate(stakeCredential, cn(5)),
      createAccountUnregistrationDepositCertificate(stakeCredential, cn(6)),
      createDelegationToDRepCertificate(stakeCredential, drep),
      createDelegationToStakePoolAndDRepCertificate(stakeCredential, '2a'.repeat(28) as never, drep),
      createAccountRegistrationDelegationToStakePoolCertificate(stakeCredential, '2b'.repeat(28) as never, cn(7)),
      createAccountRegistrationDelegationToDRepCertificate(stakeCredential, drep, cn(8)),
      createAccountRegistrationDelegationToStakePoolAndDRepCertificate(stakeCredential, '2c'.repeat(28) as never, drep, cn(9)),
      createCommitteeAuthorizationCertificate(committeeColdCred, committeeHotCred),
      createCommitteeResignationCertificate(committeeColdCred, anchor),
      createDRepRegistrationCertificate(drepCredential, cn(10), anchor),
      createDRepUnregistrationCertificate(drepCredential, cn(11)),
      createDRepUpdateCertificate(drepCredential, anchor)
    ]

    for (const certificate of certificates) {

      const encoded          = encodeCertificate(certificate)
      const decoded          = decodeCertificate(encoded)

      expect(decoded).toBeDefined()
      expect(encodeCbor(encodeCertificate(decoded!))).toBe(encodeCbor(encoded))
    }
  })

  it('roundtrips dijkstra transaction body fields through encode and decode', () => {

    const accountBalanceIntervals = createCborMap()
    const requiredTopLevelGuards = createCborMap()
    const subTransactionAccountBalanceIntervals = createCborMap()
    const body               = createTransactionBody(
      [ createTransactionInput('41'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(2_000_000))) ],
      cn(170_000)
    )
    const subBody            = createSubTransactionBody(
      [ createTransactionInput('42'.repeat(32) as never, cn(1)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(3_000_000))) ]
    )

    body.directDeposits      = [ createWithdrawal('02'.repeat(29) as never, cn(1)) ]
    accountBalanceIntervals.push([
      'e0' + '43'.repeat(28),
      [ cn(2), null ]
    ])
    body.accountBalanceIntervals = accountBalanceIntervals as never

    requiredTopLevelGuards.push([
      createStakeCredential('44'.repeat(28), CREDENTIAL_TYPE.SCRIPT),
      createPlutusInteger(cn(9))
    ])
    subBody.requiredTopLevelGuards = requiredTopLevelGuards as never
    subBody.directDeposits    = [ createWithdrawal('03'.repeat(29) as never, cn(2)) ]
    subTransactionAccountBalanceIntervals.push([
      'e0' + '45'.repeat(28),
      [ null, cn(4) ]
    ])
    subBody.accountBalanceIntervals = subTransactionAccountBalanceIntervals as never
    body.subTransactions     = [
      createSubTransaction(subBody, createTransactionWitnessSet(), null)
    ]

    const tx                 = createTransaction(body, createTransactionWitnessSet(), null)
    const decoded            = decodeTransactionCbor(encodeCborBuffer(encodeTransaction(tx)))

    expect(decoded?.body.directDeposits).toHaveLength(1)
    expect(decoded?.body.accountBalanceIntervals).toHaveLength(1)
    expect(decoded?.body.subTransactions).toHaveLength(1)
    expect(decoded?.body.subTransactions?.[0]?.body.requiredTopLevelGuards).toHaveLength(1)
    expect(decoded?.body.subTransactions?.[0]?.body.directDeposits).toHaveLength(1)
    expect(decoded?.body.subTransactions?.[0]?.body.accountBalanceIntervals).toHaveLength(1)
  })

  it('decodes both valid dijkstra transaction array forms', () => {

    const baseBody           = createTransactionBody(
      [ createTransactionInput('51'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(2_500_000))) ],
      cn(170_000)
    )

    baseBody.directDeposits  = [ createWithdrawal('04'.repeat(29) as never, cn(3)) ]

    const withIsValid        = createTransaction(baseBody, createTransactionWitnessSet(), null, true)
    const withoutIsValid     = createTransaction(baseBody, createTransactionWitnessSet(), null)
    const encodedWithIsValid = encodeTransaction(withIsValid)
    const encodedWithoutIsValid = encodeTransaction(withoutIsValid)
    const decodedWithIsValid = decodeTransactionCbor(encodeCborBuffer(encodedWithIsValid))
    const decodedWithoutIsValid = decodeTransactionCbor(encodeCborBuffer(encodedWithoutIsValid))

    expect(encodedWithIsValid).toHaveLength(4)
    expect(encodedWithoutIsValid).toHaveLength(3)
    expect(decodedWithIsValid?.isValid).toBe(true)
    expect(decodedWithoutIsValid?.isValid).toBeUndefined()
    expect(decodedWithIsValid?.body.directDeposits).toHaveLength(1)
    expect(decodedWithoutIsValid?.body.directDeposits).toHaveLength(1)
  })

  it('encodes transaction bodies and sub-transaction bodies as CBOR maps', () => {

    const subBody            = createSubTransactionBody(
      [ createTransactionInput('61'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(3_000_000))) ]
    )
    const body               = createTransactionBody(
      [ createTransactionInput('62'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(2_500_000))) ],
      cn(170_000)
    )

    body.subTransactions     = [
      createSubTransaction(subBody, createTransactionWitnessSet(), null)
    ]

    const encodedTx          = encodeTransaction(
      createTransaction(body, createTransactionWitnessSet(), null)
    )
    const encodedSubTransactions = encodedTx[0].find(item => item?.[0].eq(23))?.[1] as EncodedSubTransactions

    if (!Array.isArray(encodedSubTransactions)) { throw new Error('Expected untagged sub-transactions') }

    expect(isCborMap(encodedTx[0])).toBe(true)
    expect(isCborMap(encodedSubTransactions[0][0])).toBe(true)
  })

  it('defaults isValid to true when encoding conway transactions', () => {

    const body               = createTransactionBody(
      [ createTransactionInput('61'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(2_500_000))) ],
      cn(170_000)
    )
    const stakeCredential    = createCredential(CREDENTIAL_TYPE.KEY, '62'.repeat(28) as never)

    body.certificates        = [
      createDelegationToDRepCertificate(stakeCredential, createDRepKeyHash('63'.repeat(28) as never))
    ]

    const tx                 = createTransaction(body, createTransactionWitnessSet(), null)
    const encodedTx          = encodeTransaction(tx)
    const decodedTx          = decodeTransactionCbor(encodeCborBuffer(encodedTx))

    expect(encodedTx).toHaveLength(4)
    expect(encodedTx[2]).toBe(true)
    expect(decodedTx?.isValid).toBe(true)
  })

  it('encodes conway redeemers as a CBOR map by default', () => {

    const body               = createTransactionBody(
      [ createTransactionInput('71'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(2_500_000))) ],
      cn(170_000)
    )
    const stakeCredential    = createCredential(CREDENTIAL_TYPE.KEY, '72'.repeat(28) as never)
    const witnessSet         = createTransactionWitnessSet()

    body.certificates        = [
      createDelegationToDRepCertificate(stakeCredential, createDRepKeyHash('73'.repeat(28) as never))
    ]
    witnessSet.redeemers     = [
      createRedeemer(
        REDEEMER_TAG.CERT,
        cn(0),
        createPlutusConstr(cn(0), [], CBOR_TAG.TAG_121),
        [ cn(2_000_000), cn(1_000_000_000) ] as never
      )
    ]

    const encodedTx          = encodeTransaction(createTransaction(body, witnessSet, null))
    const encodedRedeemers   = encodedTx[1].find(item => item?.[0].eq(5))?.[1]

    expect(isCborMap(encodedRedeemers)).toBe(true)
  })

  it('adds vkey witnesses to transaction CBOR without changing redeemer encoding', () => {

    const body               = createTransactionBody(
      [ createTransactionInput('74'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(2_500_000))) ],
      cn(170_000)
    )
    const witnessSet         = createTransactionWitnessSet()
    const ownedWitnessSet    = createTransactionWitnessSet()

    body.scriptDataHash      = '75'.repeat(32) as never
    witnessSet.redeemers     = createCborArray()
    witnessSet.redeemers.push(
      createRedeemer(
        REDEEMER_TAG.SPEND,
        cn(0),
        createPlutusConstr(cn(0), [], CBOR_TAG.TAG_121),
        [ cn(2_000_000), cn(1_000_000_000) ] as never
      )
    )
    ownedWitnessSet.vKeyWitness = createCborArray()
    ownedWitnessSet.vKeyWitness.push(
      createVKeyWitness('76'.repeat(32) as never, '77'.repeat(64) as never)
    )

    const txCbor             = encodeCbor(encodeTransaction(
      createTransaction(body, witnessSet, null),
      { targetEra: ERA.BABBAGE }
    ))
    const txBefore           = decodeCbor(txCbor) as EncodedTransaction
    const redeemersBefore    = txBefore[1].find(item => item?.[0].eq(5))?.[1]
    const mergedCbor         = mergeTransactionWitnessSetIntoTransactionCbor(txCbor, ownedWitnessSet)
    const txAfter            = decodeCbor(mergedCbor) as EncodedTransaction
    const redeemersAfter     = txAfter[1].find(item => item?.[0].eq(5))?.[1]
    const vKeyWitnesses      = txAfter[1].find(item => item?.[0].eq(0))?.[1]

    expect(isCborMap(redeemersBefore)).toBe(false)
    expect(isCborMap(redeemersAfter)).toBe(false)
    expect(encodeCbor(redeemersAfter)).toBe(encodeCbor(redeemersBefore))
    expect(encodeCbor(txAfter[0])).toBe(encodeCbor(txBefore[0]))
    expect(vKeyWitnesses).toHaveLength(1)
  })

  it('adds vkey witnesses using the incoming transaction set tag style', () => {

    const body               = createTransactionBody(
      [ createTransactionInput('78'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(2_500_000))) ],
      cn(170_000)
    )
    const witnessSet         = createTransactionWitnessSet()
    const ownedWitnessSet    = createTransactionWitnessSet()
    const taggedInputs: CborArray<TransactionInput> = body.inputs

    taggedInputs.tag         = CBOR_TAG.TAG_258
    ownedWitnessSet.vKeyWitness = createCborArray()
    ownedWitnessSet.vKeyWitness.push(
      createVKeyWitness('79'.repeat(32) as never, '7a'.repeat(64) as never)
    )

    const txCbor             = encodeCbor(encodeTransaction(
      createTransaction(body, witnessSet, null)
    ))
    const mergedCbor         = mergeTransactionWitnessSetIntoTransactionCbor(txCbor, ownedWitnessSet)
    const txAfter            = decodeCbor(mergedCbor) as EncodedTransaction
    const vKeyWitnesses      = txAfter[1].find(item => item?.[0].eq(0))?.[1]

    if (!isCborTag(vKeyWitnesses)) { throw new Error('Expected tagged witnesses') }

    expect(vKeyWitnesses.tag.eq(CBOR_TAG.TAG_258)).toBe(true)
    expect(vKeyWitnesses.value).toHaveLength(1)
  })

  it('encodes withdrawals as a CBOR map', () => {

    const body               = createTransactionBody(
      [ createTransactionInput('64'.repeat(32) as never, cn(0)) ],
      [ createTransactionOutput(createTestAddress(), createValue(cn(2_500_000))) ],
      cn(170_000)
    )

    body.withdrawals         = [
      createWithdrawal('65'.repeat(29) as never, cn(1))
    ]

    const encodedTx          = encodeTransaction(
      createTransaction(body, createTransactionWitnessSet(), null)
    )
    const encodedWithdrawals = encodedTx[0].find(item => item?.[0].eq(5))?.[1]

    expect(isCborMap(encodedWithdrawals)).toBe(true)
  })

  // it('encodes transaction witness sets as CBOR maps', () => {
  //
  //   const body               = createTransactionBody(
  //     [ createTransactionInput('63'.repeat(32) as never, cn(0)) ],
  //     [ createTransactionOutput(createTestAddress(), createValue(cn(2_500_000))) ],
  //     cn(170_000)
  //   )
  //   const witnessSet         = createTransactionWitnessSet()
  //
  //   witnessSet.vKeyWitness   = [
  //     createVKeyWitnessFromHex('11'.repeat(32), '22'.repeat(64))
  //   ]
  //
  //   const encodedTx          = encodeTransaction(
  //     createTransaction(body, witnessSet, null)
  //   )
  //
  //   expect(isCborMap(encodedTx[1] as never)).toBe(true)
  // })
})
