import {
  decodeByronTxAuxCbor,
  decodeTransactionCbor,
  decodeTransactionOutput,
}                             from '../decode-buffer'
import {
  type EncodedTransactionOutput,
}                             from '../encode/types'
import { decodeCbor }         from '../lib'
import { FactCollector }      from './collector'
import {
  collectTransactionFields,
}                             from './fields'
import { collectOutput }      from './outputs'
import {
  type FactLocation,
  type FactsOptions,
  type TransactionFacts,
}                             from './types'

const checkInput = (cbor: Buffer, era: number, maximumEra = 7): void => {

  if (!Number.isInteger(era) || era < 1 || era > maximumEra) throw new Error('Unsupported transaction facts era')
  if (!Buffer.isBuffer(cbor) || cbor.length < 1 || cbor.length > 16 * 1024 * 1024) throw new Error('Invalid transaction facts bytes')
}

/** Extract neutral appearances from original CBOR. Input addresses require a
 * separately resolved output occurrence; inputs here retain encoded positions. */
export const extractTransactionFacts = (cbor: Buffer, era: number, options: FactsOptions = {}): TransactionFacts => {

  checkInput(cbor, era)
  if (era === 1) {

    const decoded             = decodeByronTxAuxCbor(cbor)
    if (!decoded) throw new Error('Cannot decode Byron transaction facts')
    const collector           = new FactCollector(era, true, options)
    decoded.tx.inputs.forEach((input, index) => {

      collector.visit()
      if (input.kind !== 'utxo') throw new Error('Unsupported Byron input fact')
      collector.facts.inputs.push({ role: 'normal', index, transactionId: input.transactionId.toString('hex'), outputIndex: input.index.toNumber() })
    })
    decoded.tx.outputs.forEach((output, index) => {

      collector.visit()
      if (!output.address.bytes) throw new Error('Missing original Byron address bytes')
      collector.facts.addresses.push({ address: output.address.bytes.toString('hex'), path: `/body/outputs/${index}/address`, reason: 'output', effect: 'applied' })
    })
    // Byron witnesses do not identify Shelley payment/stake credentials. Keep
    // their exact evidence without inventing an address-root mapping.
    decoded.witnesses.forEach((witness, index) => collector.event(`byron-witness:${witness.type}`, witness.bytes,
      { path: `/witnessSet/${index}`, reason: 'byron-witness', effect: 'observed' }))
    return collector.facts
  }

  const decoded               = decodeTransactionCbor(cbor)
  if (!decoded) throw new Error('Cannot decode transaction facts')
  const body                  = decoded.body
  const witnesses             = decoded.witnessSet
  const auxiliary             = decoded.auxiliaryData
  if (body.subTransactions || body.directDeposits || body.accountBalanceIntervals || witnesses.plutusV4Script ||
    (auxiliary && 'plutusV4Scripts' in auxiliary && auxiliary.plutusV4Scripts) || body.keyOrder?.some(key => Number(key) > 22)) {

    throw new Error('Unsupported future transaction facts fields')
  }
  const collector             = new FactCollector(era, decoded.isValid !== false, options)
  collectTransactionFields(collector, body, witnesses, auxiliary)
  return collector.facts
}

/** Facts from a resolved Shelley-family input's original creating output. The
 * caller supplies occurrence provenance and the input's validity branch. */
export const extractOutputFacts = (cbor: Buffer, era: number, location: FactLocation, options: FactsOptions = {}): Pick<TransactionFacts, 'credentials' | 'addresses' | 'assets'> => {

  checkInput(cbor, era, 8)
  if (era === 1) throw new Error('Byron input addresses require their archived address bytes')
  const collector             = new FactCollector(era, true, options)
  collectOutput(collector, decodeTransactionOutput(decodeCbor(cbor, { trackPositions: true }) as EncodedTransactionOutput), location)
  return { credentials: collector.facts.credentials, addresses: collector.facts.addresses, assets: collector.facts.assets }
}
