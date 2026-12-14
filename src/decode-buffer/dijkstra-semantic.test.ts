import { createHash }         from 'node:crypto'

import { readFileSync }       from 'node:fs'

import {
  describe,
  expect,
  it,
}                             from 'vitest'

import manifest               from '../../test-fixtures/dijkstra/manifest.json'
import musashi                from '../../test-fixtures/dijkstra/musashi-child.json'
import parameters             from '../../test-fixtures/dijkstra/protocol-parameters.json'
import coverage               from '../../test-fixtures/dijkstra/semantic-coverage.json'
import * as strings           from '../decode/dijkstra'
import { isCborNumber }       from '../lib'
import { readCborArrayItems } from '../lib/reader'
import * as buffers           from './dijkstra'

const raw                     = readFileSync(new URL('../../test-fixtures/dijkstra/semantic-coverage.cbor', import.meta.url))
const parts                   = readCborArrayItems(raw, 0).items
const blockTuple              = Buffer.concat([Buffer.from([0x84]), ...parts, Buffer.from([0xf5])])
const key                     = { type: '0', hash: '11'.repeat(28) }
const script                  = { type: '1', hash: '22'.repeat(28) }
const account                 = 'e0' + '33'.repeat(28)
const scriptAccount           = 'f0' + '44'.repeat(28)
const anchor                  = { url: 'https://example.com/dijkstra', hash: '55'.repeat(32) }
const govActionId             = { transactionId: '66'.repeat(32), govActionIndex: '7' }
const address                 = {

  kind:                       'base',
  addressType:                0,
  networkId:                  0,
  paymentCred:                key,
  stakeCred:                  { type: '0', hash: '33'.repeat(28) },
}
const assets                  = [
  [
    '90'.repeat(28),
    [
      ['', '1'],
      ['6173736574', '9007199254740993'],
    ],
  ],
]
const nativeScripts           = [
  { type: '0', keyHash: '11'.repeat(28) },
  { type: '1', scripts: [{ type: '0', keyHash: '12'.repeat(28) }] },
  { type: '2', scripts: [{ type: '0', keyHash: '13'.repeat(28) }] },
  { type: '3', n: '1', scripts: [{ type: '0', keyHash: '14'.repeat(28) }] },
  { type: '4', slot: '9007199254740993' },
  { type: '5', slot: '9007199254740994' },
  { type: '6', credential: script },
]
const integer                 = (value: string) => ({ type: 'integer', value })
const constr                  = (value: string) => ({ type: 'constr', constructor: '0', fields: [integer(value)], tag: '121' })
const metadata                = [
  [
    '0',
    {

      type:                   'map',
      map:                    [
        [
          { type: 'bytes', bytes: '6b' },
          {

            type:             'list',
            list:             [
              integer('9007199254740993'),
              integer('-2'),
              { type: 'bytes', bytes: '0102' },
              { type: 'text', text: 'metadata' },
            ],
          },
        ],
      ],
    },
  ],
  ['18446744073709551615', { type: 'text', text: 'large label' }],
]

// Normalize representations only in tests. Expected values below are authored
// from the independent Python wire specimen, never from an Eternl round trip.
const semantic                = (value: unknown): unknown => {

  if (Buffer.isBuffer(value)) {

    return value.toString('hex')
  }

  if (isCborNumber(value)) {

    return value.toFixed()
  }

  if (value instanceof String) {

    return value.toString()
  }

  if (typeof value === 'bigint') {

    return value.toString()
  }

  if (Array.isArray(value)) {

    return value.map(semantic)
  }

  if (value !== null && typeof value === 'object') {

    const record              = value as Record<string, unknown>

    return Object.fromEntries(
      Object.entries(record)
        .filter(
          ([name, item]) =>
            item !== undefined &&
            !['encoding', 'isMap', 'keyOrder', 'additionalInfo'].includes(name) &&
            (name !== 'bytes' || record.type === 'bytes'),
        )
        .map(([name, item]) => [name, semantic(item)]),
    )
  }

  return value
}

describe.each([
  { name: 'buffer', codec: buffers },
  { name: 'string', codec: strings },
])('Dijkstra $name independent semantic coverage', ({ name, codec }) => {

  const tx                    = codec.decodeDijkstraSubmissionCbor(raw)
  const child                 = tx.body.subTransactions[0]!

  it('decodes every header/certificate-container field and a complete independently authored block', () => {

    const block               = codec.decodeDijkstraBlockCbor(
      readFileSync(new URL('../../test-fixtures/dijkstra/semantic-block.cbor', import.meta.url)),
    )

    expect(block.eraTag).toBe(8)
    expect(block.headerHash.toString('hex')).toBe(coverage.headerHash)
    expect(semantic(block.header)).toEqual({

      blockNumber:            '9007199254740993',
      slot:                   '9007199254740994',
      prevHash:               null,
      issuerVKey:             'b0'.repeat(32),
      vrfVKey:                'b1'.repeat(32),
      vrfResult:              { output: 'b2'.repeat(64), proof: 'b3'.repeat(80) },
      blockBodySize:          coverage.blockBodySize,
      blockBodyHash:          coverage.blockBodyHash,
      operationalCert:        {

        hotVKey:              'b4'.repeat(32),
        sequenceNumber:       '18446744073709551615',
        kesPeriod:            '9007199254740995',
        signature:            'b5'.repeat(64),
      },
      versionInfo:            { highestSupportedMajorVersion: 12, softwareTag: 4294967295 },
      blockBodyContainsLeiosCert: true,
      ebReferencesAnnouncement: { hash: 'b6'.repeat(32), size: 123456 },
      bodySignature:          'b7'.repeat(448),
    })
    expect(semantic(block.leiosCertificate)).toEqual({ signers: '01ff', signature: 'cc'.repeat(48) })
    expect(semantic(block.perasCertificate)).toBe('00ff')
    expect(block.transactions).toHaveLength(1)
    expect(semantic(block.transactions[0]!.body)).toEqual(semantic(tx.body))
    expect(semantic(block.transactions[0]!.witnessSet)).toEqual(semantic(tx.witnessSet))
    expect(semantic(block.transactions[0]!.auxiliaryData)).toEqual(semantic(tx.auxiliaryData))
  })

  it('decodes the retained live Musashi child against independent header, body, asset and witness expectations', () => {

    const bytes               = readFileSync(new URL('../../test-fixtures/dijkstra/musashi-child.cbor', import.meta.url))
    const block               = codec.decodeDijkstraBlockCbor(bytes)
    const parent              = block.transactions[0]!
    const liveChild           = parent.body.subTransactions[0]!

    expect(block.headerHash.toString('hex')).toBe(musashi.headerHash)
    expect(semantic(block.header)).toEqual(musashi.header)
    expect(block.transactions).toHaveLength(1)
    expect(parent.body.subTransactions).toHaveLength(1)
    expect(block.leiosCertificate).toBeNull()
    expect(block.perasCertificate).toBeNull()
    expect(parent.txIsValid).toBe(musashi.isValid)
    expect(parent.body.fee.toFixed()).toBe(musashi.fee)
    expect(semantic(parent.body.referenceInputs)).toEqual(musashi.referenceInputs)
    expect(liveChild.parentTxHash.equals(parent.txHash)).toBe(true)

    for (const [current, expected] of [
      [parent, musashi.parent],
      [liveChild, musashi.child],
    ] as const) {

      expect(current.txHash.toString('hex')).toBe(expected.bodyId)
      expect(current.txBodyCbor.toString('hex')).toBe(expected.bodyHex)
      expect(current.txBodyCbor.buffer).toBe(bytes.buffer)
      expect(current.body.keyOrder!.map(Number)).toEqual(expected.bodyKeys)
      expect(semantic(current.body.inputs)).toEqual(expected.inputs)
      expect(semantic(current.body.outputs)).toEqual(expected.outputs)
      expect(semantic(current.witnessSet.vKeyWitness)).toEqual(expected.vkeyWitnesses)
      expect(current.auxiliaryData).toBeNull()
    }

    const submission          = Buffer.concat([
      Buffer.from([0x83]),
      parent.txBodyCbor,
      parent.txWitnessCbor,
      parent.txAuxCbor,
    ])

    expect(semantic(codec.decodeDijkstraSubmissionCbor(submission).body)).toEqual(semantic(parent.body))
  })

  it('retains independent parent/child identities and every author-supplied block/submission field', () => {

    const included            = codec.decodeDijkstraBlockTransactionCbor(blockTuple)

    expect(tx.txHash.toString('hex')).toBe(coverage.parentBodyId)
    expect(child.txHash.toString('hex')).toBe(coverage.childBodyId)
    expect(child.parentTxHash.equals(tx.txHash)).toBe(true)
    expect(child.subIndex).toBe(0)
    expect(semantic(included.body)).toEqual(semantic(tx.body))
    expect(semantic(included.witnessSet)).toEqual(semantic(tx.witnessSet))
    expect(semantic(included.auxiliaryData)).toEqual(semantic(tx.auxiliaryData))
    expect(included.txIsValid).toBe(true)
    expect(tx).not.toHaveProperty('txIsValid')

    for (const current of [tx, child]) {

      for (const bytes of [current.txCbor, current.txBodyCbor, current.txWitnessCbor, current.txAuxCbor]) {

        expect(bytes.buffer).toBe(raw.buffer)
        expect(bytes.byteOffset).toBeGreaterThanOrEqual(raw.byteOffset)
        expect(bytes.byteOffset + bytes.length).toBeLessThanOrEqual(raw.byteOffset + raw.length)
      }

      expect(current.body.bytes.equals(current.txBodyCbor)).toBe(true)
      expect(Buffer.isBuffer(current.body.inputs[0]!.transactionId)).toBe(name === 'buffer')
    }
  })

  it('decodes parent-only fee, collateral, child list and starting balances', () => {

    expect(semantic(tx.body)).toMatchObject({

      fee:                    '123456',
      collateralInputs:       [{ transactionId: '95'.repeat(32), index: '3' }],
      collateralReturn:       { address, amount: { coin: '5000000' } },
      totalCollateral:        '54321',
      startingAccountBalanceIntervals: [
        [account, [null, '9007199254740994']],
        [scriptAccount, ['5', '9']],
      ],
    })
    expect(tx.body.subTransactions).toHaveLength(1)

    for (const field of [
      'fee',
      'collateralInputs',
      'collateralReturn',
      'totalCollateral',
      'subTransactions',
      'startingAccountBalanceIntervals',
    ]) {

      expect(child.body).not.toHaveProperty(field)
    }
  })

  describe.each(['parent', 'child'] as const)('%s fields', (position) => {

    const current             = position === 'parent' ? tx : child
    const body                = current.body

    it('covers every common body field with exact integers, signed assets, guards and account models', () => {

      expect(semantic(body)).toMatchObject({

        inputs:               [{ transactionId: '80'.repeat(32), index: '65535' }],
        ttl:                  '9007199254740994',
        validityIntervalStart: '9007199254740993',
        withdrawals:          [{ rewardAccount: account, coin: '123456789' }],
        auxiliaryDataHash:    coverage.auxiliaryHash,
        mint:                 [
          [
            '90'.repeat(28),
            [
              ['6275726e', '-7'],
              ['6d696e74', '8'],
            ],
          ],
        ],
        scriptDataHash:       '93'.repeat(32),
        guards:               [key, script],
        networkId:            0,
        referenceInputs:      [{ transactionId: '94'.repeat(32), index: '2' }],
        currentTreasuryValue: '9007199254740993',
        treasuryDonation:     '42',
        requiredTopLevelGuards: [
          [key, null],
          [script, constr('42')],
        ],
        directDeposits:       [
          { rewardAccount: account, coin: '10' },
          { rewardAccount: scriptAccount, coin: '11' },
        ],
        accountBalanceIntervals: [
          [account, '9007199254740993'],
          [scriptAccount, ['100', null]],
        ],
      })
      expect(body.keyOrder!.map(Number)).toEqual(
        position === 'parent' ? coverage.parentKeys : coverage.childKeys,
      )
    })

    it('decodes legacy/map outputs, both datum forms and all five reference-script languages', () => {

      expect(body.outputs).toHaveLength(coverage.outputCount)
      expect(semantic(body.outputs.slice(0, 4))).toEqual([
        { address, amount: { coin: '1000000' } },
        {

          address,
          amount:             { coin: '2000000', multiasset: assets },
          datum:              { type: '0', hash: '91'.repeat(32) },
        },
        { address, amount: { coin: '3000000' }, datum: { type: '0', hash: '92'.repeat(32) } },
        {

          address,
          amount:             { coin: '4000000', multiasset: assets },
          datum:              { type: '1', data: 'd87981182a' },
          scriptRef:          { cbor: '8204427634' },
        },
      ])
      expect(semantic(body.outputs.slice(4))).toEqual(
        ['820082068201581c' + '22'.repeat(28), '82014101', '82024102', '82034103', '82044104'].map(
          (cbor) => ({ address, amount: { coin: '1000000' }, scriptRef: { cbor } }),
        ),
      )
    })

    it('decodes every certificate and all credential, DRep, relay and BLS components', () => {

      expect(semantic(body.certificates)).toEqual([
        { type: '2', stakeCred: key, poolKeyHash: '40'.repeat(28) },
        {

          type:               '3',
          poolParams:         {

            operator:         '40'.repeat(28),
            vrfKeyHash:       '41'.repeat(32),
            pledge:           '123',
            cost:             '456',
            margin:           ['1', '10'],
            rewardAccount:    account,
            poolOwners:       ['11'.repeat(28)],
            relays:           [
              { type: '0', port: '3001', ipv4: '7f000001', ipv6: '00'.repeat(16) },
              { type: '1', port: null, dnsName: 'relay.example.com' },
              { type: '2', dnsName: 'pool.example.com' },
            ],
            poolMetadata:     anchor,
            blsKey:           { publicKey: '42'.repeat(96), proof: '43'.repeat(48) },
          },
        },
        { type: '4', poolKeyHash: '40'.repeat(28), epoch: '999' },
        { type: '7', stakeCred: key, deposit: '7' },
        { type: '8', stakeCred: script, refund: '8' },
        { type: '9', stakeCred: key, drep: { type: '0', keyHash: '45'.repeat(28) } },
        {

          type:               '10',
          stakeCred:          script,
          poolKeyHash:        '40'.repeat(28),
          drep:               { type: '1', scriptHash: '46'.repeat(28) },
        },
        { type: '11', stakeCred: key, poolKeyHash: '40'.repeat(28), deposit: '11' },
        { type: '12', stakeCred: script, drep: { type: '2' }, deposit: '12' },
        { type: '13', stakeCred: key, poolKeyHash: '40'.repeat(28), drep: { type: '3' }, deposit: '13' },
        { type: '14', committeeColdCred: key, committeeHotCred: script },
        { type: '15', committeeColdCred: script, anchor: null },
        { type: '16', drepCred: key, deposit: '16', anchor },
        { type: '17', drepCred: script, refund: '17' },
        { type: '18', drepCred: key, anchor },
      ])
      expect(body.certificates!.map((cert) => Number(cert.type))).toEqual(coverage.certificateTags)
    })

    it('decodes all governance actions, voter types, votes, anchors and proposal components', () => {

      const actions           = [
        { type: '0', govActionId, guardrailsScriptHash: script.hash },
        { type: '1', govActionId: null, protocolVersion: ['13', '2'] },
        { type: '2', withdrawals: [{ rewardAccount: account, coin: '99' }], guardrailsScriptHash: null },
        { type: '3', govActionId },
        {

          type:               '4',
          govActionId,
          membersToRemove:    [key],
          membersToAdd:       [[script, '1234']],
          quorumThreshold:    ['2', '3'],
        },
        { type: '5', govActionId, constitution: { anchor, scriptHash: script.hash } },
        { type: '6' },
      ]

      expect(semantic(body.proposalProcedures)).toMatchObject(
        actions.map((govAction, i) => ({

          deposit:            String(100 + i),
          rewardAccount:      account,
          govAction,
          anchor,
        })),
      )
      expect(body.proposalProcedures!.map((proposal) => Number(proposal.govAction.type))).toEqual(
        coverage.governanceTags,
      )
      expect(semantic(body.votingProcedures)).toEqual(
        Array.from({ length: 5 }, (_, i) => [
          { type: String(i), credential: (0x70 + i).toString(16).repeat(28) },
          [['66'.repeat(32) + '07', { vote: String(i % 3), anchor: i % 2 ? anchor : null }]],
        ]),
      )
    })

    it('decodes every current protocol parameter including old fields and future-language cost models', () => {

      const action            = body.proposalProcedures![0]!.govAction

      if (!('protocolParamUpdate' in action)) {

        throw new Error('Fixture must contain a parameter update')
      }

      const expected          = {

        minfeeA:              '44',
        minfeeB:              '155381',
        maxBlockBodySize:     '65536',
        maxTransactionSize:   '16384',
        maxBlockHeaderSize:   '1100',
        keyDeposit:           '2000000',
        poolDeposit:          '500000000',
        maximumEpoch:         '18',
        nOpt:                 '500',
        poolPledgeInfluence:  ['3', '10'],
        expansionRate:        ['3', '1000'],
        treasuryGrowthRate:   ['1', '5'],
        minPoolCost:          '170000000',
        coinPerUtxoByte:      '4310',
        costModels:           [0, 1, 2, 3, 255].map((i) => [String(i), ['-1', '0', String(i + 1)]]),
        executionCosts:       [
          ['577', '10000'],
          ['721', '10000000'],
        ],
        maxTxExUnits:         ['100', '200'],
        maxBlockExUnits:      ['300', '400'],
        maxValueSize:         '5000',
        collateralPercentage: '150',
        maxCollateralInputs:  '3',
        poolVotingThresholds: Array.from({ length: 5 }, (_, i) => [String(i + 1), '10']),
        drepVotingThresholds: Array.from({ length: 10 }, (_, i) => [String(i + 1), '10']),
        minCommitteeSize:     '7',
        committeeTermLimit:   '146',
        govActionValidityPeriod: '6',
        govActionDeposit:     '100000000000',
        drepDeposit:          '500000000',
        drepInactivityPeriod: '20',
        minFeeRefScriptCostPerByte: ['15', '1'],
        maxRefScriptSizePerBlock: '1000000',
        maxRefScriptSizePerTx: '200000',
        refScriptCostStride:  '25600',
        refScriptCostMultiplier: ['6', '5'],
        // Keep historical serializer bytes, with w49's current name for tag 55.
        ...Object.fromEntries(parameters.entries.map((entry) => [
          entry.name === 'refInputsCostPerMultiAssetPolicy' ? 'refInputsCostPerMultiAssetByte' : entry.name, entry.expected,
        ])),
      }

      expect(Object.keys(expected)).toHaveLength(coverage.parameterKeys.length)
      expect(semantic(action.protocolParamUpdate)).toEqual(expected)
    })

    it('decodes all witness fields, script languages, native scripts and redeemer purposes', () => {

      const witness           = current.witnessSet

      expect(witness.keyOrder!.map(Number)).toEqual(coverage.witnessKeys)
      expect(semantic(witness)).toMatchObject({

        vKeyWitness:          [{ vkey: 'a0'.repeat(32), signature: 'a1'.repeat(64) }],
        nativeScript:         nativeScripts,
        bootstrapWitness:     [
          {

            publicKey:        'a2'.repeat(32),
            signature:        'a3'.repeat(64),
            chainCode:        'a4'.repeat(32),
            attributes:       'a0',
          },
        ],
        plutusV1Script:       ['7631'],
        plutusV2Script:       ['7632'],
        plutusV3Script:       ['7633'],
        plutusV4Script:       ['7634'],
        redeemers:            Array.from({ length: 7 }, (_, i) => ({

          tag:                String(i),
          index:              String(100 + i),
          data:               constr(String(i)),
          exUnits:            [String(i + 1), String(i + 2)],
        })),
      })
    })

    it('retains every Plutus data family using the existing wire-oriented constructor and bignum model', () => {

      const data              = current.witnessSet.plutusData!
      const tags              = [
        ...Array.from({ length: 7 }, (_, i) => 121 + i),
        ...Array.from({ length: 121 }, (_, i) => 1280 + i),
      ]

      expect(semantic(data.slice(0, tags.length))).toEqual(
        tags.map((tag) => ({

          type:               'constr',
          constructor:        String(tag < 1280 ? tag - 121 : tag),
          fields:             [integer(String(tag))],
          tag:                String(tag),
        })),
      )
      // The legacy model keeps compact tags 1280+ unchanged, adds 7 for tag
      // 102, and stores bignum magnitudes as tagged bytes. These are not UPLC
      // constructor alternatives or normalized mathematical bignums.
      const expectedData: unknown[] = [
        { type: 'constr', constructor: '135', fields: [integer('7')], tag: '102' },
        {

          type:               'map',
          map:                [
            [
              { type: 'bytes', bytes: '6b' },
              { type: 'list', list: [integer('1'), integer('-2')] },
            ],
          ],
        },
        { type: 'list', list: [integer('3'), { type: 'bytes', bytes: '76' }] },
        integer('9007199254740993'),
        integer('-9007199254740993'),
        { type: 'bytes', bytes: '706c75747573' },
        { type: 'bytes', bytes: '010000000000000000', tag: '2' },
        { type: 'bytes', bytes: '010000000000000000', tag: '3' },
        { type: 'bytes', bytes: '010203', chunkSizes: [2, 1] },
      ]

      expect(semantic(data.slice(tags.length))).toEqual(expectedData)
    })

    it('decodes all auxiliary fields and recursively typed metadata without losing integer precision', () => {

      expect(semantic(current.auxiliaryData)).toEqual({

        format:               'alonzo',
        metadata,
        nativeScripts,
        plutusV1Scripts:      ['7631'],
        plutusV2Scripts:      ['7632'],
        plutusV3Scripts:      ['7633'],
        plutusV4Scripts:      ['7634'],
      })
    })
  })

  it.each(['metadata', 'array', 'null'] as const)(
    'decodes the %s auxiliary envelope and legacy hash-only guards',
    (format) => {

      const decoded           = codec.decodeDijkstraSubmissionCbor(coverage.variants[format])

      expect(semantic(decoded.body.guards)).toEqual([{ ...key, hashOnly: true }])
      expect(semantic(decoded.auxiliaryData)).toEqual(
        format === 'null'
          ? null
          : {

              format:         format === 'metadata' ? 'shelley' : 'allegra',
              metadata,
              ...(format === 'array' ? { nativeScripts } : {}),
            },
      )
    },
  )
})

it('agrees across models after independent expected-value checks, including original byte payloads', () => {

  expect(semantic(buffers.decodeDijkstraSubmissionCbor(raw))).toEqual(
    semantic(strings.decodeDijkstraSubmissionCbor(raw)),
  )
})

it('covers all field keys in the retained pinned CDDL and protects independent evidence checksums', () => {

  const cddl                  = readFileSync(
    new URL('../../test-fixtures/dijkstra/pinned-ledger.cddl', import.meta.url),
    'utf8',
  )
  const rule                  = (name: string) => cddl.split(new RegExp(`^${name} =`, 'm'))[1]!.split(/\n\n/)[0]!
  const keys                  = (name: string) =>
    [...rule(name).matchAll(/[,{]\s*\??\s*(\d+)\s*:/g)].map((match) => Number(match[1]))
  const tags                  = (name: string) =>
    [...rule(name).matchAll(/\b[a-z]\w*\b/g)].map((match) => Number(rule(match[0]).match(/\d+/)![0]))

  expect(keys('transaction_body')).toEqual(coverage.parentKeys)
  expect(keys('sub_transaction_body')).toEqual(coverage.childKeys)
  expect(keys('transaction_witness_set')).toEqual(coverage.witnessKeys)
  expect(keys('protocol_param_update')).toEqual(coverage.parameterKeys)
  expect(keys('auxiliary_data_map')).toEqual(coverage.auxiliaryKeys)
  expect(tags('certificate')).toEqual(coverage.certificateTags)
  expect(tags('gov_action')).toEqual(coverage.governanceTags)
  expect(tags('native_script')).toEqual(coverage.nativeScriptTags)
  expect(
    rule('redeemer_tag')
      .replace(/;[^\n]*/g, '')
      .match(/\d+/g)!
      .map(Number),
  ).toEqual(coverage.redeemerTags)
  expect(
    [...rule('constr<a0>').matchAll(/#6\.(\d+)/g)].map((match) => Number(match[1])).sort((a, b) => a - b),
  ).toEqual([...coverage.plutusConstructorTags].sort((a, b) => a - b))

  for (const [file, expected] of Object.entries(manifest)) {

    const bytes               = readFileSync(new URL(`../../test-fixtures/dijkstra/${file}`, import.meta.url))

    expect(bytes.length).toBe(expected.bytes)
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(expected.sha256)
  }
})
