import {
  type CborRaw,
  encodeTransactionHashBuffer,
}                             from '../lib'
import { readCborHeader }     from '../lib/reader'
import {
  type DijkstraParentTransactionFrame,
  type DijkstraSubmissionFrame,
  type DijkstraSubTransactionFrame,
  type DijkstraTransactionFrame,
}                             from './dijkstra-types'
import {
  dijkstraArray,
  dijkstraBool,
  dijkstraFields,
  dijkstraIsNull,
  dijkstraRaw,
  dijkstraSet,
  dijkstraUInt,
}                             from './dijkstra-wire'

const transactionParts = (bytes: Buffer, parts: Buffer[], child: boolean) => {

  const [body, witnesses, aux] = parts as [Buffer, Buffer, Buffer]
  const fields                = dijkstraFields(body)
  const witnessFields         = dijkstraFields(witnesses)
  const redeemers             = witnessFields.get(5)
  const auxiliary             = readCborHeader(aux, 0)

  if (redeemers !== undefined && (redeemers[0]! >>> 5) !== 5) { throw new Error('Dijkstra: redeemers must use map form') }

  // Check the outer auxiliary shape here, including misplaced validity flags;
  // actual metadata and script interpretation belongs to the semantic decoder.
  if (!dijkstraIsNull(aux) && auxiliary.major !== 4 && auxiliary.major !== 5
    && !(auxiliary.major === 6 && auxiliary.value !== undefined && BigInt(auxiliary.value) === 259n)) {

    throw new Error('Dijkstra: expected auxiliary map, array, tag 259 or null')
  }

  if (!fields.has(0) || !fields.has(1) || (!child && !fields.has(2))) { throw new Error('Dijkstra: missing required transaction fields') }

  if (child && [2, 6, 13, 16, 17, 23, 27].some(key => fields.has(key))) { throw new Error('Dijkstra: parent-only field in subtransaction') }

  const supported             = new Set([0, 1, 2, 3, 4, 5, 7, 8, 9, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27])

  if ([...fields.keys()].some(key => !supported.has(key))) { throw new Error('Dijkstra: unsupported transaction field') }

  dijkstraSet(fields.get(0)!)
  dijkstraArray(fields.get(1)!)

  if (!child) { dijkstraUInt(fields.get(2)!) }

  return { fields, txCbor: bytes, txBodyCbor: body, txWitnessCbor: witnesses, txAuxCbor: aux, txHash: encodeTransactionHashBuffer(body) }
}

const parentFrame = (bytes: Buffer, parts: Buffer[]): DijkstraParentTransactionFrame => {

  const { fields, ...frame }   = transactionParts(bytes, parts, false)
  const children              = fields.get(23)
  const subTransactions: DijkstraSubTransactionFrame[] = []

  if (children !== undefined) {

    const entries             = dijkstraSet(children)

    if (!entries.length) { throw new Error('Dijkstra: empty subtransaction set') }

    for (const [subIndex, child] of entries.entries()) {

      const { fields: childFields, ...subFrame } = transactionParts(child, dijkstraArray(child, 3), true)

      subTransactions.push({ subIndex, parentTxHash: frame.txHash, ...subFrame })
    }
  }

  return { ...frame, subTransactions }
}

/** Original in-block tuple: [body, witnesses, auxiliary data, producer validity]. */
export const decodeDijkstraTransactionFrame = (bytes: Buffer, blockIndex = 0): DijkstraTransactionFrame => {

  const parts                 = dijkstraArray(bytes, 4)

  return { blockIndex, ...parentFrame(bytes, parts), txIsValid: dijkstraBool(parts[3]!) }
}

/** Pinned mempool forms: [body, witnesses, aux] or [body, witnesses, true, aux]. */
export const decodeDijkstraSubmissionFrame = (raw: CborRaw): DijkstraSubmissionFrame => {

  const bytes                 = dijkstraRaw(raw)
  const parts                 = dijkstraArray(bytes)

  if (parts.length !== 3 && parts.length !== 4) { throw new Error('Dijkstra: expected submission array of length 3 or 4') }

  const legacy                = parts.length === 4

  if (legacy && !dijkstraBool(parts[2]!)) { throw new Error('Dijkstra: submission validity flag must be true') }

  // Only reorder references to slices; never manufacture a block tuple or re-encode a body.
  const authored              = legacy ? [parts[0]!, parts[1]!, parts[3]!] : parts

  return {
    kind:                     'dijkstra-submission',
    submissionFormat:         legacy ? 'legacy-true' : 'flagless',
    ...parentFrame(bytes, authored)
  }
}
