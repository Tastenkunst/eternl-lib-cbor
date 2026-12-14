# Dijkstra decoder fixtures

- `musashi-populated.cbor`: read-only public Musashi capture at 2026-10-13T08:56:13Z; 249 transactions, no children. Peer-reported header hash: `9d57c065a762092193a16807dfc196577138ab8a618174bd5a2ff0c3b818162e`.
- `musashi-empty.cbor`: fresh capture at 2026-10-13T11:27:43.738Z from `leios-node.play.dev.cardano.org:3001`, magic 164, NtN 14, slot 3151629/block 141906. Peer-reported header hash: `ec2095559930549ed6de94134918ed5c875b11a5ea7a6b1f101b20d90394beda`.
- `ledger-transaction.cbor`: unchanged golden mempool transaction from IntersectMBO/cardano-ledger revision `8a054a384ec5f7aeb2aa092732525af61d9cdc68`, `eras/dijkstra/impl/golden/tx.cbor`. It includes one child and BLS registration/account assertion data. Tests convert only its outer submission tuple to a block tuple, preserving every author-supplied field. This is independent reference evidence, not a live Musashi observation. Source license: Apache-2.0, retained in `LEDGER-LICENSE` and `LEDGER-NOTICE` (Copyright Input Output Global, Inc.; see upstream source headers).
- `musashi-child.cbor`: live block 142560/slot 3166508 with one parent and one child, observed by the continuous run at 2026-10-13T15:35:08.330Z and fetched again at 16:01:08.743Z from `leios-node.play.dev.cardano.org:3001`, magic 164. The second fetch reproduced the original SHA-256 and header hash `f00498d513ceb90a0253e0b575008689909887d1f6666b53de91f161eef344d3`. `musashi-child.json` contains independently computed Python body IDs and decoded header/input/output/witness expectations.
- `pinned-ledger.cddl`: unchanged `eras/dijkstra/impl/cddl/data/dijkstra.cddl` at the same ledger revision; Apache-2.0 with the notices above. Tests compare the specimen's field/tag inventory directly with this file. This is a test reference, not a replacement for the package's historical `spec/` files.
- `semantic-coverage.cbor` and `semantic-block.cbor`: independently authored Python serialization specimens covering all 25 parent fields, 19 child fields, nine witness fields, 15 certificates, seven governance actions, 53 protocol parameters, native/redeemer tags, all auxiliary fields, and extended header/certificate containers. `semantic-coverage.json` records the inventory and independent hashes. They are valid wire-shape examples with synthetic signatures/scripts/balances, not ledger-valid transactions or Haskell-generated golden data.

`manifest.json` records raw sizes and SHA-256 checksums. The peer's exact binary revision is unknown. Wire compatibility does not establish ledger/consensus validity. Fixtures are test data and are not part of the npm package's files list.

`body-hashes.json` records independently computed Python Blake2b-256 IDs for the original golden parent and child body slices.

`protocol-parameters.json` contains manually authored wire vectors for every parameter-update key 38–56, with explicit expected decimal integers and rational pairs. They come from the pinned Dijkstra CDDL and Haskell field codecs, independently of Eternl's encoder, and include uint16/uint32/int64/uint64 boundaries, values above JavaScript's safe-integer range, zero and null. These are specification vectors, not upstream-generated golden CBOR or live observations. Tests also embed them in parent/child proposals and cover valid boundary values, retained scalar/array references and edits. The semantic codecs follow the existing assumption of spec-compliant node data.

The synthetic wire examples and expected hashes were generated independently with Python. The tests consume the recorded inputs offline.

`encoding-edits.json` contains original and edited submissions with independent Python BLAKE2b-256 parent and child IDs. The tests edit models that still carry original bytes and compare the resulting serialization and identities.

`script-integrity.json` retains ten transaction envelopes produced by the pinned Musashi `cardano-cli` 11.2.2.0, revision `83c0b076019b62e839556be017dd25fec71698b3`, using the retained public Musashi parameter query. Each body's key 11 is the independent Haskell hash oracle. Cases cover Conway V1/V2/V3, Dijkstra V4, a datum, changed execution budgets, changed redeemer data, all four languages together, a datum-only transaction with absent redeemers, and a V4 cost-model first parameter overridden to the exact integer `9007199254740993`. The override is passed to Haskell as an unquoted JSON integer and retained as a string in the fixture to avoid JavaScript rounding. The synthetic input is nonexistent; these are hash vectors, not submitted or ledger-valid transactions. The CLI omits V4 scripts from its witness serialization, but computes the V4 language view from the supplied script file. Tests explicitly supply the intended languages. Child tests reuse the same per-body integrity components; the CLI does not independently construct those children.

The six original `targeted/*/submission.cbor` files, `reference-script-syntax.json` and `protocol-parameters-cli.json` come from Musashi prototype-2026w40a. The submissions match the source digests in `chunked-cli.json`. The syntax vectors retain their reference results. The parameter query is the offline input for the optional integrity generator. All eight inputs are covered by `manifest.json`.

Regenerate from the package root with `CARDANO_CLI=/path/to/cardano-cli node test-fixtures/dijkstra/generate-script-integrity.mjs`. It requires the pinned CLI but no node, wallet credentials, npm evaluator or Eternl codec. It does not submit transactions. The script uses a constant UPLC program solely to request each language view; it establishes no execution or context compatibility.

Dijkstranet fixtures were captured on 9 November 2026 from
`dijkstra-node.play.dev.cardano.org:3001`, magic 6, N2N 14. They use the ten-field
Praos header and protocol 12, with no Leios certificate/announcement. The explicit
`praos` option admits this header; the existing default stays `leios`.

- `dijkstranet-first.cbor`: first Dijkstra block, height 64739, slot 1296023,
  hash `060b416fd53c32e94b6e45a2b03dd01dcdc914702cefe8993d4a205f471a476a`.
- `dijkstranet-populated.cbor`: height 66086, slot 1323424, one transaction,
  hash `3ca025672aea5bbb68cc38eedb4c55a640c0e723b3c9eaf927bcd911b50fefd7`.

The remote node's executable revision was not attested.
