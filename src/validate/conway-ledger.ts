import { conwayPrimitives }   from './conway-primitives'
import {
  createLedgerGovernance,
}                             from './ledger-governance'
import { conwayPolicy }       from './ledger-validation-policy'

export const {
  text: conwayText,
  rewardAccount: conwayRewardAccount,
  poolMetadata: conwayPoolMetadata,
  dRep: conwayDRep,
  relay: conwayRelay,
  certificate: conwayCertificate,
  certificates: conwayCertificates,
  withdrawals: conwayWithdrawals,
  rationalTuple: conwayRationalTuple,
  protocolParameters: conwayProtocolParameters,
  constitution: conwayConstitution,
  govAction: conwayGovAction,
  voter: conwayVoter,
  votingProcedure: conwayVotingProcedure,
  votes: conwayVotes,
  proposal: conwayProposal,
  proposals: conwayProposals,
}                             = createLedgerGovernance(conwayPolicy, conwayPrimitives)
