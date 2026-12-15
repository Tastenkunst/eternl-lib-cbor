import {
  decodeTransactionCbor,
}                             from '../decode-buffer'
import {
  decodeDijkstraSubmissionCbor,
}                             from '../decode-buffer/dijkstra'
import {
  type AuxiliaryData,
  type SubTransactionBody,
  type TransactionBody,
  type TransactionWitnessSet,
}                             from '../decode-buffer/types'
import {
  encodeTransactionHashBuffer,
}                             from '../lib'
import { readCborArrayItems } from '../lib/reader'
import {
  createFactsBudget,
  FactCollector,
}                             from './collector'
import {
  collectDijkstraAccounts,
}                             from './dijkstra-accounts'
import {
  collectTransactionFields,
}                             from './fields'
import {
  type FactsOptions,
  type TransactionFacts,
}                             from './types'

type Observed<T>              = Omit<T, 'effect'> & { effect: 'observed' }
export type PendingFacts      = Omit<TransactionFacts, 'isValid' | 'credentials' | 'addresses' | 'assets' | 'events'> & {
  credentials: Observed<TransactionFacts['credentials'][number]>[]
  addresses: Observed<TransactionFacts['addresses'][number]>[]
  assets: Observed<TransactionFacts['assets'][number]>[]
  events: Observed<TransactionFacts['events'][number]>[]
}
export type PendingBodyFacts  = { transactionId: string, bodyCbor: string, childIndex: number | null, facts: PendingFacts }
export type PendingTransactionFacts = { parent: PendingBodyFacts, children: PendingBodyFacts[] }

/** Submission bytes contain no producer outcome. Reuse appearance extraction,
 * but expose neither validity nor applied/unapplied ledger effects. */
export const extractPendingTransactionFacts = (cbor: Buffer, era: number, options: FactsOptions = {}): PendingTransactionFacts => {

  if (!Buffer.isBuffer(cbor) || !cbor.length || cbor.length > 16 * 1024 * 1024 || !Number.isInteger(era) || era < 2 || era > 8) {

    throw new Error('Invalid pending transaction facts input')
  }

  const budget                = createFactsBudget(options)

  const collect               = (body: TransactionBody | SubTransactionBody, witnesses: TransactionWitnessSet,
    auxiliary: AuxiliaryData | null | undefined, bytes: Buffer, childIndex: number | null): PendingBodyFacts => {

    budget.visit()

    // The collector visits both validity branches. This internal selector only
    // labels them; every label is replaced before observations leave this API.
    const collector           = new FactCollector(era, true, options, budget)

    collectTransactionFields(collector, body, witnesses, auxiliary)

    if (era === 8) collectDijkstraAccounts(collector, body)

    const { isValid, credentials, addresses, assets, events, ...rest } = collector.facts
    const observed            = <T>(fact: T): Observed<T> => ({ ...fact, effect: 'observed' })

    return { transactionId: encodeTransactionHashBuffer(bytes).toString('hex'), bodyCbor: bytes.toString('hex'), childIndex,
      facts: { ...rest, credentials: credentials.map(observed), addresses: addresses.map(observed), assets: assets.map(observed), events: events.map(observed) } }
  }

  if (era === 8) {

    const decoded             = decodeDijkstraSubmissionCbor(cbor, { validate: true })

    return { parent: collect(decoded.body, decoded.witnessSet, decoded.auxiliaryData, decoded.txBodyCbor, null),
      children: decoded.body.subTransactions.map((child, index) => collect(child.body, child.witnessSet, child.auxiliaryData, child.txBodyCbor, index)) }
  }

  const parts                 = readCborArrayItems(cbor, 0)
  const decoded               = decodeTransactionCbor(cbor)

  if (parts.nextOffset !== cbor.length || parts.items.length !== (era < 5 ? 3 : 4) || !decoded || decoded.body.subTransactions
    || decoded.body.directDeposits || decoded.body.accountBalanceIntervals || decoded.witnessSet.plutusV4Script
    || decoded.body.keyOrder?.some(key => Number(key) > 22)
    || decoded.auxiliaryData && 'plutusV4Scripts' in decoded.auxiliaryData && decoded.auxiliaryData.plutusV4Scripts) {

    throw new Error('Unsupported pending transaction fields')
  }

  return { parent: collect(decoded.body, decoded.witnessSet, decoded.auxiliaryData, parts.items[0]!, null), children: [] }
}
