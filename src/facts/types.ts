export type CredentialKind    = 'key' | 'script' | 'unknown'
export type CredentialRole    = 'payment' | 'stake' | 'pool' | 'drep' | 'committee-cold' | 'committee-hot' | 'genesis' | 'unspecified'

// This describes the validity branch of the containing field, not ownership,
// signature verification, governance enactment or protocol-level authority.
export type FactEffect        = 'applied' | 'unapplied' | 'observed'
export type FactLocation      = { path: string, reason: string, effect: FactEffect }
export type CredentialFact    = FactLocation & { hash: string, kind: CredentialKind, role: CredentialRole }
export type AddressFact       = FactLocation & { address: string }
export type AssetFact         = FactLocation & { policy: string, name: string, quantity: string }
export type EventFact         = FactLocation & { type: string, cbor: string }
export type MetadataFact      = { label: string, path: string, text: string }
export type InputFact         = { role: 'normal' | 'collateral' | 'reference', index: number, transactionId: string, outputIndex: number }

export type TransactionFacts = {
  version: number
  era: number
  isValid: boolean
  inputs: InputFact[]
  credentials: CredentialFact[]
  addresses: AddressFact[]
  assets: AssetFact[]
  events: EventFact[]
  metadataLabels: string[]
  metadataText: MetadataFact[]
}

export type FactsOptions      = { maxFacts?: number }
