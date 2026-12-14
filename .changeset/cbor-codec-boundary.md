---
"@eternl/cbor": minor
---

Expose the generic codec at `@eternl/cbor/codec` and separate it from Cardano ledger encoding, hashing and validation. Keep the existing exports, load only the required tools subpaths and share the script hash calculation.
