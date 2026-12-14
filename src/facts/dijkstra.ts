import {
  decodeDijkstraBlockTransactionCbor,
}                             from '../decode-buffer/dijkstra'
import {
  type DijkstraTransactionComponents,
}                             from '../decode-buffer/dijkstra-types'
import {
  type AuxiliaryData,
  type SubTransactionBody,
  type TransactionBody,
  type TransactionWitnessSet,
}                             from '../decode-buffer/types'
import {
  createFactsBudget,
  DIJKSTRA_TRANSACTION_FACTS_VERSION,
  FactCollector,
}                             from './collector'
import {
  collectDijkstraAccounts,
}                             from './dijkstra-accounts'
import {
  type DijkstraBodyFacts,
  type DijkstraTransactionFacts,
}                             from './dijkstra-types'
import {
  collectTransactionFields,
}                             from './fields'
import { type FactsOptions }  from './types'

/** Original in-block Dijkstra tuple only. Submission compatibility flags are
 * not inclusion outcomes; children inherit the enclosing producer outcome. */
export const extractDijkstraTransactionFacts = (cbor: Buffer, options: FactsOptions = {}): DijkstraTransactionFacts => {

  if (!Buffer.isBuffer(cbor) || cbor.length < 1 || cbor.length > 16 * 1024 * 1024) throw new Error('Invalid Dijkstra facts bytes')

  const budget                = createFactsBudget(options)
  const decoded               = decodeDijkstraBlockTransactionCbor(cbor)
  const collect = (frame: DijkstraTransactionComponents, body: TransactionBody | SubTransactionBody,
    witnesses: TransactionWitnessSet, auxiliary: AuxiliaryData | null | undefined, childIndex: number | null): DijkstraBodyFacts => {

    budget.visit()

    const collector           = new FactCollector(8, decoded.txIsValid, options, budget)

    collectTransactionFields(collector, body, witnesses, auxiliary)
    collectDijkstraAccounts(collector, body)

    return {

      transactionId:          frame.txHash.toString('hex'),
      bodyCbor:               frame.txBodyCbor.toString('hex'),
      childIndex,
      envelope:               childIndex === null ? 'dijkstra-parent' : 'dijkstra-child',
      envelopePath:           childIndex === null ? '' : `/body/subTransactions/${childIndex}`,
      validitySource:         childIndex === null ? 'producer' : 'parent-producer',
      facts:                  collector.facts,
    }
  }
  const parent                = collect(decoded, decoded.body, decoded.witnessSet, decoded.auxiliaryData, null)
  const children              = decoded.body.subTransactions.map((child, index) =>
    collect(child, child.body, child.witnessSet, child.auxiliaryData, index))

  return { version: DIJKSTRA_TRANSACTION_FACTS_VERSION, era: 8, producerValid: decoded.txIsValid, parent, children }
}
