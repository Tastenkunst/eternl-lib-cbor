import {
  type SubTransactionBody,
  type TransactionBody,
}                             from '../decode-buffer/types'
import { type FactCollector } from './collector'
import {
  collectPlutusReferences,
}                             from './data'
import {
  collectRewardAccount,
}                             from './governance'

export const collectDijkstraAccounts = (collector: FactCollector, body: TransactionBody | SubTransactionBody): void => {

  const effect                = collector.facts.isValid ? 'applied' : 'unapplied'

  if (body.requiredTopLevelGuards) {

    collector.event('required-top-level-guards', body.requiredTopLevelGuards.bytes,
      { path: '/body/requiredTopLevelGuards', reason: 'required-top-level-guard', effect })
    body.requiredTopLevelGuards.forEach(([credential, data], index) => {

      const path              = `/body/requiredTopLevelGuards/${index}`

      collector.credential(credential, 'unspecified', { path: `${path}/credential`, reason: 'required-top-level-guard', effect })

      if (data !== null) {

        collectPlutusReferences(collector, data, `${path}/data`, 'guard-data-bytes')
      }
    })
  }

  if (body.directDeposits) {

    collector.event('direct-deposits', body.directDeposits.bytes, { path: '/body/directDeposits', reason: 'direct-deposit', effect })
    body.directDeposits.forEach((deposit, index) => collectRewardAccount(collector, deposit.rewardAccount,
      { path: `/body/directDeposits/${index}/rewardAccount`, reason: 'direct-deposit', effect }))
  }

  // Assertions identify accounts and retain their exact bounds. They do not
  // prove an account balance, create a reward or describe a money movement.
  for (const [name, intervals] of [
    ['accountBalanceIntervals', body.accountBalanceIntervals],
    ['startingAccountBalanceIntervals', 'startingAccountBalanceIntervals' in body ? body.startingAccountBalanceIntervals : undefined],
  ] as const) {

    if (intervals) {

      const path              = `/body/${name}`
      const reason            = name === 'accountBalanceIntervals' ? 'account-balance-assertion' : 'starting-account-balance-assertion'

      collector.event(reason, intervals.bytes, { path, reason, effect: 'observed' })
      intervals.forEach(([account], index) => collectRewardAccount(collector, account,
        { path: `${path}/${index}/rewardAccount`, reason, effect: 'observed' }))
    }
  }
}
