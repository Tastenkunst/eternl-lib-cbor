import {
  UPLC_ERROR,
  UplcError,
}                             from '../error/uplc'
import { encodeCborBuffer }   from '../lib'
import {
  writeConstantType,
  writeConstantValue,
}                             from './constants'
import {
  checkDepth,
  checkVersion,
  codecLimits,
  FlatWriter,
}                             from './flat'
import {
  type UplcCodecOptions,
  type UplcProgram,
  type UplcTerm,
}                             from './types'

/**
 * Encode the supported UPLC 1.0.0/1.1.0 Flat binary format, normalizing embedded
 * data and optionally adding one CBOR wrapper. This limited codec does not
 * validate variable scope or builtin-era availability, or execute scripts.
 */
export const encodeUplcProgram = (
  program:                    UplcProgram,
  options:                    UplcCodecOptions = {}
): Buffer => {

  try {

    const { maxBytes, maxDepth } = codecLimits(options)
    const writer              = new FlatWriter(maxBytes)

    checkVersion(program.version)
    for (const value of program.version) { writer.natural(BigInt(value), 32) }

    const write               = (term: UplcTerm, depth: number): void => {

      checkDepth(depth, maxDepth)

      const child             = (value: UplcTerm) => write(value, depth + 1)

      switch (term.kind) {

        case 'variable': {

          if (term.index === 0n) { throw new UplcError(UPLC_ERROR.INVALID, 'zero de Bruijn index') }
          writer.bits(0, 4)
          writer.natural(term.index, 64)
          return
        }
        case 'delay':
        case 'lambda':
        case 'force': {

          writer.bits(term.kind === 'delay' ? 1 : term.kind === 'lambda' ? 2 : 5, 4)
          child(term.body)
          return
        }
        case 'application': {

          writer.bits(3, 4)
          child(term.func)
          child(term.arg)
          return
        }
        case 'constant': {

          writer.bits(4, 4)
          writeConstantType(writer, term.constant.type, maxDepth)
          writeConstantValue(writer, term.constant.type, term.constant.value, maxDepth)
          return
        }
        case 'error': writer.bits(6, 4); return
        case 'builtin': {

          writer.bits(7, 4)
          writer.bits(term.id, 7)
          return
        }
        case 'constr':
        case 'case': {

          if (program.version[1] < 1) { throw new UplcError(UPLC_ERROR.UNSUPPORTED, 'constr/case require UPLC 1.1.0') }
          writer.bits(term.kind === 'constr' ? 8 : 9, 4)

          if (term.kind === 'constr') {

            writer.natural(term.tag, 64)
            writer.list(term.fields, child)

          } else {

            child(term.scrutinee)
            writer.list(term.branches, child)
          }

          return
        }
        default: throw new UplcError(UPLC_ERROR.UNSUPPORTED, 'term kind')
      }
    }

    write(program.body, 0)

    const flat                = writer.finish()
    const result              = options.format === 'cbor' ? encodeCborBuffer(flat) : flat

    if (result.length > maxBytes) { throw new UplcError(UPLC_ERROR.LIMIT, 'encoded script size') }

    return result

  } catch (error) {

    if (error instanceof UplcError) { throw error }
    throw new UplcError(UPLC_ERROR.INVALID, 'invalid program or embedded data')
  }
}
