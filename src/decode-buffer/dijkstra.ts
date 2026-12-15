import {
  type EncodedAuxiliaryData,
  type EncodedTransactionBody,
  type EncodedTransactionWitnessSet,
}                             from '../encode/types'
import {
  type CborArray,
  type CborRaw,
  decodeCbor,
  updateEncodingInfo,
}                             from '../lib'
import {
  assertDijkstraTransactionParts,
}                             from '../validate/dijkstra'
import {
  type DijkstraHeaderFormat,
  decodeDijkstraBlockFrames,
}                             from './dijkstra-frames'
import {
  decodeDijkstraSubmissionFrame,
  decodeDijkstraTransactionFrame,
}                             from './dijkstra-transaction-frames'
import {
  type DijkstraDecodeOptions,
  type DijkstraParentTransactionFrame,
}                             from './dijkstra-types'
import { dijkstraRaw }        from './dijkstra-wire'
import {
  decodeAuxiliaryData,
  decodeTransactionBody,
  decodeTransactionWitnessSet,
}                             from './index'

// Decode every ledger field through the ordinary codecs. Frames add only original
// byte views, transaction IDs and parent/child attribution to the decoded models.
const transaction             = <F extends DijkstraParentTransactionFrame>(frame: F, options?: DijkstraDecodeOptions) => {

  const encodedBody           = decodeCbor(frame.txBodyCbor, { trackPositions: true }) as EncodedTransactionBody
  const encodedWitnesses      = decodeCbor(frame.txWitnessCbor, { trackPositions: true }) as EncodedTransactionWitnessSet
  const encodedAuxiliary      = decodeCbor(frame.txAuxCbor, { trackPositions: true }) as EncodedAuxiliaryData | null

  // The frame reader has already enforced full wire consumption, tuple shape
  // and validity flags. Check these same trees before mapping them into models.
  if (options?.validate) {

    assertDijkstraTransactionParts(encodedBody, encodedWitnesses, encodedAuxiliary)
  }

  const body                  = decodeTransactionBody(encodedBody)
  const subTransactions       = (body.subTransactions ?? []).map((child, index) => {

    const childFrame          = frame.subTransactions[index]!

    return { ...child, ...childFrame, body: { ...child.body, bytes: childFrame.txBodyCbor } }
  })

  if (body.subTransactions) {

    updateEncodingInfo(subTransactions as CborArray<unknown>, body.subTransactions as CborArray<unknown>)
  }

  return {

    ...frame,
    body:                     { ...body, bytes: frame.txBodyCbor, subTransactions },
    witnessSet:               decodeTransactionWitnessSet(encodedWitnesses),
    auxiliaryData:            decodeAuxiliaryData(encodedAuxiliary),
  }
}

export const decodeDijkstraSubmissionCbor = (raw: CborRaw, options?: DijkstraDecodeOptions) =>
  transaction(decodeDijkstraSubmissionFrame(raw), options)
export const decodeDijkstraBlockTransactionCbor = (raw: CborRaw, options?: DijkstraDecodeOptions) =>
  transaction(decodeDijkstraTransactionFrame(dijkstraRaw(raw)), options)

export const decodeDijkstraBlockCbor = (raw: CborRaw, format: DijkstraHeaderFormat = 'leios', options?: DijkstraDecodeOptions) => {

  const frames                = decodeDijkstraBlockFrames(raw, format)

  return { ...frames, transactions: frames.txFrames.map(frame => transaction(frame, options)) }
}

export type DijkstraBlock     = ReturnType<typeof decodeDijkstraBlockCbor>
export type DijkstraBlockTransaction = ReturnType<typeof decodeDijkstraBlockTransactionCbor>
export type DijkstraSubmission = ReturnType<typeof decodeDijkstraSubmissionCbor>

export {

  decodeDijkstraBlockFrames,
  decodeDijkstraHeader,
  hashDijkstraHeader,
  decodeDijkstraTransactionFrame,
}                             from './dijkstra-frames'
export { decodeDijkstraSubmissionFrame } from './dijkstra-transaction-frames'
export type {

  DijkstraBlockFrames,
  DijkstraHeader,
  DijkstraTransactionFrame,
  DijkstraSubTransactionFrame,
  DijkstraSubmissionFrame,
}                             from './dijkstra-types'

export type { DijkstraHeaderFormat } from './dijkstra-frames'

export type { DijkstraDecodeOptions } from './dijkstra-types'
