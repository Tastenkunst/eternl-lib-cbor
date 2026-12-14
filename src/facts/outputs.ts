import { decodePlutusData }   from '../decode-buffer'
import {
  type Address,
  type MultiAsset,
  type TransactionOutput,
}                             from '../decode-buffer/types'
import { encodeAddress }      from '../encode'
import {
  type EncodedPlutusData,
}                             from '../encode/types'
import { decodeCbor }         from '../lib'
import { type FactCollector } from './collector'
import {
  collectPlutusReferences,
}                             from './data'
import {
  collectReferenceScript,
}                             from './scripts'
import { type FactLocation }  from './types'

export const collectAddress = (collector: FactCollector, address: Address, location: FactLocation): void => {

  collector.visit()
  collector.facts.addresses.push({ address: encodeAddress(address).toString('hex'), ...location })
  if ('paymentCred' in address) collector.credential(address.paymentCred, 'payment', { ...location, path: `${location.path}/payment` })
  if ('stakeCred' in address) collector.credential(address.stakeCred, 'stake', { ...location, path: `${location.path}/stake` })
}

export const collectAssets = (collector: FactCollector, assets: MultiAsset | undefined, location: FactLocation): void => {

  // These are encoded appearances, including historical duplicates and zeros.
  // Ledger-normalized quantities remain a separate versioned UTxO projection.
  assets?.forEach(([policy, names], policyIndex) => {

    const path                = `${location.path}/${policyIndex}`
    collector.hash(policy, 'script', 'unspecified', { ...location, path, reason: 'asset-policy' })
    names.forEach(([name, quantity], nameIndex) => {

      collector.visit()
      collector.facts.assets.push({ policy: policy.toString('hex'), name: name.toString('hex'), quantity: quantity.toFixed(0),
        ...location, path: `${path}/${nameIndex}` })
    })
  })
}

export const collectOutput = (collector: FactCollector, output: TransactionOutput, location: FactLocation): void => {

  collectAddress(collector, output.address, { ...location, path: `${location.path}/address` })
  collectAssets(collector, output.amount.multiasset, { ...location, path: `${location.path}/assets` })
  if (output.datum && 'data' in output.datum) {

    collectPlutusReferences(collector, decodePlutusData(decodeCbor(output.datum.data) as EncodedPlutusData),
      `${location.path}/datum`, 'inline-datum-bytes')
  }
  if (output.scriptRef) collectReferenceScript(collector, output.scriptRef.cbor, `${location.path}/scriptRef`)
}
