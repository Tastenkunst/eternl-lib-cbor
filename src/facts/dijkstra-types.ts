import {
  type TransactionFacts,
}                             from './types'

/** A body is attributed within this parent inclusion, not independently valid.
 * Child facts must not be cached by child body ID alone: another parent can
 * include the same child bytes with a different producer outcome. */
export type DijkstraBodyFacts = {
  transactionId:              string
  bodyCbor:                   string
  childIndex:                 number | null
  envelope:                   'dijkstra-parent' | 'dijkstra-child'
  envelopePath:               string
  validitySource:             'producer' | 'parent-producer'
  facts:                      TransactionFacts
}

export type DijkstraTransactionFacts = {
  version:                    2
  era:                        8
  producerValid:              boolean
  parent:                     DijkstraBodyFacts
  children:                   DijkstraBodyFacts[]
}
