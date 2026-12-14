import { decodeAddress }      from '../decode-buffer'
import {
  type Certificate,
  type DRep,
  type SubTransactionBody,
  type TransactionBody,
}                             from '../decode-buffer/types'
import { type FactCollector } from './collector'
import { collectAddress }     from './outputs'
import {
  type FactEffect,
  type FactLocation,
}                             from './types'

const collectDRep = (collector: FactCollector, drep: DRep, location: FactLocation): void => {

  if ('keyHash' in drep) collector.hash(drep.keyHash, 'key', 'drep', location)
  else if ('scriptHash' in drep) collector.hash(drep.scriptHash, 'script', 'drep', location)
  else if (![2, 3].includes(drep.type.toNumber())) throw new Error('Unsupported DRep fact')
}

export const collectRewardAccount = (collector: FactCollector, address: Buffer, location: FactLocation): void => {

  if (address.length !== 29 || (address[0]! >> 4) < 14) throw new Error('Invalid reward account fact')
  collectAddress(collector, decodeAddress(address), location)
}

const collectCertificate = (collector: FactCollector, certificate: Certificate, location: FactLocation): void => {

  const type                  = certificate.type.toNumber()
  if (!Number.isInteger(type) || type < 0 || type > 18) throw new Error('Unsupported certificate fact')
  collector.event(`certificate:${type}`, certificate.bytes, location)
  const field                 = (name: string): FactLocation => ({ ...location, path: `${location.path}/${name}` })

  if ('stakeCred' in certificate) collector.credential(certificate.stakeCred, 'stake', field('stakeCred'))
  if ('poolKeyHash' in certificate) collector.hash(certificate.poolKeyHash, 'key', 'pool', field('poolKeyHash'))
  if ('drep' in certificate) collectDRep(collector, certificate.drep, field('drep'))
  if ('drepCred' in certificate) collector.credential(certificate.drepCred, 'drep', field('drepCred'))
  if ('committeeColdCred' in certificate) collector.credential(certificate.committeeColdCred, 'committee-cold', field('committeeColdCred'))
  if ('committeeHotCred' in certificate) collector.credential(certificate.committeeHotCred, 'committee-hot', field('committeeHotCred'))
  if ('genesisHash' in certificate) {

    collector.hash(certificate.genesisHash, 'key', 'genesis', field('genesisHash'))
    collector.hash(certificate.genesisDelegateHash, 'key', 'genesis', field('genesisDelegateHash'))
  }
  if ('mirReward' in certificate) certificate.mirReward.rewardsMap?.forEach(([credential], index) => {

    collector.credential(credential, 'stake', { ...field(`mirReward/rewardsMap/${index}`), reason: 'mir-recipient' })
  })
  if ('poolParams' in certificate) {

    const pool                = certificate.poolParams
    collector.hash(pool.operator, 'key', 'pool', field('poolParams/operator'))
    collectRewardAccount(collector, pool.rewardAccount, { ...field('poolParams/rewardAccount'), reason: 'pool-reward-account' })
    pool.poolOwners.forEach((owner, index) => collector.hash(owner, 'key', 'stake',
      { ...field(`poolParams/poolOwners/${index}`), reason: 'pool-owner' }))
  }
}

export const collectGovernance = (collector: FactCollector, body: TransactionBody | SubTransactionBody, effect: FactEffect): void => {

  body.certificates?.forEach((certificate, index) => collectCertificate(collector, certificate,
    { path: `/body/certificates/${index}`, reason: `certificate:${certificate.type.toNumber()}`, effect }))

  if (body.withdrawals) {

    collector.event('withdrawals', body.withdrawals.bytes, { path: '/body/withdrawals', reason: 'withdrawal', effect })
    body.withdrawals.forEach((withdrawal, index) => collectRewardAccount(collector, withdrawal.rewardAccount,
      { path: `/body/withdrawals/${index}/rewardAccount`, reason: 'withdrawal', effect }))
  }
  if ('update' in body) body.update?.proposedProtocolParameterUpdates.forEach(([hash], index) => collector.hash(hash, 'key', 'genesis',
    { path: `/body/update/proposedProtocolParameterUpdates/${index}`, reason: 'protocol-update', effect }))

  if (body.votingProcedures) {

    collector.event('votes', body.votingProcedures.bytes, { path: '/body/votingProcedures', reason: 'vote', effect })
    body.votingProcedures.forEach(([voter], index) => {

      const type              = voter.type.toNumber()
      if (![0, 1, 2, 3, 4].includes(type)) throw new Error('Unsupported voter fact')
      collector.hash(voter.credential, type === 1 || type === 3 ? 'script' : 'key',
        type < 2 ? 'committee-hot' : type < 4 ? 'drep' : 'pool',
        { path: `/body/votingProcedures/${index}/voter`, reason: 'vote', effect })
    })
  }
  body.proposalProcedures?.forEach((proposal, index) => {

    const path                = `/body/proposalProcedures/${index}`
    const action              = proposal.govAction
    const type                = action.type.toNumber()
    if (![0, 1, 2, 3, 4, 5, 6].includes(type)) throw new Error('Unsupported governance action fact')
    collector.event(`proposal:${type}`, proposal.bytes, { path, reason: 'proposal', effect })
    collectRewardAccount(collector, proposal.rewardAccount, { path: `${path}/rewardAccount`, reason: 'proposal-deposit-return', effect })
    if ('guardrailsScriptHash' in action && action.guardrailsScriptHash) collector.hash(action.guardrailsScriptHash, 'script', 'unspecified',
      { path: `${path}/govAction/guardrailsScriptHash`, reason: 'governance-guardrail', effect })
    if ('constitution' in action && action.constitution.scriptHash) collector.hash(action.constitution.scriptHash, 'script', 'unspecified',
      { path: `${path}/govAction/constitution/scriptHash`, reason: 'constitution-script', effect })
    if ('withdrawals' in action) action.withdrawals.forEach((withdrawal, item) => collectRewardAccount(collector, withdrawal.rewardAccount,
      { path: `${path}/govAction/withdrawals/${item}`, reason: 'proposed-treasury-recipient', effect }))
    if ('membersToRemove' in action) action.membersToRemove.forEach((credential, item) => collector.credential(credential, 'committee-cold',
      { path: `${path}/govAction/membersToRemove/${item}`, reason: 'proposed-committee-removal', effect }))
    if ('membersToAdd' in action) action.membersToAdd.forEach(([credential], item) => collector.credential(credential, 'committee-cold',
      { path: `${path}/govAction/membersToAdd/${item}`, reason: 'proposed-committee-addition', effect }))
  })
}
