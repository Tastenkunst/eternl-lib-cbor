import {
  describe,
  expect,
  it,
}                             from 'vitest'

import vectors                from '../../test-fixtures/dijkstra/script-integrity.json'
import {
  createPlutusInteger,
  createSubTransaction,
  decodeTransactionCbor,
}                             from '../decode'
import {
  decodeDijkstraSubmissionCbor,
}                             from '../decode/dijkstra'
import { cn }                 from '../lib'
import {
  type PlutusLanguage,
  computeScriptIntegrityHash,
}                             from './scriptIntegrity'

const decode                  = (vector: (typeof vectors.cases)[number]) =>
  vector.era === 'dijkstra'
    ? decodeDijkstraSubmissionCbor(vector.cborHex)
    : decodeTransactionCbor(vector.cborHex)!
const v4                      = vectors.cases.find((vector) => vector.name === 'dijkstra-v4')!
const options                 = { languages: ['PlutusV4'] as PlutusLanguage[], costModels: vectors.costModels }

describe('script integrity against the pinned Haskell CLI', () => {

  for (const vector of vectors.cases) {

    it(`matches ${vector.name}`, () => {

      const tx                = decode(vector)
      const expected          = tx.body.scriptDataHash!.toString()
      const settings          = {

        languages:            vector.languages as PlutusLanguage[],
        costModels:           {

          ...vectors.costModels,
          PlutusV4:
            'firstCost' in vector
              ? [cn(String(vector.firstCost)), ...vectors.costModels.PlutusV4.slice(1)]
              : vectors.costModels.PlutusV4,
        },
        ...(!tx.witnessSet.redeemers && vector.era === 'dijkstra'
          ? { redeemerEncoding: 'map' as const }
          : {}),
      }

      expect(expected).toMatch(/^[0-9a-f]{64}$/)
      expect(computeScriptIntegrityHash(tx, settings)).toEqual({

        providedHash:         expected,
        computedHash:         expected,
        missingCostModels:    [],
        unsupportedCostModels: [],
      })
      // Also exercise authored redeemers without relying on the tracked wire bytes.
      expect(computeScriptIntegrityHash(tx, { ...settings, redeemerEncoding: 'map' }).computedHash).toBe(
        expected,
      )

      if ('firstCost' in vector) {

        expect(
          computeScriptIntegrityHash(tx, {

            ...settings,
            costModels:       { ...settings.costModels, PlutusV4: settings.costModels.PlutusV4.map(Number) },
          }).computedHash,
        ).not.toBe(expected)
      }
    })
  }

  it('orders and deduplicates mixed language views including the historical V1 encoding', () => {

    const tx                  = decode(vectors.cases.find((vector) => vector.name === 'dijkstra-all-languages')!)
    const languages: PlutusLanguage[] = [
      'PlutusV4',
      'PlutusV1',
      'PlutusV3',
      'PlutusV4',
      'PlutusV2',
      'PlutusV1',
    ]

    expect(computeScriptIntegrityHash(tx, { ...options, languages }).computedHash).toBe(
      tx.body.scriptDataHash!.toString(),
    )
  })

  it('accepts V4 cost models by language name or numeric ID and reports a missing model', () => {

    const tx                  = decode(v4)

    expect(
      computeScriptIntegrityHash(tx, {

        ...options,
        costModels:           { 3: vectors.costModels.PlutusV4 },
      }).computedHash,
    ).toBe(tx.body.scriptDataHash!.toString())
    expect(computeScriptIntegrityHash(tx, { languages: ['PlutusV4'] })).toMatchObject({

      missingCostModels:      ['PlutusV4'],
      unsupportedCostModels:  [],
    })
  })

  it('uses Dijkstra map encoding for an authored child with no attached script or tracked redeemers', () => {

    const tx                  = decode(v4)
    const { fee, ...body }    = tx.body
    const child               = createSubTransaction(
      body,
      {

        ...tx.witnessSet,
        redeemers:            [...tx.witnessSet.redeemers!],
      },
      null,
    )

    expect(computeScriptIntegrityHash(child, options).computedHash).toBe(tx.body.scriptDataHash!.toString())
    expect(child.body).not.toHaveProperty('fee')
    expect(child.witnessSet.redeemers).not.toHaveProperty('bytes')
  })

  it('recomputes edited redeemers and budgets when explicitly requested', () => {

    const tx                  = decode(v4)
    const original            = tx.body.scriptDataHash!.toString()
    const redeemer            = tx.witnessSet.redeemers![0]!
    const settings            = { ...options, redeemerEncoding: 'map' as const }

    redeemer.exUnits          = [cn(1901), cn(500001)] as never
    expect(computeScriptIntegrityHash(tx, settings).computedHash).toBe(
      decode(
        vectors.cases.find((vector) => vector.name === 'dijkstra-v4-budget')!,
      ).body.scriptDataHash!.toString(),
    )
    redeemer.exUnits          = [cn(1900), cn(500000)] as never
    redeemer.data             = createPlutusInteger(cn(43) as never)
    expect(computeScriptIntegrityHash(tx, settings).computedHash).toBe(
      decode(
        vectors.cases.find((vector) => vector.name === 'dijkstra-v4-redeemer')!,
      ).body.scriptDataHash!.toString(),
    )
    expect(tx.body.scriptDataHash!.toString()).toBe(original)
  })
})
