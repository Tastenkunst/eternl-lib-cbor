import {
  type CborRaw,
  type CborValue,
  decodeCbor,
}                             from '../lib'
import { skipCborItem }       from '../lib/reader'
import {
  dijkstraReferenceFields,
}                             from './dijkstra-reference-fields'

export type DijkstraReferenceFieldRule   = keyof typeof dijkstraReferenceFields
export interface DijkstraReferenceValidationError {
  position:                   string
  message:                    string
}

export const dijkstraReferenceFieldRules = Object.freeze(Object.keys(dijkstraReferenceFields) as DijkstraReferenceFieldRule[])

/** Validate an already decoded field without replacing values or encoding state. */
export const assertDijkstraReferenceField = (value: CborValue, rule: DijkstraReferenceFieldRule): void => {

  if (!Object.hasOwn(dijkstraReferenceFields, rule)) { throw new Error(`Unsupported Dijkstra reference field rule: ${rule}`) }

  dijkstraReferenceFields[rule](value, rule)
}

/** Opt-in structural decoding; existing trusted-node readers do not call this. */
export const decodeDijkstraReferenceFieldCbor = (raw: CborRaw, rule: DijkstraReferenceFieldRule): CborValue => {

  if (typeof raw === 'string' && (raw.length % 2 !== 0 || !/^[\da-f]*$/i.test(raw))) {

    throw new Error('Invalid CBOR hex')
  }

  const bytes                 = typeof raw === 'string' ? Buffer.from(raw, 'hex') : raw

  // This strict wire walk rejects legacy permissive chunkless byte strings and
  // malformed framing before semantic validation. No second semantic decode.
  if (skipCborItem(bytes, 0) !== bytes.length) { throw new Error('Trailing CBOR bytes') }

  const value                 = decodeCbor(bytes, { trackPositions: true })

  assertDijkstraReferenceField(value, rule)

  return value
}

export const validateDijkstraReferenceFieldCbor = (raw: CborRaw, rule: DijkstraReferenceFieldRule): DijkstraReferenceValidationError[] => {

  try {

    decodeDijkstraReferenceFieldCbor(raw, rule)
    return []
  }

  catch (error) {

    if (error && typeof error === 'object' && 'position' in error && 'message' in error) {

      return [error as DijkstraReferenceValidationError]
    }

    return [{ position: rule, message: error instanceof Error ? error.message : String(error) }]
  }
}
