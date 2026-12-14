import { type CborValue }     from '../lib'
import { conwayNativeScript } from './conway-data'
import {
  conwayBytes,
  conwayCredential,
  conwayExUnits,
  conwayRational,
}                             from './conway-value'
import {
  bytes,
  credential,
  exUnits,
  rational,
}                             from './dijkstra-value'
import {
  createNativeScriptValidator,
}                             from './ledger-native-script'

export interface LedgerValidationPolicy {
  dijkstra:                   boolean
  bytes:                      typeof bytes
  credential:                 typeof credential
  exUnits:                    typeof exUnits
  rational:                   typeof rational
  nativeScript:               (value: CborValue, position: string) => void
}

// These policies configure structural checks only. Trusted decoders do not
// import them, and neither policy changes authored CBOR values or encodings.
export const conwayPolicy: LedgerValidationPolicy = {
  dijkstra:                   false,
  bytes:                      conwayBytes,
  credential:                 conwayCredential,
  exUnits:                    conwayExUnits,
  rational:                   (value, position, kind) => conwayRational(value, position, kind === 'unit'),
  nativeScript:               conwayNativeScript,
}

// Ledger 6176e413, protocol 12. This is intentionally separate from the active
// Dijkstra submission/block profile in validate/dijkstra.ts.
export const dijkstraReferencePolicy: LedgerValidationPolicy = {
  dijkstra:                   true,
  bytes,
  credential,
  exUnits,
  rational,
  nativeScript:               createNativeScriptValidator(bytes, credential),
}
