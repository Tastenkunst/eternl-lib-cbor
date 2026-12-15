# @eternl/cbor

This history summarizes CBOR releases. Earlier npm versions retain their original terms.

## 0.73.0

### Minor Changes

- Update the internal library dependencies for the 0.73.0 release.

### Patch Changes

- Updated dependencies
  - @eternl/big@0.73.0
  - @eternl/primitives@0.73.0
  - @eternl/tools@0.73.0

## 0.72.0

### Minor Changes

- Update the internal library dependencies for the 0.72.0 release.

### Patch Changes

- Updated dependencies
  - @eternl/big@0.72.0
  - @eternl/primitives@0.72.0
  - @eternl/tools@0.72.0

## 0.71.1

### Patch Changes

- Update the tools dependency to 0.71.1 so consumers use the same release of the shared helpers.
- Updated dependencies
  - @eternl/tools@0.71.1

## 0.71.0

### Minor Changes

- Type raw CBOR containers, map lookups, Byron payloads and recursive metadata JSON. Callers must narrow decoded values before reading application-specific fields.

### Patch Changes

- Encode governance action indices in the same one or two whole bytes for hex and buffer keys. Reject values outside the uint16 range.
- Include the changelog in the npm archive so the package index works offline.
- Updated dependencies
  - @eternl/big@0.71.0
  - @eternl/primitives@0.71.0
  - @eternl/tools@0.71.0

## 0.70.1

### Patch Changes

- Expose the generic codec at `@eternl/cbor/codec` and separate it from Cardano ledger encoding, hashing and validation. Keep the existing exports, load only the required tools subpaths and share the script hash calculation.
- Publish CBOR from its standalone repository under Apache-2.0. Include Cardano Ledger and Vacuumlabs notices, pin public dependencies and verify each package entry point.
- Preserve large integer values and keys as decimal strings in metadata JSON. Require bigint for unsafe numeric inputs to metadata construction.
- Updated dependencies
  - @eternl/tools@0.70.1

## 0.70.0

- Update `@eternl/big@0.70.0`, `@eternl/primitives@0.70.0`, `@eternl/tools@0.70.0`.

## 0.69.0

- Update `@eternl/big@0.69.0`, `@eternl/primitives@0.69.0`, `@eternl/tools@0.69.0`.

## 0.68.0

- Update `@eternl/big@0.68.0`, `@eternl/primitives@0.68.0`, `@eternl/tools@0.68.0`.

## 0.67.0

- Update `@eternl/big@0.67.0`, `@eternl/primitives@0.67.0`, `@eternl/tools@0.67.0`.

## 0.65.3

- Update `@eternl/big@0.65.1`, `@eternl/tools@0.65.1`.

## 0.65.2

- Extract bounded credential and input observations from signed Shelley through Dijkstra transactions. Preserve original parent and child body identities.

## 0.65.1

- Support the Musashi w49 header hash profile and uncompressed BLS key and proof pairs. Rename parameter 55 to `refInputsCostPerMultiAssetByte`.

## 0.65.0

- Update `@eternl/big@0.65.0`, `@eternl/primitives@0.65.0`, `@eternl/tools@0.65.0`.

## 0.64.0

- Update `@eternl/big@0.64.0`, `@eternl/primitives@0.64.0`, `@eternl/tools@0.64.0`.

## 0.63.0

- Add Praos header and Shelley through Conway block serializers. Preserve nested CBOR widths, chunk boundaries and edited values. Introduce opt-in structural checks and explicit ledger field serializers for Conway and the Dijkstra reference profile.
- Update `@eternl/big@0.62.1`, `@eternl/tools@0.62.1`.

## 0.62.0

- Update `@eternl/big@0.62.0`, `@eternl/primitives@0.62.0`, `@eternl/tools@0.62.0`.

## 0.61.0

- Update `@eternl/big@0.61.0`, `@eternl/primitives@0.61.0`, `@eternl/tools@0.61.0`.

## 0.60.0

- Update `@eternl/big@0.60.0`, `@eternl/primitives@0.60.0`, `@eternl/tools@0.60.0`.

## 0.59.0

- Update `@eternl/big@0.59.0`, `@eternl/primitives@0.59.0`, `@eternl/tools@0.59.0`.

## 0.55.0

- Update `@eternl/big@0.55.0`, `@eternl/primitives@0.55.0`, `@eternl/tools@0.55.0`.

## 0.54.0

- Decode deeply nested transaction metadata and Plutus data without exhausting the call stack.
- Update `@eternl/big@0.54.0`, `@eternl/primitives@0.54.0`, `@eternl/tools@0.54.0`.

## 0.53.0

- Decode deeply nested CBOR containers and native scripts using iterative traversal.
- Update `@eternl/big@0.53.0`, `@eternl/primitives@0.53.0`, `@eternl/tools@0.53.0`.

## 0.52.0

- Update `@eternl/big@0.52.0`, `@eternl/primitives@0.52.0`, `@eternl/tools@0.52.0`.

## 0.51.0

- Update `@eternl/big@0.51.0`, `@eternl/primitives@0.51.0`, `@eternl/tools@0.51.0`.

## 0.50.0

- Update `@eternl/big@0.50.0`, `@eternl/primitives@0.50.0`, `@eternl/tools@0.50.0`.

## 0.49.1

- Update `@eternl/big@0.49.1`, `@eternl/primitives@0.49.1`, `@eternl/tools@0.49.1`.

## 0.49.0

- Update `@eternl/big@0.49.0`, `@eternl/primitives@0.49.0`, `@eternl/tools@0.49.0`.

## 0.48.0

- Accept Alonzo blocks starting at protocol version 5. Remove `variantId` and the unused envelope hash from Dijkstra facts while retaining body IDs.
- Update `@eternl/big@0.48.0`, `@eternl/primitives@0.48.0`, `@eternl/tools@0.48.0`.

## 0.47.0

- Add `@eternl/cbor/facts` for JSON-safe transaction observations, including Dijkstra parents and children.

## 0.46.0

- Update `@eternl/big@0.46.0`, `@eternl/primitives@0.46.0`, `@eternl/tools@0.46.0`.

## 0.45.0

- Update `@eternl/big@0.45.0`, `@eternl/primitives@0.45.0`, `@eternl/tools@0.45.0`.

## 0.44.0

- Update `@eternl/big@0.44.0`, `@eternl/primitives@0.44.0`, `@eternl/tools@0.44.0`.

## 0.43.0

- Add Dijkstra block and submission framing, parent and child codecs, protocol parameter fields and opt-in validation. Support Plutus V4 integrity hashes, exact cost models, chunked strings and byte-preserving witness merging.
- Update `@eternl/big@0.43.0`, `@eternl/primitives@0.43.0`, `@eternl/tools@0.43.0`.

## 0.42.0

- Update `@eternl/big@0.42.0`, `@eternl/primitives@0.42.0`, `@eternl/tools@0.42.0`.

## 0.41.1

- Update `@eternl/big@0.41.1`, `@eternl/primitives@0.41.1`, `@eternl/tools@0.41.1`.

## 0.41.0

- Update `@eternl/big@0.41.0`, `@eternl/primitives@0.41.0`, `@eternl/tools@0.41.0`.

## 0.40.0

- Update `@eternl/big@0.40.0`, `@eternl/primitives@0.40.0`, `@eternl/tools@0.40.0`.

## 0.39.0

- Use embedded protocol magic when decoding Byron address networks. Validate address envelopes in both models.
- Update `@eternl/big@0.39.0`, `@eternl/primitives@0.39.0`, `@eternl/tools@0.39.0`.

## 0.38.1

- Update `@eternl/big@0.38.1`, `@eternl/primitives@0.38.1`, `@eternl/tools@0.38.1`.

## 0.38.0

- Update `@eternl/big@0.38.0`, `@eternl/primitives@0.38.0`, `@eternl/tools@0.38.0`.

## 0.37.0

- Update `@eternl/big@0.37.0`, `@eternl/primitives@0.37.0`, `@eternl/tools@0.37.0`.

## 0.36.0

- Introduce the limited UPLC Flat codec and data parameter helpers. Fix CommonJS initialization and comparisons of inline datum tags.
- Update `@eternl/big@0.36.0`, `@eternl/primitives@0.36.0`, `@eternl/tools@0.36.0`.

## 0.35.0

- Update `@eternl/big@0.35.0`, `@eternl/primitives@0.35.0`, `@eternl/tools@0.35.0`.

## 0.34.0

- Update `@eternl/big@0.34.0`, `@eternl/primitives@0.34.0`, `@eternl/tools@0.34.0`.

## 0.33.0

- Update `@eternl/big@0.33.0`, `@eternl/primitives@0.33.0`, `@eternl/tools@0.33.0`.

## 0.32.0

- Update `@eternl/big@0.32.0`, `@eternl/primitives@0.32.0`, `@eternl/tools@0.32.0`.

## 0.31.5

- Update `@eternl/big@0.31.5`, `@eternl/primitives@0.31.5`, `@eternl/tools@0.31.5`.

## 0.31.4

- Recognize datum hashes as Alonzo-era output data when choosing transaction envelopes.
- Update `@eternl/big@0.31.4`, `@eternl/primitives@0.31.4`, `@eternl/tools@0.31.4`.

## 0.31.3

- Update `@eternl/big@0.31.3`, `@eternl/primitives@0.31.3`, `@eternl/tools@0.31.3`.

## 0.31.2

- Update `@eternl/big@0.31.2`, `@eternl/primitives@0.31.2`, `@eternl/tools@0.31.2`.

## 0.31.1

- Update `@eternl/big@0.31.1`, `@eternl/primitives@0.31.1`, `@eternl/tools@0.31.1`.

## 0.31.0

- Update `@eternl/big@0.31.0`, `@eternl/primitives@0.31.0`, `@eternl/tools@0.31.0`.

## 0.30.1

- Update `@eternl/big@0.30.1`, `@eternl/primitives@0.30.1`, `@eternl/tools@0.30.1`.

## 0.30.0

- Update `@eternl/big@0.30.0`, `@eternl/primitives@0.30.0`, `@eternl/tools@0.30.0`.

## 0.29.1

- Update `@eternl/big@0.29.1`, `@eternl/primitives@0.29.1`, `@eternl/tools@0.29.1`.

## 0.29.0

- Update `@eternl/big@0.29.0`, `@eternl/primitives@0.29.0`, `@eternl/tools@0.29.0`.

## 0.28.0

- Retain the original bytes of caller-supplied fixed transactions.
- Update `@eternl/big@0.28.0`, `@eternl/primitives@0.28.0`, `@eternl/tools@0.28.0`.

## 0.27.0

- Correct script integrity hash validation for decoded transactions.
- Update `@eternl/big@0.27.0`, `@eternl/primitives@0.27.0`, `@eternl/tools@0.27.0`.

## 0.26.1

- Update `@eternl/big@0.26.1`, `@eternl/primitives@0.26.1`, `@eternl/tools@0.26.1`.

## 0.26.0

- Update `@eternl/big@0.26.0`, `@eternl/primitives@0.26.0`, `@eternl/tools@0.26.0`.

## 0.25.2

- Update `@eternl/big@0.25.2`, `@eternl/primitives@0.25.2`, `@eternl/tools@0.25.2`.

## 0.25.1

- Update `@eternl/big@0.25.1`, `@eternl/primitives@0.25.1`, `@eternl/tools@0.25.1`.

## 0.25.0

- Update `@eternl/big@0.25.0`, `@eternl/primitives@0.25.0`, `@eternl/tools@0.25.0`.

## 0.24.3

- Update `@eternl/big@0.24.3`, `@eternl/primitives@0.24.3`, `@eternl/tools@0.24.3`.

## 0.24.2

- Update `@eternl/big@0.24.2`, `@eternl/primitives@0.24.2`, `@eternl/tools@0.24.2`.

## 0.24.1

- Use `minFeeRefScriptCostPerByte` for Conway reference script costs.
- Update `@eternl/big@0.24.1`, `@eternl/primitives@0.24.1`, `@eternl/tools@0.24.1`.

## 0.24.0

- Update `@eternl/big@0.24.0`, `@eternl/primitives@0.24.0`, `@eternl/tools@0.24.0`.

## 0.23.1

- Handle multiple voters and governance actions in voting procedures.

## 0.23.0

- Update `@eternl/big@0.23.0`, `@eternl/primitives@0.23.0`, `@eternl/tools@0.23.0`.

## 0.22.0

- Update `@eternl/big@0.22.0`, `@eternl/primitives@0.22.0`, `@eternl/tools@0.22.0`.

## 0.20.2

- Update `@eternl/big@0.20.2`, `@eternl/primitives@0.20.2`, `@eternl/tools@0.20.2`.

## 0.20.1

- Update `@eternl/big@0.20.1`, `@eternl/primitives@0.20.1`, `@eternl/tools@0.20.1`.

## 0.20.0

- Update `@eternl/big@0.20.0`, `@eternl/primitives@0.20.0`, `@eternl/tools@0.20.0`.

## 0.19.0

- Update `@eternl/big@0.19.0`, `@eternl/primitives@0.19.0`, `@eternl/tools@0.19.0`.

## 0.18.0

- Update `@eternl/big@0.18.0`, `@eternl/primitives@0.18.0`, `@eternl/tools@0.18.0`.

## 0.17.0

- Use `@eternl/primitives` for shared scalar types and remove unused dependencies.
- Update `@eternl/primitives@0.17.0`, `@eternl/big@0.17.0`, `@eternl/tools@0.17.0`.

## 0.16.2

- Update `@eternl/big@0.16.2`, `@eternl/tools@0.16.2`.

## 0.16.1

- Update `@eternl/big@0.16.1`, `@eternl/tools@0.16.1`.

## 0.16.0

- Encode required signers using the set representation of the target era.
- Update `@eternl/big@0.16.0`, `@eternl/tools@0.16.0`.

## 0.15.7

- Update `@eternl/big@0.15.7`, `@eternl/tools@0.15.7`.

## 0.15.4

- Update `@eternl/tools@0.15.4`, `@eternl/big@0.15.4`.

## 0.15.3

- Update `@eternl/big@0.15.3`, `@eternl/tools@0.15.3`.

## 0.15.2

- Update `@eternl/big@0.15.2`, `@eternl/tools@0.15.2`.

## 0.15.1

- Update `@eternl/big@0.15.1`, `@eternl/tools@0.15.1`.

## 0.15.0

- Update `@eternl/big@0.15.0`, `@eternl/tools@0.15.0`.

## 0.14.0

- Rename the governance action field `policyHash` to `guardrailsScriptHash`. Add preflight checks for auxiliary data and script integrity hashes.
- Update `@eternl/big@0.14.0`, `@eternl/tools@0.14.0`.

## 0.12.2

- Decode legacy Plutus data containing chunkless indefinite byte strings.

## 0.12.1

- Update `@eternl/tools@0.12.1`.

## 0.12.0

- Update `@eternl/big@0.12.0`, `@eternl/tools@0.12.0`.

## 0.11.0

- Update TypeScript path resolution.
- Update `@eternl/big@0.11.0`, `@eternl/tools@0.11.0`.

## 0.10.29

- Update `@eternl/big@0.10.29`, `@eternl/tools@0.10.29`.

## 0.10.28

- Update `@eternl/big@0.10.28`, `@eternl/tools@0.10.28`.

## 0.10.27

- Expose `stripAttachedBytes` for decoded CBOR graphs.
- Update `@eternl/big@0.10.27`, `@eternl/tools@0.10.27`.

## 0.10.26

- Update `@eternl/big@0.10.26`, `@eternl/tools@0.10.26`.

## 0.10.25

- Update `@eternl/big@0.10.25`, `@eternl/tools@0.10.25`.

## 0.10.24

- Update `@eternl/big@0.10.24`, `@eternl/tools@0.10.24`.

## 0.10.23

- Update `@eternl/big@0.10.23`, `@eternl/tools@0.10.23`.

## 0.10.22

- Update `@eternl/big@0.10.22`, `@eternl/tools@0.10.22`.

## 0.10.21

- Update `@eternl/big@0.10.21`, `@eternl/tools@0.10.21`.

## 0.10.20

- Expose `@eternl/cbor/lib/util` as a package entry point.
- Update `@eternl/big@0.10.20`, `@eternl/tools@0.10.20`.

## 0.10.19

- Update `@eternl/big@0.10.19`, `@eternl/tools@0.10.19`.

## 0.10.18

- Remove the legacy transaction UI helper from the CBOR library.
- Update `@eternl/big@0.10.18`, `@eternl/tools@0.10.18`.

## 0.10.17

- Use `@eternl/big` for CBOR numbers, retaining encoding information. Add transaction metadata conversions and remove UTxO calculation helpers.
- Update `@eternl/tools@0.10.17`, `@eternl/big@0.10.17`.

## 0.10.16

- Add ledger-focused validation, buffer type aliases and encoder support for both decoder models.
- Update `@eternl/tools@0.10.16`.

## 0.10.15

- Add buffer decoding, fast ingestion frames, validation options, set-tag checks and transaction hashing from encoded bytes.
- Update `@eternl/tools@0.10.15`.

## 0.10.14

- Expose CIP-21 transaction and body validation through `@eternl/cbor/validate`.
- Update `@eternl/tools@0.10.14`.

## 0.10.13

- Update `@eternl/tools@0.10.13`.

## 0.10.12

- Update `@eternl/tools@0.10.12`.

## 0.10.11

- Update `@eternl/tools@0.10.11`.

## 0.10.10

- Update `@eternl/tools@0.10.10`.

## 0.10.9

- Update `@eternl/tools@0.10.9`.

## 0.10.8

- Update `@eternl/tools@0.10.8`.

## 0.10.7

- Update `@eternl/tools@0.10.7`.

## 0.10.6

- Update `@eternl/tools@0.10.6`.

## 0.10.5

- Update `@eternl/tools@0.10.5`.

## 0.10.4

- Update `@eternl/tools@0.10.4`.

## 0.10.3

- Update `@eternl/tools@0.10.3`.

## 0.10.2

- Update `@eternl/tools@0.10.2`.

## 0.10.1

- Update `@eternl/tools@0.10.1`.

## 0.10.0

- Update `@eternl/tools@0.10.0`.

## 0.9.29

- Update `@eternl/tools@0.9.29`.

## 0.9.28

- Include a generated entry point index.
- Update `@eternl/tools@0.9.28`.

## 0.9.27

- Update `@eternl/tools@0.9.27`.

## 0.9.26

- Update `@eternl/tools@0.9.26`.

## 0.9.25

- Update `@eternl/tools@0.9.25`.

## 0.9.24

- Update `@eternl/tools@0.9.24`.

## 0.9.23

- Coordinated version update.

## 0.9.22

- Coordinated version update.

## 0.1.3

- Coordinated version update.

## 0.1.2

- Re-export encoding and decoding helpers from the root module.

## 0.1.1

- Add package usage documentation.

## 0.1.0

- Introduce the CBOR library.
