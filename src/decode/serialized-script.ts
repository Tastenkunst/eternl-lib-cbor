import {
  type EncodedNativeScript,
  type EncodedScript,
}                             from '../encode/types'
import {
  type CborBuffer,
  type CborByteString,
  isCborArray,
  isCborNumber,
}                             from '../lib'
import { decodeTuple }        from '../lib/tuple-encoding'
import { attachBytes }        from './common'

// A ledger script field carries opaque Plutus bytes. UPLC inspection is a
// separate API and must not determine acceptance of this serialization layer.
export const decodeSerializedScriptValue = <Native, Bytes>(
  source:                     EncodedScript,
  native:                     (script: EncodedNativeScript) => Native,
  bytes:                      (script: CborBuffer | CborByteString) => Bytes,
) => {

  if (!isCborArray(source) || source.length !== 2 || !isCborNumber(source[0])) {

    throw new Error('Expected serialized script tuple')
  }

  const type                  = source[0]

  if (!type.mod(1).eq(0) || type.lt(0) || type.gt(4)) { throw new Error(`Unknown script type: ${type}`) }

  const script                = type.eq(0) ? native(source[1] as EncodedNativeScript) : bytes(source[1] as CborBuffer | CborByteString)

  return decodeTuple(attachBytes({ type, script }, source), source)
}
