import {
  UPLC_ERROR,
  UplcError,
}                             from '../error/uplc'
import {
  decodeCbor,
  isCborBuffer,
  isCborByteString,
}                             from '../lib'
import {
  readConstantType,
  readConstantValue,
}                             from './constants'
import {
  checkDepth,
  checkVersion,
  codecLimits,
  FlatReader,
}                             from './flat'
import {
  type UplcCodecOptions,
  type UplcProgram,
  type UplcTerm,
}                             from './types'

/**
 * Decode the supported UPLC 1.0.0/1.1.0 Flat binary format.
 * This is a limited binary codec, not a complete UPLC implementation.
 * Successful decoding does not prove variable scope, builtin-era validity or
 * successful execution. Textual UPLC input is not supported.
 */
export const decodeUplcProgram = (
  input:                      Uint8Array,
  options:                    UplcCodecOptions = {}
): UplcProgram => {

  try {

    const { maxBytes, maxDepth } = codecLimits(options)

    if (!(input instanceof Uint8Array) || input.length === 0) { throw new UplcError(UPLC_ERROR.INVALID, 'expected script bytes') }
    if (input.length > maxBytes) { throw new UplcError(UPLC_ERROR.LIMIT, 'script size') }

    let bytes                 = Buffer.from(input)

    if (options.format === 'cbor') {

      for (let wrapper = 0; wrapper < 2; wrapper++) {

        const decoded         = decodeCbor(bytes)

        if (isCborBuffer(decoded)) { bytes = Buffer.from(decoded) }
        else if (isCborByteString(decoded)) { bytes = Buffer.concat(decoded.chunks) }
        else { throw new UplcError(UPLC_ERROR.INVALID, 'expected CBOR byte-string wrapper') }

        if (bytes.length === 0 || bytes[0]! >>> 5 !== 2) { break }
      }
    }

    const reader              = new FlatReader(bytes)
    const version             = [Number(reader.natural(32)), Number(reader.natural(32)), Number(reader.natural(32))] as const

    checkVersion(version)

    const read                = (depth: number): UplcTerm => {

      checkDepth(depth, maxDepth)

      const tag               = reader.bits(4)
      const child             = () => read(depth + 1)

      switch (tag) {

        case 0: {

          const index         = reader.natural(64)

          if (index === 0n) { throw new UplcError(UPLC_ERROR.INVALID, 'zero de Bruijn index') }
          return { kind: 'variable', index }
        }
        case 1: return { kind: 'delay', body: child() }
        case 2: return { kind: 'lambda', body: child() }
        case 3: return { kind: 'application', func: child(), arg: child() }
        case 4: {

          const type          = readConstantType(reader, maxDepth)

          return { kind: 'constant', constant: { type, value: readConstantValue(reader, type, maxDepth) } }
        }
        case 5: return { kind: 'force', body: child() }
        case 6: return { kind: 'error' }
        case 7: return { kind: 'builtin', id: reader.bits(7) }
        case 8:
        case 9: {

          if (version[1] < 1) { throw new UplcError(UPLC_ERROR.UNSUPPORTED, 'constr/case require UPLC 1.1.0') }
          return tag === 8
            ? { kind: 'constr', tag: reader.natural(64), fields: reader.list(child) }
            : { kind: 'case', scrutinee: child(), branches: reader.list(child) }
        }
        default: throw new UplcError(UPLC_ERROR.UNSUPPORTED, `term tag ${tag}`)
      }
    }

    const body                = read(0)

    reader.finish()

    return { version, body }

  } catch (error) {

    if (error instanceof UplcError) { throw error }
    throw new UplcError(UPLC_ERROR.INVALID, 'invalid script or embedded data')
  }
}
