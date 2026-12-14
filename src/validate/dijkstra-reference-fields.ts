import { type CborValue }     from '../lib'
import { conwayAddress }      from './conway-address'
import {
  conwayBigInt,
  conwayBoundedBytes,
}                             from './conway-data'
import {
  referenceAnnouncement,
  referenceBlock,
  referenceBlockBody,
  referenceHeader,
  referenceHeaderBody,
  referenceOperationalCert,
}                             from './dijkstra-reference-block'
import {
  referenceAuxiliary          as auxiliary,
  referenceGovernance         as governance,
  referencePrimitives         as primitive,
  referenceScripts            as scripts,
}                             from './dijkstra-reference-common'
import {
  referenceBalance,
  referenceBalances,
  referenceBody,
  referenceTransaction,
}                             from './dijkstra-reference-transaction'
import { array, bytes, uint } from './dijkstra-value'
import {
  metadata,
  metadatum,
}                             from './ledger-metadata'
import {
  createNativeScriptValidator,
}                             from './ledger-native-script'

const timelock                = createNativeScriptValidator(bytes)

// Ledger 6176e413, protocol 12. Wire validation is deliberately independent of
// the current Dijkstra node/submission profile and does not normalize the tree.
export const dijkstraReferenceFields = {
  ...primitive,
  address:                    conwayAddress,
  reward_account:             governance.rewardAccount,
  auxiliary_data:             auxiliary.auxiliaryData,
  auxiliary_data_array:       auxiliary.auxiliaryArray,
  auxiliary_data_map:         auxiliary.auxiliaryMap,
  // The standalone rule is StrictSeq (Timelock DijkstraEra); auxiliary data
  // itself uses the extended NativeScript type, including guard scripts.
  auxiliary_scripts:          (value, position) => {

    for (const script of array(value, position)) { timelock(script, position) }
  },
  metadata,
  metadatum,
  big_int:                    conwayBigInt,
  bounded_bytes:              conwayBoundedBytes,
  block_number:               (value, position) => { uint(value, position) },
  epoch:                      (value, position) => { uint(value, position) },
  slot:                       (value, position) => { uint(value, position) },
  kes_period:                 (value, position) => { uint(value, position) },
  language:                   (value, position) => { uint(value, position, 3n) },
  major_protocol_version:     (value, position) => { uint(value, position, 13n) },
  vote:                       (value, position) => { uint(value, position, 2n) },
  url:                        governance.text,
  dns_name:                   governance.text,
  ipv4:                       (value, position) => { bytes(value, position, 4) },
  ipv6:                       (value, position) => { bytes(value, position, 16) },
  certificate:                governance.certificate,
  constitution:               governance.constitution,
  drep:                       governance.dRep,
  relay:                      governance.relay,
  pool_metadata:              governance.poolMetadata,
  pool_voting_thresholds:      (value, position) => governance.rationalTuple(value, position, 5, true),
  drep_voting_thresholds:      (value, position) => governance.rationalTuple(value, position, 10, true),
  ex_unit_prices:             (value, position) => governance.rationalTuple(value, position, 2, false),
  gov_action:                 governance.govAction,
  proposal_procedure:         governance.proposal,
  protocol_param_update:      governance.protocolParameters,
  voter:                      governance.voter,
  voting_procedure:           governance.votingProcedure,
  voting_procedures:          governance.votes,
  withdrawals:                governance.withdrawals,
  data:                       scripts.embeddedData,
  datum_option:               scripts.datum,
  transaction_output:        scripts.output,
  alonzo_transaction_output: (value, position) => scripts.output(value, position, 'array'),
  babbage_transaction_output: (value, position) => scripts.output(value, position, 'map'),
  redeemers:                  scripts.redeemers,
  script:                     scripts.script,
  transaction_witness_set:    scripts.witnessSet,
  transaction_body:           referenceBody,
  transaction:                referenceTransaction,
  operational_cert:           referenceOperationalCert,
  header_body:                referenceHeaderBody,
  header:                     referenceHeader,
  block:                      referenceBlock,
  block_body:                 referenceBlockBody,
  eb_announcement:            referenceAnnouncement,
  account_balance_interval:  referenceBalance,
  account_balance_intervals: referenceBalances,
  sub_transaction_body:      (value, position) => referenceBody(value, position, true),
} satisfies Record<string, (value: CborValue, position: string) => void>
