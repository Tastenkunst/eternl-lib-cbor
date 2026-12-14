import {
  type AuxiliaryData,
  type SubTransactionBody,
  type TransactionBody,
  type TransactionWitnessSet,
}                             from '../decode-buffer/types'
import {
  encodePublicKeyHashBuffer,
}                             from '../lib'
import { type FactCollector } from './collector'
import {
  collectMetadata,
  collectPlutusReferences,
}                             from './data'
import { collectGovernance }  from './governance'
import {
  collectAssets,
  collectOutput,
}                             from './outputs'
import {
  collectNativeScript,
  collectPlutusScript,
}                             from './scripts'

// Shared appearance rules preserve the version-1 historical result. Dijkstra
// supplies its own original tuple, parent outcome and additional body fields.
export const collectTransactionFields = (collector: FactCollector, body: TransactionBody | SubTransactionBody,
  witnesses: TransactionWitnessSet, auxiliary: AuxiliaryData | null | undefined): void => {

  const effect                = collector.facts.isValid ? 'applied' : 'unapplied'

  for (const [role, inputs] of [['normal', body.inputs], ['collateral', 'collateralInputs' in body ? body.collateralInputs : undefined], ['reference', body.referenceInputs]] as const) {

    inputs?.forEach((input, index) => {

      collector.visit()

      const outputIndex       = input.index.toNumber()

      if (!Number.isSafeInteger(outputIndex) || outputIndex < 0) throw new Error('Invalid input fact output index')

      collector.facts.inputs.push({ role, index, transactionId: input.transactionId.toString('hex'), outputIndex })
    })
  }
  body.outputs.forEach((output, index) => collectOutput(collector, output, { path: `/body/outputs/${index}`, reason: 'output', effect }))
  if ('collateralReturn' in body && body.collateralReturn) collectOutput(collector, body.collateralReturn,
    { path: '/body/collateralReturn', reason: 'collateral-return', effect: collector.facts.isValid ? 'unapplied' : 'applied' })
  collectAssets(collector, body.mint, { path: '/body/mint', reason: 'mint', effect })
  body.guards?.forEach((credential, index) => collector.credential(credential, 'unspecified',
    { path: `/body/guards/${index}`, reason: collector.facts.era === 8 ? 'guard' : 'required-signer', effect }))
  collectGovernance(collector, body, effect)

  witnesses.vKeyWitness?.forEach((witness, index) => collector.hash(encodePublicKeyHashBuffer(witness.vkey), 'key', 'unspecified',
    { path: `/witnessSet/vKeyWitness/${index}/vkey`, reason: 'key-witness', effect: 'observed' }))
  witnesses.nativeScript?.forEach((script, index) => collectNativeScript(collector, script, `/witnessSet/nativeScript/${index}`))
  witnesses.plutusData?.forEach((data, index) => collectPlutusReferences(collector, data, `/witnessSet/plutusData/${index}`, 'datum-bytes'))
  witnesses.redeemers?.forEach((redeemer, index) => collectPlutusReferences(collector, redeemer.data,
    `/witnessSet/redeemers/${index}/data`, 'redeemer-bytes'))
  for (const [language, scripts] of [[1, witnesses.plutusV1Script], [2, witnesses.plutusV2Script], [3, witnesses.plutusV3Script], [4, witnesses.plutusV4Script]] as const) {

    scripts?.forEach((script, index) => collectPlutusScript(collector, script, language, `/witnessSet/plutusV${language}Script/${index}`))
  }
  if (auxiliary) {

    auxiliary.metadata?.forEach(([label, data], index) => {

      collector.visit()
      collector.facts.metadataLabels.push(label.toFixed(0))
      collectMetadata(collector, data, label.toFixed(0), `/auxiliaryData/metadata/${index}`)
    })
    if ('nativeScripts' in auxiliary) auxiliary.nativeScripts?.forEach((script, index) => collectNativeScript(collector, script, `/auxiliaryData/nativeScripts/${index}`))
    for (const [language, scripts] of [
      [1, 'plutusV1Scripts' in auxiliary ? auxiliary.plutusV1Scripts : undefined],
      [2, 'plutusV2Scripts' in auxiliary ? auxiliary.plutusV2Scripts : undefined],
      [3, 'plutusV3Scripts' in auxiliary ? auxiliary.plutusV3Scripts : undefined],
      [4, 'plutusV4Scripts' in auxiliary ? auxiliary.plutusV4Scripts : undefined],
    ] as const) {

      scripts?.forEach((script, index) => collectPlutusScript(collector, script, language, `/auxiliaryData/plutusV${language}Scripts/${index}`))
    }
  }
}
