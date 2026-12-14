import { decodeNativeScript } from '../decode-buffer'
import { type NativeScript }  from '../decode-buffer/types'
import {
  type EncodedNativeScript,
}                             from '../encode/types'
import {
  decodeCbor,
  isCborArray,
  isCborByteString,
  isCborNumber,
}                             from '../lib'
import { hashScriptBytes }    from '../lib/script-hash'
import { type FactCollector } from './collector'

export const collectNativeScript = (collector: FactCollector, script: NativeScript, path: string): void => {

  if (!script.bytes) throw new Error('Missing original native script bytes')
  collector.hash(hashScriptBytes(0, script.bytes), 'script', 'unspecified',
    { path, reason: 'native-script', effect: 'observed' })

  const pending               = [{ script, path }]
  while (pending.length) {

    collector.visit()
    const current             = pending.pop()!
    if ('keyHash' in current.script) {

      collector.hash(current.script.keyHash, 'key', 'unspecified',
        { path: `${current.path}/keyHash`, reason: 'native-script-signer', effect: 'observed' })
    }
    if ('credential' in current.script) {

      if (collector.facts.era !== 8) throw new Error('Unsupported future native script')
      collector.credential(current.script.credential, 'unspecified',
        { path: `${current.path}/credential`, reason: 'native-script-guard', effect: 'observed' })
    }
    if ('scripts' in current.script) current.script.scripts.forEach((child, index) => pending.push({ script: child, path: `${current.path}/scripts/${index}` }))
  }
}

export const collectPlutusScript = (collector: FactCollector, script: Buffer, language: number, path: string): void => {

  if (![1, 2, 3].includes(language) && !(language === 4 && collector.facts.era === 8)) throw new Error('Unsupported Plutus script language')
  collector.hash(hashScriptBytes(language, script), 'script', 'unspecified',
    { path, reason: `plutus-v${language}-script`, effect: 'observed' })
}

export const collectReferenceScript = (collector: FactCollector, cbor: Buffer, path: string): void => {

  const script                = decodeCbor(cbor, { trackPositions: true })
  if (!isCborArray(script) || script.length !== 2 || !isCborNumber(script[0])) throw new Error('Invalid reference script')
  const language              = script[0].toNumber()
  if (language === 0) {

    collectNativeScript(collector, decodeNativeScript(script[1] as EncodedNativeScript), path)
  } else {

    const bytes               = isCborByteString(script[1]) ? Buffer.concat(script[1].chunks) : script[1]
    if (!Buffer.isBuffer(bytes)) throw new Error('Invalid Plutus reference script')
    collectPlutusScript(collector, bytes, language, path)
  }
}
