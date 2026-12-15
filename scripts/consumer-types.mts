import {
  type CborArray,
  type CborMap,
  type CborNumber,
  type CborValue,
  type EncodingInfo,
  cn,
  getMapValue,
  isCborArray,
  isCborBuffer,
  isCborByteString,
  isCborMap,
  isCborNumber,
  isCborString,
  isCborTag,
  isCborTextString,
}                             from '@eternl/cbor/codec'
import type * as Hex          from '@eternl/cbor/decode/types'
import type * as Bytes        from '@eternl/cbor/decode-buffer/types'
import {
  type MetadatumJson,
  toMetadatumJson,
}                             from '@eternl/cbor/metadata'

// Untrusted inputs can be passed to all guards but must be narrowed before use.
type Guard                    = typeof isCborArray | typeof isCborBuffer | typeof isCborByteString
                              | typeof isCborMap | typeof isCborNumber | typeof isCborString
                              | typeof isCborTag | typeof isCborTextString
declare const input:          Parameters<Guard>[0]
// @ts-expect-error Guard inputs are unknown.
const unchecked: string       = input

declare const array:          CborArray
declare const map:            CborMap
declare const info:           EncodingInfo
const element: CborValue      = array[0]
const entry: [CborValue, CborValue] = map[0]!
// @ts-expect-error A raw array element needs narrowing.
const text: string            = array[0]
// @ts-expect-error A raw map entry can have non-string keys and values.
const pair: [string, string]  = map[0]!
// @ts-expect-error Map encoding records the original keys, including non-numeric ones.
const order: number[]         = info.keyOrder!

declare const labels:         CborMap<CborNumber, string>
const label: string | undefined = getMapValue(labels, 42)
const byNumber                = getMapValue(labels, cn(42))
// @ts-expect-error A numeric label cannot be looked up by an object.
getMapValue(labels, { id: 42 })

declare const byron:          Hex.ByronTxInUnknown | Bytes.ByronTxInUnknownBuffer
                              | Hex.ByronTxWitnessUnknown | Bytes.ByronTxWitnessUnknownBuffer
declare const tx:             Hex.ByronTx | Bytes.ByronTxBuffer
const raw: CborValue          = byron.value
// @ts-expect-error Unknown Byron payloads need a CBOR type guard.
const payload: string         = byron.value
// @ts-expect-error Attribute values are raw CBOR.
const attribute: string       = tx.attributes[0]![1]

declare const datum:          Hex.TransactionMetadatum
const json                    = toMetadatumJson(datum)
const metadata: MetadatumJson = json
// @ts-expect-error Metadata can also contain numbers, lists and maps.
const scalar: string          = json
if (typeof json === 'object' && !Array.isArray(json)) {

  // @ts-expect-error The same constraints apply to nested values.
  const nested: boolean       = json.field
}
