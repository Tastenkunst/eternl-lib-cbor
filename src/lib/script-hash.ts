import { blake2b224 }         from '@eternl/tools/lib/blake'

// The caller selects the bytes. A Plutus payload can carry a tracked CBOR
// wrapper in .bytes that must stay out of the script hash.
export const hashScriptBytes  = (language: number, bytes: Buffer): Buffer =>
  Buffer.from(blake2b224(Buffer.concat([ Buffer.from([ language ]), bytes ])))
