import {
  UPLC_ERROR,
  UplcError,
}                             from '../error/uplc'
import { readCborHeader }     from '../lib/reader'
import { FlatReader }         from '../uplc/flat'
import {
  checkPlutusConstant,
}                             from './plutus-constants'

export type PlutusScriptValidationProfile = 'plutus-1.68-pv12'

export type PlutusScriptValidationResult =
  { status: 'valid' } | { status: 'invalid' | 'incomplete'; detail: string }

/**
 * Phase-1 binary well-formedness for the selected Plutus release, not execution.
 * Input is the ledger's serialised script (one CBOR byte-string wrapper).
 * V4 follows V3 in this pinned profile. Unknown profiles and safety limits stay incomplete.
 */
export const validatePlutusScript = (
  input:                      Uint8Array,
  language:                   number,
  profile:                    PlutusScriptValidationProfile | undefined,
): PlutusScriptValidationResult => {

  if (profile !== 'plutus-1.68-pv12') {

    return { status: 'incomplete', detail: 'Select a supported Plutus script validation profile' }
  }

  try {

    const invalid             = (detail: string): never => {

      throw new UplcError(UPLC_ERROR.INVALID, detail)
    }

    if (!Number.isInteger(language) || language < 1 || language > 4) {

      invalid('Plutus language')
    }

    if (input.length > 1_048_576) {

      throw new UplcError(UPLC_ERROR.LIMIT, 'script size')
    }

    const bytes               = Buffer.from(input)
    const header              = readCborHeader(bytes, 0)

    if (header.major !== 2 || header.isIndefinite) {

      invalid('expected a definite CBOR byte string')
    }

    const end                 = header.headerLength + Number(header.length)

    if (end > bytes.length || (language >= 3 && end !== bytes.length)) {

      invalid('script CBOR length')
    }

    const reader              = new FlatReader(bytes.subarray(header.headerLength, end))
    const version             = [reader.natural(), reader.natural(), reader.natural()]
    const hasConstrAndCase    = version[0]! > 1n || (version[0] === 1n && version[1]! >= 1n)
    const word64              = () => {

      try {

        reader.natural(64)
      } catch (error) {

        if (error instanceof UplcError && error.code === UPLC_ERROR.LIMIT) {

          invalid('Word64 overflow')
        }
        throw error
      }
    }
    // Explicit work stack avoids imposing the inspection codec's term nesting limit.
    const work: Array<null | { count: number; maximum: number }> = [null]

    while (work.length) {

      const list              = work.pop()

      if (list) {

        if (reader.bits(1)) {

          if (++list.count > list.maximum) {

            invalid('constructor exceeds PV12 field limit')
          }
          work.push(list, null)
        }
        continue
      }

      switch (reader.bits(4)) {

        case 0:
          word64()
          break
        case 1:
        case 2:
        case 5:
          work.push(null)
          break
        case 3:
          work.push(null, null)
          break
        case 4:
          checkPlutusConstant(reader)
          break
        case 6:
          break
        case 7: {

          if (reader.bits(7) > 100) {

            invalid('builtin is not available at PV12')
          }
          break
        }
        case 8: {

          if (!hasConstrAndCase) {

            invalid('constr requires UPLC 1.1.0')
          }
          word64()
          work.push({ count: 0, maximum: 1024 })
          break
        }
        case 9: {

          if (!hasConstrAndCase) {

            invalid('case requires UPLC 1.1.0')
          }
          work.push({ count: 0, maximum: Infinity }, null)
          break
        }
        default:
          invalid('unknown Flat term')
      }
    }

    reader.finish(true)
    return { status: 'valid' }
  } catch (error) {

    if (error instanceof UplcError) {

      return { status: error.code === UPLC_ERROR.LIMIT ? 'incomplete' : 'invalid', detail: error.message }
    }

    if (error instanceof RangeError && /call stack/i.test(error.message)) {

      return { status: 'incomplete', detail: 'Embedded Data exceeds decoder nesting capacity' }
    }

    return { status: 'invalid', detail: 'Malformed script or constant' }
  }
}
