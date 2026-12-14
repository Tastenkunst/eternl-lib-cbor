import {
  type CborRaw,
  type CborValue,
  decodeCbor,
}                             from '../lib'
import { skipCborItem }       from '../lib/reader'
import { conwayFields }       from './conway-fields'

export type ConwayFieldRule   = keyof typeof conwayFields
export interface ConwayValidationError {
  position:                   string
  message:                    string
}

export const conwayFieldRules = Object.freeze(Object.keys(conwayFields) as ConwayFieldRule[])

/** Validate an already decoded field without replacing values or encoding state. */
export const assertConwayField = (value: CborValue, rule: ConwayFieldRule): void => {

  if (!Object.hasOwn(conwayFields, rule)) { throw new Error(`Unsupported Conway field rule: ${rule}`) }

  conwayFields[rule](value, rule)
}

/** Opt-in structural decoding; existing trusted-node readers do not call this. */
export const decodeConwayFieldCbor = (raw: CborRaw, rule: ConwayFieldRule): CborValue => {

  if (typeof raw === 'string' && (raw.length % 2 !== 0 || !/^[\da-f]*$/i.test(raw))) {

    throw new Error('Invalid CBOR hex')
  }

  const bytes                 = typeof raw === 'string' ? Buffer.from(raw, 'hex') : raw

  // This strict wire walk rejects legacy permissive chunkless byte strings and
  // malformed framing before semantic validation. No second semantic decode.
  if (skipCborItem(bytes, 0) !== bytes.length) { throw new Error('Trailing CBOR bytes') }

  const value                 = decodeCbor(bytes, { trackPositions: true })

  assertConwayField(value, rule)

  return value
}

export const validateConwayFieldCbor = (raw: CborRaw, rule: ConwayFieldRule): ConwayValidationError[] => {

  try {

    decodeConwayFieldCbor(raw, rule)
    return []
  }

  catch (error) {

    if (error && typeof error === 'object' && 'position' in error && 'message' in error) {

      return [error as ConwayValidationError]
    }

    return [{ position: rule, message: error instanceof Error ? error.message : String(error) }]
  }
}
