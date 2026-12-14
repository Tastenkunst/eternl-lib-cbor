import {
  type PlutusData,
  type TransactionMetadatum,
}                             from '../decode-buffer/types'
import { type FactCollector } from './collector'

// Iterative traversal keeps data depth off the JavaScript call stack. Tagged
// bignum payloads are integers, even when their representation is 28 bytes.
export const collectPlutusReferences = (collector: FactCollector, data: PlutusData, path: string, reason: string): void => {

  const pending               = [{ data, path }]
  while (pending.length) {

    collector.visit()
    const current             = pending.pop()!
    const value               = current.data
    if ('bytes' in value && value.type === 'bytes' && !value.tag && value.bytes.length === 28) {

      collector.hash(value.bytes, 'unknown', 'unspecified', { path: current.path, reason, effect: 'observed' })
    }
    if ('fields' in value) value.fields.forEach((child, index) => pending.push({ data: child, path: `${current.path}/fields/${index}` }))
    if ('list' in value) value.list.forEach((child, index) => pending.push({ data: child, path: `${current.path}/list/${index}` }))
    if ('map' in value) value.map.forEach(([key, child], index) => {

      pending.push({ data: child, path: `${current.path}/map/${index}/value` })
      pending.push({ data: key, path: `${current.path}/map/${index}/key` })
    })
  }
}

export const collectMetadata = (collector: FactCollector, data: TransactionMetadatum, label: string, path: string): void => {

  const pending               = [{ data, path }]
  while (pending.length) {

    collector.visit()
    const current             = pending.pop()!
    const value               = current.data
    if ('text' in value) collector.facts.metadataText.push({ label, path: current.path, text: value.text.toString() })
    if ('bytes' in value && value.type === 'bytes' && value.bytes.length === 28) {

      collector.hash(value.bytes, 'unknown', 'unspecified', { path: current.path, reason: 'metadata-bytes', effect: 'observed' })
    }
    if ('list' in value) value.list.forEach((child, index) => pending.push({ data: child, path: `${current.path}/list/${index}` }))
    if ('map' in value) value.map.forEach(([key, child], index) => {

      pending.push({ data: child, path: `${current.path}/map/${index}/value` })
      pending.push({ data: key, path: `${current.path}/map/${index}/key` })
    })
  }
}
