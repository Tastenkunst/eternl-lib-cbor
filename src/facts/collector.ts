import { type Credential }    from '../decode-buffer/types'
import {
  type CredentialKind,
  type CredentialRole,
  type FactLocation,
  type FactsOptions,
  type TransactionFacts,
}                             from './types'

export const TRANSACTION_FACTS_VERSION = 1
export const DIJKSTRA_TRANSACTION_FACTS_VERSION = 2

export const createFactsBudget = (options: FactsOptions) => {

  let remaining               = options.maxFacts ?? 100_000

  if (!Number.isSafeInteger(remaining) || remaining < 1 || remaining > 1_000_000) {

    throw new Error('Invalid transaction facts budget')
  }

  return { visit: () => {

    if (--remaining < 0) throw new Error('Transaction facts budget exceeded')
  } }
}

export class FactCollector {

  readonly facts:             TransactionFacts
  private readonly budget:    ReturnType<typeof createFactsBudget>

  constructor(era: number, isValid: boolean, options: FactsOptions, budget = createFactsBudget(options)) {

    this.budget               = budget
    this.facts                = { version: era === 8 ? DIJKSTRA_TRANSACTION_FACTS_VERSION : TRANSACTION_FACTS_VERSION, era, isValid, inputs: [], credentials: [],
      addresses: [], assets: [], events: [], metadataLabels: [], metadataText: [] }
  }

  visit(): void {

    this.budget.visit()
  }

  hash(hash: Buffer, kind: CredentialKind, role: CredentialRole, location: FactLocation): void {

    this.visit()
    if (hash.length !== 28) throw new Error('Invalid credential fact hash')
    this.facts.credentials.push({ hash: hash.toString('hex'), kind, role, ...location })
  }

  credential(credential: Credential, role: CredentialRole, location: FactLocation): void {

    const kind                = credential.type.toNumber()
    if (kind !== 0 && kind !== 1) throw new Error('Unsupported credential fact kind')
    this.hash(credential.hash, kind === 0 ? 'key' : 'script', role, location)
  }

  event(type: string, cbor: Buffer | undefined, location: FactLocation): void {

    this.visit()
    if (!cbor) throw new Error('Missing original transaction event bytes')
    this.facts.events.push({ type, cbor: cbor.toString('hex'), ...location })
  }
}
