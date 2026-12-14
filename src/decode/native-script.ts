import {
  type EncodedNativeScript,
}                             from '../encode/types'
import {
  type CborArray,
  type CborTag,
  type EncodingInfo,
  createCborArray,
  isCborTag,
  updateEncodingInfo,
}                             from '../lib'

// Both semantic representations share the traversal; their leaf/hash factories
// stay with the owning decoder. Finish one child at a time without recursion.
export const decodeNativeScriptTree = <T extends EncodingInfo & { type: EncodedNativeScript[0] }>(
  root:                       EncodedNativeScript,
  leaf:                       (script: EncodedNativeScript) => T,
  branch:                     (script: EncodedNativeScript, children: CborArray<T>) => T
): T => {

  type Frame                  = { source: EncodedNativeScript, children: CborArray<EncodedNativeScript>, decoded: CborArray<T> }
  const pending               = [] as Frame[]
  let source                  = root

  for (;;) {

    const kind                = source[0].toNumber()
    let value: T

    if (kind === 1 || kind === 2 || kind === 3) {

      const encoded           = source[kind === 3 ? 2 : 1] as CborArray<EncodedNativeScript> | CborTag<CborArray<EncodedNativeScript>>
      const children          = (isCborTag(encoded) ? encoded.value : encoded) as CborArray<EncodedNativeScript>
      const decoded           = createCborArray<T>()

      if (isCborTag(encoded)) { decoded.tag = encoded.tag }

      updateEncodingInfo(decoded, children)

      if (children.length) {

        pending.push({ source, children, decoded })
        source                = children[0]!
        continue
      }

      value                   = branch(source, decoded)
    }
    else {

      value                   = leaf(source)
    }

    value.type                = source[0]
    updateEncodingInfo(value, source)

    for (;;) {

      const parent            = pending.at(-1)

      if (!parent)            { return value }

      parent.decoded.push(value)

      if (parent.decoded.length < parent.children.length) {

        source                = parent.children[parent.decoded.length]!
        break
      }

      pending.pop()
      value                   = branch(parent.source, parent.decoded)
      value.type              = parent.source[0]
      updateEncodingInfo(value, parent.source)
    }
  }
}
