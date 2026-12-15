# @eternl/cbor

CBOR primitives, Cardano encoders and decoders, transaction facts, and a limited UPLC/Flat codec.

## Install

The source is available under Apache-2.0. The npm install command below
requires a public release or access to an earlier restricted version.
See [Standalone development](#standalone-development) to build from source.

```sh
npm install @eternl/cbor
```

## Standalone development

Use Node.js 24 and pnpm 10.29.3 in a checkout of this library.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm test
pnpm llms:check
pnpm test:package
```

The three Eternl dependencies are available from the public npm registry. The
test suite reads local vectors and requires no Cardano node or CLI. See the
[fixture notes](test-fixtures/dijkstra/README.md) for optional regeneration.
The packed consumer check loads every entry point in ESM and CommonJS and
type-checks imports in a temporary project. The tarball contains the distribution, CDDL references, index, README,
manifest, license and notices.

Run `pnpm llms:generate` after changing entry points. Use a Changeset for
publish-impacting changes.

## Exports

- The `@eternl/cbor` root includes the Cardano encoders, decoders and validation helpers.
- Use `@eternl/cbor/codec` for CBOR values, the reader, encoding and decoding
  without loading the Cardano ledger or hashing code. This entry uses the same
  constructors as `@eternl/cbor/lib` and expects a Buffer implementation.
- Subpaths:
  - `@eternl/cbor/codec`
  - `@eternl/cbor/facts`
  - `@eternl/cbor/metadata`
  - `@eternl/cbor/lib`
  - `@eternl/cbor/lib/reader`
  - `@eternl/cbor/lib/util`
  - `@eternl/cbor/encode`
  - `@eternl/cbor/encode/dijkstra`
  - `@eternl/cbor/encode/dijkstra-reference`
  - `@eternl/cbor/encode/conway`
  - `@eternl/cbor/encode/blocks`
  - `@eternl/cbor/encode/types`
  - `@eternl/cbor/decode`
  - `@eternl/cbor/decode/dijkstra`
  - `@eternl/cbor/decode/script`
  - `@eternl/cbor/decode/types`
  - `@eternl/cbor/decode-buffer`
  - `@eternl/cbor/decode-buffer/dijkstra`
  - `@eternl/cbor/decode-buffer/types`
  - `@eternl/cbor/decode-buffer/blocks`
  - `@eternl/cbor/validate`
  - `@eternl/cbor/validate/dijkstra`
  - `@eternl/cbor/validate/dijkstra-reference`
  - `@eternl/cbor/validate/conway`
  - `@eternl/cbor/validate/types`
  - `@eternl/cbor/convert`
  - `@eternl/cbor/uplc`

## Usage

```ts
import { cn, encodeCbor, decodeCbor } from '@eternl/cbor/codec'
import { encodeHash }                 from '@eternl/cbor/encode'
import { decodeHash }                 from '@eternl/cbor/decode'
import { validateTxBody }             from '@eternl/cbor/validate'
import {
  IValidationFeature,
  VALIDATION_MODE,
}                                     from '@eternl/cbor/validate/types'

const raw       = encodeCbor(cn(42))
const decoded   = decodeCbor(raw)
const hashBytes = encodeHash('a1b2c3')
const hashHex   = decodeHash(hashBytes)
const txBodyCbor = Buffer.from('a30081825820a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a100018182581d70f202bcf0f5d2947424ec4bb906ad6ff2beecf7f4d16439c086f08001a000f4240021a0002f751', 'hex')
const errors    = validateTxBody(txBodyCbor)
const ledgerValidationErrors = validateTxBody(txBodyCbor, {
  mode: VALIDATION_MODE.LEDGER
})
const noCanonicalCip21Errors = validateTxBody(txBodyCbor, {
  mode: VALIDATION_MODE.CIP21,
  features: IValidationFeature.CIP21_RESTRICTIONS
})
```

## Decoded value types

`CborArray` and `CborMap` default to `CborValue` for their elements, keys and values.
The codec guards accept `unknown`. Use them when reading untrusted data.
For a known schema you can specify types such as `CborMap<CborNumber, string>`.
`getMapValue` accepts a numeric key or its `CborNumber` representation for that map
and returns `string | undefined`.

`toMetadatumJson` returns `MetadatumJson`, a string, number, list or object with
recursively typed values. Check the shape before accessing a field.

```ts
import { decodeMetadataHex, toMetadatumJson } from '@eternl/cbor/metadata'

const metadata = toMetadatumJson(decodeMetadataHex('a16574797065738100'))
if (typeof metadata === 'object' && !Array.isArray(metadata)) {

  const roles = metadata.types
  if (Array.isArray(roles)) console.log(roles)
}
```

## Metadata integers

`@eternl/cbor/metadata` owns the typed transaction metadata and binary format.
When constructing metadata, pass a `bigint` for integers outside the JavaScript
safe range. Unsafe number inputs are rejected because their original digits
may already be lost. `toMetadatumJson` emits safe integers as numbers and larger
integers as decimal strings, including nested values and map keys. This matches
the integer output of the tagged JSON adapter in `@eternl/tools/lib/json`.
Plain strings can also represent text. Keep typed metadata for a lossless
round trip back to CBOR.

## Conway structural field validation

`@eternl/cbor/validate/conway` provides an explicit, opt-in field boundary against
Conway ledger revision `6176e413b2be9880c23cedbdaa899f9752693b22` (the pinned
[conformance corpus](https://github.com/r2rationality/cardano-cbor-dataset/tree/ed6c49a4e273bb540a26c46d61c011974d0192f6/dataset/conway)).
`conwayFieldRules` lists all 97 structural rules in that corpus, including complete
transactions and bodies, outputs, witness sets, auxiliary data, blocks, headers,
certificates and governance fields. Unsupported rule names fail explicitly.
These checks validate wire structure and decoder constraints; they do not evaluate
scripts, signatures, UTxO state, fees, consensus or hardware-wallet policy.

```ts
import { decodeTransactionInput } from '@eternl/cbor/decode'
import { type EncodedTransactionInput } from '@eternl/cbor/encode/types'
import { decodeConwayFieldCbor, validateConwayFieldCbor } from '@eternl/cbor/validate/conway'

const input = decodeTransactionInput(
  decodeConwayFieldCbor(inputBytes, 'transaction_input') as EncodedTransactionInput,
)
const errors = validateConwayFieldCbor(inputBytes, 'transaction_input')
```

`decodeConwayFieldCbor` checks strict CBOR framing, decodes once with byte tracking,
validates the field and returns that same low-level CBOR tree. It throws on failure.
`validateConwayFieldCbor` instead returns zero or one `{ position, message }` errors.
`assertConwayField(value, rule)` checks an already decoded value; use the raw entry
point when validating original wire syntax, since permissive decoding can discard
wire-level distinctions.

The checks do not modify `CborNumber`s, reduce stored ratios, reorder maps or
replace original byte slices. Conway-specific rules include definite hash byte
strings, definite execution-unit tuples, bounded *reduced* rationals and native
script alternatives 0–5, including nested scripts. Protocol 11 accepts repeated
native-script/data/key witnesses while requiring unique Plutus script bytes.
Block invalid-transaction indices must be strictly increasing and in bounds. The existing Dijkstra
validation/profile and the ordinary fast readers are unchanged. Trusted-node
consumers can keep using those readers without this extra validation pass.

Ordinary encoders preserve supported authored encoding details while encoding
current field values. This includes Plutus constructor indices, general-constructor
tuple framing, byte-chunk heads, redeemer tuples and witness tuples. Decoded Conway
redeemer arrays retain their authored form; newly authored Conway redeemers default
to maps, and Dijkstra still requires maps. Replacing the decoded collection with an
ordinary array uses the target era's default again. Conway body and auxiliary-data preservation includes nested
CborNumber discriminators/map keys, tuple and tag headers, URLs/addresses, voting
keys and metadata chunks, also without byte tracking. Metadata's `chunkEncoding`
is used only while its chunks still match the current value; editing that value
encodes the edit. Replacing a Buffer or CborNumber can replace its own encoding
metadata, as before. Asset-map order remains authored order; the reference
ledger's standalone map sorting is still a reported conformance difference.
Original `.bytes` remain the authority for signed/hash identity where semantic
models do not yet retain every representation detail.

## Optional Dijkstra structural checks

The current Dijkstra buffer and string decoders accept `{ validate: true }` to
check transaction bodies, witnesses, auxiliary data and embedded children on the
same parsed trees used for decoding. The existing frame reader still enforces
wire framing, envelope shape and producer/submission validity flags. Numeric
values and their original CBOR widths remain intact.

```ts
import {
  decodeDijkstraBlockTransactionCbor,
  decodeDijkstraSubmissionCbor,
  decodeDijkstraBlockCbor,
} from '@eternl/cbor/decode-buffer/dijkstra'

const transaction = decodeDijkstraBlockTransactionCbor(rawTransaction, { validate: true })
const submission = decodeDijkstraSubmissionCbor(rawSubmission, { validate: true })
const musashiBlock = decodeDijkstraBlockCbor(rawBlock, 'leios', { validate: true })
// Select 'praos' for the current DijkstraNet header profile.
```

These are opt-in structural transaction checks; defaults retain trusted-node
decoding. They do not execute scripts, verify signatures or establish ledger
acceptance. The block option checks its transactions; it does not add consensus
or header validation. The same options work at `@eternl/cbor/decode/dijkstra`.
`assertDijkstraTransactionParts` at `@eternl/cbor/validate/dijkstra` checks already
decoded parts without changing them; callers of that lower-level function must
enforce their own envelope and wire framing first.

## Current Dijkstra transactions

The ordinary `decode`, `decode-buffer` and `encode` modules map the fields in [`spec/dijkstra.cddl`](spec/dijkstra.cddl) directly. Buffer and string model definitions and decoders remain separate. Use the normal `Transaction`, `SubTransaction`, body and field types; there is no parallel Dijkstra body model. The bundled CDDL from ledger revision `94755ead5446ca1dd8fbef87191a884f93910d44` is byte-identical to the test reference at `8a054a384ec5f7aeb2aa092732525af61d9cdc68`.

```ts
import { cn } from '@eternl/cbor/lib'
import { decodeDijkstraSubmissionCbor } from '@eternl/cbor/decode-buffer/dijkstra'
import { encodeDijkstraSubmissionCbor } from '@eternl/cbor/encode/dijkstra'
import { validateDijkstraSubmissionCbor } from '@eternl/cbor/validate/dijkstra'

const transaction = decodeDijkstraSubmissionCbor(submissionBytes)
transaction.body.fee = cn(200000)
const editedBytes = encodeDijkstraSubmissionCbor(transaction)
const errors = validateDijkstraSubmissionCbor(editedBytes)
```

Normal `encodeTransactionBody`, `encodeSubTransactionBody`, `encodeSubTransaction` and `encodeTransaction` accept both byte models. Pass `{ targetEra: ERA.DIJKSTRA }` when authoring Dijkstra submissions. The thin `encode/dijkstra` helpers select the era and tuple envelope; their `*Cbor` functions return `Buffer`. `encodeDijkstraSubmission` and `encodeDijkstraBlockTransaction` return low-level CBOR values. Submissions retain a decoded `submissionFormat` (or ordinary `isValid: true`), defaulting to `flagless` for newly constructed models without a validity field; `{ format: 'legacy-true' }` explicitly emits the compatibility `true` before auxiliary data. `encodeDijkstraBlockTransactionCbor(transaction, isValid)` takes producer validity separately and appends it after auxiliary data. Child tuples have no validity flag.

Encoding uses current fields, never cached frame bytes or body hashes. It does not mutate the model, recalculate auxiliary/script-integrity hashes, merge witnesses, repair invalid inputs, or preserve signatures after edits. Re-serialization can change original CBOR representation and body IDs even when decoded values agree; retain the decoder's original slices for already-signed data. A decoded empty child list represents an absent field and is omitted on encoding.

`computeScriptIntegrityHash` accepts a parent or standalone child and explicit Plutus V1–V4 languages and cost models. Children default to Dijkstra redeemer-map encoding. For an authored Dijkstra parent, or after changing decoded redeemers/budgets, pass `redeemerEncoding: 'map'` to recompute those bytes; callers must supply the languages actually used by that body, including reference scripts resolved outside the witness set. Hashing does not evaluate scripts or resolve a batch. Independent Haskell CLI vectors cover the V4 language view and historical language encodings.

Cost-model values accept `BigSource` (numbers, exact integer strings or Big values), so decoded Int64 parameters need no floating-point conversion. A Dijkstra parent with datums but no redeemers also needs explicit `redeemerEncoding: 'map'`: its minimum detectable era alone cannot select the active era's empty-map hash preimage. Ten independent CLI vectors include this case and a parameter of `9007199254740993`; rounding that parameter to a JavaScript number changes the hash.

Validation is opt-in: `validateDijkstraSubmissionCbor`, `validateDijkstraBlockTransactionCbor`, `validateDijkstraTransactionBodyCbor` and `validateDijkstraSubTransactionBodyCbor` accept bytes or hex and return either `[]` or the first `{ position, message }` diagnostic. The profile checks current tuple/field shapes, integer and byte bounds, parameter domains, nested witnesses/scripts/auxiliary data, nonempty collections and duplicate identities. Child IDs and native-script/datum identities use original serialized bytes. No canonical-encoding or uniform set-tag policy is imposed by this profile. These are structural checks, not CIP-21/hardware checks or ledger acceptance: address semantics beyond reward-account shape, signatures, hashes linking body fields to scripts/auxiliary data, UTxO resolution, fees, balance conservation and script execution require higher layers.

Both semantic models now join legal chunked byte/text fields, including hashes, reward accounts, credentials, inputs, addresses, certificates, witnesses, script references and metadata. Encoded byte/text types expose the definite and chunked alternatives. Definite buffers retain their existing views; the buffer hash helpers also reuse a single chunk. Original frame/body bytes remain separate from these normalized values. The child-body encoder preserves the original representation when only byte/text representation differs; actual field edits still serialize. Ordinary parent re-encoding may normalize representation, so sign existing serialized bodies through the byte-preserving signing API. The independent fixtures cover field families and Haskell CLI decoding controls, not every possible serialization or ledger validity.

## Included Specs

The [Cardano CDDL references](spec/README.md) include source revisions, local changes and upstream notices.

## Transaction involvement facts

`extractTransactionFacts(cbor, era, options?)` from `@eternl/cbor/facts` produces JSON-safe, versioned neutral appearances for Byron through Conway (archive era tags 1–7).

Credential facts retain hash bytes, key/script/unknown kind, role, reason and a deterministic semantic path into the decoded transaction. Paths preserve array/map entry positions, including duplicate encoded appearances; they are not byte offsets or ledger input ordering. Input identities are unresolved: the consumer must join the exact creating output occurrence on its chosen branch. `extractOutputFacts` accepts the original creating output CBOR and caller-supplied provenance for Shelley-family resolved inputs. Byron uses archived bootstrap address bytes; no Shelley credential is invented for its witnesses.

Coverage includes output payment/stake credentials, required signers, actual key-witness hashes, native-script signers, witness/reference/auxiliary script identities, asset policies/names/encoded quantities, certificate families 0–18, withdrawals, genesis protocol updates, DRep/committee/pool voters and all Conway proposal families. Events preserve original CBOR. Metadata labels and text leaves include their label/path provenance; label 674 text is not automatically classified as a user message. Asset entries preserve encoded duplicates/zeros rather than presenting ledger-normalized balances.

`effect` describes the containing transaction's validity branch: ordinary fields are `applied` for a valid transaction and `unapplied` for an invalid one, with the opposite branch for collateral return. Witnesses, script identities and opaque references are `observed`. An applied proposal is a submitted proposal, not an enacted treasury payout. No field proves ownership, signature validity, script control, reward origin or accounting classification.

Exact 28-byte datum/redeemer/metadata byte values become `unknown` credential references. Tagged bignum payloads, byte substrings and script bytecode contents do not. Nested application-defined CBOR is not decoded speculatively; protocol adapters must define its encoding and authority. Pointer addresses preserve their address/payment facts but require ledger certificate resolution to establish a stake credential.

The extractor requires trusted/validated archive CBOR; it is not a transaction validity checker. Input size is capped at 16 MiB. A default 100,000-node/fact traversal budget fails explicitly instead of returning partial history; callers may set `maxFacts` up to 1,000,000. Consumers must publish all facts and their coverage checkpoint atomically, associate facts with their selected-chain inclusion, invalidate detached facts on rollback and change their projection version when interpretation changes.

`extractDijkstraTransactionFacts(originalBlockTuple, options?)` accepts only the dedicated in-block `[body, witnesses, auxiliary, producerValid]` envelope. It returns a version-2 bundle with separate `parent` and `children` body facts. Each body retains its exact body CBOR, ordinary transaction body ID, child ordinal, envelope path and validity source. No additional envelope hash is computed or returned. Child facts inherit the enclosing parent's producer outcome; a child has no independent validity flag. Cached facts need the selected parent inclusion context and invalidation when that inclusion changes. A child body ID alone is insufficient because the same child bytes may appear under different producer outcomes. Paths inside `facts` are relative to that body's original tuple, with `envelopePath` locating it in the parent. Submissions and standalone child envelopes are rejected. Historical `extractTransactionFacts` and `TRANSACTION_FACTS_VERSION` remain at version 1.

Dijkstra facts include guards and required top-level guards, direct account deposits, account assertions, current certificates (including exact BLS evidence), metadata and Plutus V4/native guard references. Direct deposit appearances follow the producer branch. Account-balance and starting-account-balance assertions are observations; they do not establish a balance or money movement. Opaque 28-byte guard data remains `unknown`/`observed`, distinct from typed guard credentials. One traversal budget covers the parent and every child. `extractOutputFacts` also accepts era 8 for separately resolved original creating outputs, including V4 reference scripts. SQL storage, occurrence selection, input resolution, wallet ownership and account accounting remain consumer responsibilities.

Representation and script-language tags follow the package's checked-in era CDDL and the [upstream Conway CDDL](https://github.com/IntersectMBO/cardano-ledger/blob/master/eras/conway/impl/cddl/data/conway.cddl). The fixture matrix checks every certificate/voter/proposal family, invalid-transaction branches, raw-byte references, exact integers, original native-script hashing and explicit budget failure. Full-chain semantic/ledger parity is a separate consumer gate.

## UPLC/Flat codec: scope and limitations

`validatePlutusScript(bytes, language, 'plutus-1.68-pv12')`, exported from `@eternl/cbor/validate`, checks phase-1 script binary well-formedness against the pinned Plutus 1.68/PV12 decoder. Supply the ledger's serialised script bytes (one CBOR byte-string wrapper) and language number 1–4. It returns `valid`, `invalid` or `incomplete`; unknown/missing profiles, the 1 MiB script limit, 8,192-bit natural-number limit or embedded-Data nesting capacity stay incomplete. Word64 overflow is invalid. This profile includes the pinned ledger's V4-through-V3 decoding behavior; it must not be inferred for other releases from PV12 alone. Successful validation does not prove scope, execution eligibility or successful evaluation. It does not rewrite bytes or alter the inspection codec below. Independent node evidence covers 55 syntax vectors.

`@eternl/cbor/uplc` (also exported from the package root) reads and writes the
Flat binary layer inside compiled Plutus scripts. It reuses this package's CBOR
codec and `PlutusData` objects. It adds no external runtime dependencies.

**This is a focused UPLC 1.0.0/1.1.0 binary codec, not a complete UPLC
implementation or a full port of `@harmoniclabs/uplc`.** It supports script
inspection, serialization and data-parameter application, including the
operations needed by Eternl's CIP-0113 adapters.

The module does not provide textual UPLC parsing or pretty-printing, term
equality/cloning utilities, variable-reference analysis, closed-term validation
(checking that every variable has a binding), named builtin catalogs or
builtin-version support checks, constant-type inference, or additional runtime
value types. It also does not execute scripts. Successful decoding verifies
the supported binary structure; it does not establish that a script is valid
for a particular ledger era or will execute successfully.

### Usage

```ts
import {
  decodeUplcProgram,
  encodeUplcProgram,
  extractUplcDataParameters,
  applyUplcDataParameters,
} from '@eternl/cbor/uplc'

const applied = decodeUplcProgram(Buffer.from(scriptCborHex, 'hex'), { format: 'cbor' })
const { program: template, parameters } = extractUplcDataParameters(applied, 2)
const rebuilt = applyUplcDataParameters(template, parameters)
const scriptBytes = encodeUplcProgram(rebuilt, { format: 'cbor' })
```

### Supported binary format and encoding behavior

- Supports UPLC 1.0.0 and 1.1.0, all ten term forms, and integer, byte string,
  UTF-8 string, unit, boolean, data, nested list and pair constants. BLS runtime
  values and newer constant types are rejected. Builtin IDs are retained as
  seven-bit numbers; ledger-era availability and variable scope are not checked.
- Programs and terms are plain discriminated objects. Variable indices are
  **one-based**, matching the wire encoding. Integers and indices use `bigint`.
- The default format is raw Flat. Explicit `format: 'cbor'` accepts one or two
  byte-string wrappers and emits one. Padding, trailing input, malformed type
  applications and unsupported versions fail with `UplcError` and `UPLC_ERROR`.
- Default limits are 1 MiB serialized bytes and 512 nesting levels. `maxBytes`
  and `maxDepth` are configurable (depth is capped at 1024); integer constants
  have an 8192-bit limit on their zigzag-encoded magnitude. Variables and term
  constructor tags are limited to 64 bits.
- Encoding normalizes embedded data: nonempty lists/maps/constructor fields use
  indefinite lengths, empty collections use definite lengths, integers and
  constructor tags use compact encodings, and long data bytes use 64-byte
  chunks. It preserves map entry order and does not mutate input objects.
  **Re-encoding is not guaranteed to retain a script's original bytes or hash.**
  Hash the original bytes when checking on-chain identity. Ordinary transaction
  and datum encoding outside this layer is unchanged.
- Parameter helpers build or peel data applications in source order. They do
  not execute scripts, optimize terms, or prove template identity; callers must
  authenticate the extracted template and parameters.

The implementation follows Appendix C of the
[Plutus Core specification](https://plutus.cardano.intersectmbo.org/resources/plutus-core-spec.pdf).
The [HarmonicLabs UPLC implementation](https://github.com/HarmonicLabs/uplc)
(`@harmoniclabs/uplc` 2.0.7, Apache-2.0) was used as a behavioral reference.
The implementation uses Eternl's object model and CBOR primitives. Committed
golden vectors record reference encoder output, so the tests run without
installing HarmonicLabs.

## Dijkstra block decoding

The development profile pinned to ledger `8a054a384ec5f7aeb2aa092732525af61d9cdc68` has dedicated entry points:

```ts
import { decodeDijkstraBlockCbor, decodeDijkstraBlockFrames } from '@eternl/cbor/decode-buffer/dijkstra'
// The same semantic decoder with hex-valued fields:
// import { decodeDijkstraBlockCbor } from '@eternl/cbor/decode/dijkstra'

const block = decodeDijkstraBlockCbor(blockBytes)
for (const transaction of block.transactions) {
  consume(transaction.body, transaction.txIsValid)
  for (const child of transaction.body.subTransactions) {
    consumeChild(child.body, child.txHash, child.parentTxHash)
  }
}
```

Both wrapped era-8 and unwrapped Dijkstra blocks are accepted. The older `decodeBlockCbor` APIs retain their historical-era contract; select the explicit Dijkstra entry point for this profile. `decodeDijkstraBlockFrames` is the buffer-only ingestion path: it frames and hashes transactions/children without semantically decoding their ledger bodies. Its `kind` is `dijkstra`.

For block transactions, `txCbor` is the **original block tuple**, with producer validity last. `decodeDijkstraBlockTransactionCbor` explicitly decodes that tuple; use the submission API below for author-supplied transaction tuples. Child tuples have no separate validity flag and retain their parent hash/index. Hashes are body-based transaction IDs, not Leios full-transaction hashes. Original body/header/witness/auxiliary slices remain available, without hex conversion on the buffer path. Raw frames and computed IDs remain buffers in both entry points; the string entry point converts semantic byte fields. Treat input and returned byte views as immutable.

The ordinary models expose parent/child guards and deposits, reward-account assertions at keys 26/27 and BLS pool registration data. `AccountBalanceIntervals` is a `CborMap<RewardAccount, AccountBalanceInterval>`. Its values follow CDDL directly: `Coin | [Coin, Coin | null] | [null, Coin]`. An exact balance is a `Coin`, including zero; interval tuples retain their lower/upper ordering and null bounds. Parent key 24 is `requiredTopLevelGuards`; parent-only key 27 is `startingAccountBalanceIntervals`. Header `versionInfo` means highest-supported-major-version/software-tag, not the historical protocol-version pair. Leios and Peras certificate containers are retained. Framing wrappers add raw slices and identities to the ordinary decoded models. The preliminary credential-keyed account map has been replaced by the CDDL reward-account map; callers must migrate that unreleased Dijkstra contract. Balanced batch construction and signing still require integration. Protocol-parameter updates now include keys 38–56 in both models, as described below. This is not full Dijkstra ledger conformance.

The decoder checks structural boundaries, tuple lengths, fixed header sizes, body-size/certificate-presence consistency, auxiliary envelope kinds, map-form redeemers and body/witness duplicate keys. It does not validate all ledger rules, signatures, certificate authenticity, body hash commitments or consensus. Unsupported body keys in this pinned profile fail explicitly. Live Musashi's exact binary revision is unknown.

See the [Dijkstra fixtures](test-fixtures/dijkstra/README.md) for the recorded header identities and network profiles.

## Dijkstra submission decoding

Use the explicit submission API when the selected network/era uses the pinned Dijkstra profile:

```ts
import { decodeDijkstraSubmissionCbor, decodeDijkstraSubmissionFrame } from '@eternl/cbor/decode-buffer/dijkstra'
// Hex-valued semantics: '@eternl/cbor/decode/dijkstra'

const submission = decodeDijkstraSubmissionCbor(submissionBytes)
console.log(submission.submissionFormat) // 'flagless' or 'legacy-true'
console.log(submission.txHash, submission.body.accountBalanceIntervals)
for (const child of submission.body.subTransactions) {
  consumeChild(child.body, child.witnessSet, child.auxiliaryData, child.parentTxHash)
}
```

The supported tuples are `[body, witnesses, auxiliaryDataOrNull]` and the transitional `[body, witnesses, true, auxiliaryDataOrNull]`. Submitted `false`, trailing block validity, extra/missing fields and array-form redeemers are rejected. An auxiliary-data boolean is rejected rather than confused with a validity flag. Both definite and indefinite outer arrays retain their exact supplied bytes. Children are three-field tuples and cannot contain parent-only fee, collateral, nested-child or starting-balance fields.

The result has `kind: 'dijkstra-submission'`, `submissionFormat`, current semantic `body`/`witnessSet`/`auxiliaryData`, and the same raw component slices and child IDs as the block model. It has no `blockIndex` or `txIsValid`: a supplied compatibility `true` is not evidence of producer, script or ledger validation. `txCbor` contains the original **submission** tuple. No temporary block tuple is manufactured. `decodeDijkstraSubmissionFrame` provides the raw buffer framing path without semantic ledger decoding; `DijkstraSubmission` and `DijkstraSubmissionFrame` are exported types.

Parent/child guards, direct deposits, exact/ranged reward-account assertions, parent starting assertions and optional pool BLS fields use the same models as block decoding. These are the same editable models used by ordinary `decodeTransactionCbor`, body codecs and encoders. Use explicit Dijkstra framing for block envelopes, submission-format checks and original parent/child IDs; tuple length alone does not identify an era. Submission results can be edited with the explicit Dijkstra encoder described above; ledger conformance, balanced transaction construction and signing remain separate work.

The unchanged upstream golden is tested directly in both models, with derived compatibility tuples, independent body hashes, child field cases and malformed-input controls.

## Dijkstra protocol parameter updates

`decodeProtocolParamUpdate` from either `@eternl/cbor/decode` or `@eternl/cbor/decode-buffer` now includes keys **38–56**, also when reached through parent/child governance proposals in the explicit Dijkstra block and submission APIs. Pass an already parsed CBOR map, as with existing parameter fields:

```ts
import { decodeCbor } from '@eternl/cbor/lib'
import { decodeProtocolParamUpdate } from '@eternl/cbor/decode-buffer'
import { encodeProtocolParamUpdate, type EncodedProtocolParamUpdate } from '@eternl/cbor/encode'

const update = decodeProtocolParamUpdate(decodeCbor(parameterMapBytes, { trackPositions: true }) as EncodedProtocolParamUpdate)
// Numeric fields are CborNumber; rational values are exact [numerator, denominator] pairs.
const bootstrapRound = update.perasBootstrapRound // absent, null, or CborNumber
const encodedMap = encodeProtocolParamUpdate(update)
```

The fields cover pool leverage/margin, Leios periods/committee/limits, Peras configuration and reference-input charges. Period lengths 40–42 remain **milliseconds**, candidate age 49 remains **slots**, size limits remain bytes, and reference-input charges are lovelace per multi-asset byte or datum byte in w49. `maxEndorserBlockExUnits` is `[memory, steps]` (upstream JSON calls this `maxEndorserBlockExecutionUnits`).

In w49, key 55 is `refInputsCostPerMultiAssetByte` (lovelace per multi-asset byte); the older per-policy API name has been removed. The CBOR tag and coin encoding are unchanged.

Keys 38 (`maxPledgeLeverage`) and 53 (`perasBootstrapRound`) distinguish omission from an explicit `null`; zero is also retained where allowed. These fields follow the existing semantic codec pattern and assume spec-compliant node data: integer casts, existing coin/interval helpers and pass-through execution-unit arrays, with no additional field validation or duplicate-key tracking. The original update-map bytes remain attached when positions are tracked. Both models use identical exact numeric representations, without floating-point ratio conversion.

Matching parameter-map encoding includes every new field, including explicit nulls and zero values, using the existing encoder primitives. It does not promise byte-identical re-encoding of every noncanonical form; use the attached original bytes for identities. Existing generic decoders remain era-agnostic; acceptance of a parameter field does not establish its validity in an older era.

## License

[Apache-2.0](LICENSE). See [NOTICE](NOTICE) for upstream attributions and the ISC terms covering portions of the validation code. Earlier npm versions retain their original terms.

## Explicit Conway ledger field representation

Ordinary codecs preserve authored encoding, including `CborNumber` widths. For
standalone serialization compatible with the pinned Conway ledger's `EncCBOR`
choices, opt in to `encodeConwayLedgerField` from `@eternl/cbor/encode/conway`:

```ts
import { encodeConwayLedgerField } from '@eternl/cbor/encode/conway'
import { encodeMint } from '@eternl/cbor/encode'

const bytes = encodeConwayLedgerField(encodeMint(mint), 'mint')
```

This validates the encoded field and writes semantic map ordering, set tags,
compact output forms and rebuilt embedded wrappers. It keeps numeric values and
width preferences during sorting, reads current payloads and does not mutate the
input tree. Byron address reconstruction recalculates its CRC. Specific output
input rules can serialize to the ledger's general compact array form.

Complete bodies, witnesses, native scripts, Plutus data, redeemers, headers and
auxiliary data preserve their supplied representation, as those ledger types
memoize their encoding. Applying standalone normalization to a field *before*
putting it in a transaction body can change that body's bytes and hash. Existing
transaction encoders never select this policy automatically. The policy does not
apply to the active Dijkstra profile.

Ordering and representation follow the pinned ledger revision
[`6176e413`](https://github.com/IntersectMBO/cardano-ledger/tree/6176e413b2be9880c23cedbdaa899f9752693b22),
including [credential order](https://github.com/IntersectMBO/cardano-ledger/blob/6176e413b2be9880c23cedbdaa899f9752693b22/libs/cardano-ledger-core/src/Cardano/Ledger/Credential.hs),
[account order](https://github.com/IntersectMBO/cardano-ledger/blob/6176e413b2be9880c23cedbdaa899f9752693b22/libs/cardano-ledger-core/src/Cardano/Ledger/Address.hs),
[voter order](https://github.com/IntersectMBO/cardano-ledger/blob/6176e413b2be9880c23cedbdaa899f9752693b22/eras/conway/impl/src/Cardano/Ledger/Conway/Governance/Procedures.hs)
and [compact outputs](https://github.com/IntersectMBO/cardano-ledger/blob/6176e413b2be9880c23cedbdaa899f9752693b22/eras/babbage/impl/src/Cardano/Ledger/Babbage/TxOut.hs).

## Preserving Praos block serializers

`@eternl/cbor/encode/blocks` exposes `encodeVRFCert`,
`encodeOperationalCert`, `encodePraosHeaderBody`, `encodePraosHeader` and
`encodeShelleyBlock`. They reconstruct encoded trees from current string/Buffer
models, retaining decoded numeric widths, byte headers, tuple layouts and
auxiliary-map key order. Block serialization returns the inner legacy four/five
field block, excluding any multi-era envelope. It is separate from Dijkstra's
explicit block/header framing profiles. Fast ingestion readers remain unchanged.

## Pinned Dijkstra reference validation

`@eternl/cbor/validate/dijkstra-reference` is an explicit structural boundary for
protocol 12 at ledger revision `6176e413b2be9880c23cedbdaa899f9752693b22`, the
revision used by the pinned node-diversity corpus. It covers its 99 field rules:

```ts
import {
  decodeDijkstraReferenceFieldCbor,
  assertDijkstraReferenceField,
  validateDijkstraReferenceFieldCbor,
} from '@eternl/cbor/validate/dijkstra-reference'
import { encodeCborBuffer } from '@eternl/cbor/lib'

const body = decodeDijkstraReferenceFieldCbor(bytes, 'transaction_body')
assertDijkstraReferenceField(body, 'transaction_body') // Does not replace values.
const preservingBytes = encodeCborBuffer(body)        // Re-encodes current values.
const errors = validateDijkstraReferenceFieldCbor(bytes, 'transaction_body')
```

This returns a validated CBOR tree, with `CborNumber` objects, widths, container
heads, and byte/text chunks intact. It does not impose standalone ledger map
ordering, evaluate scripts, verify signatures, or establish ledger-state validity.
The ordinary typed codecs remain available for fields with compatible models.

This reference uses credential-keyed balance assertions, a four-field block body
with a separate invalid-index set, and protocol-update keys through 39. The active
Dijkstra APIs and `spec/dijkstra.cddl` continue to target the current node profile
with reward-account assertions, trailing block-transaction validity flags, and
newer parameters. Select the appropriate boundary explicitly; successful
reference validation does not make these wire revisions interchangeable.

The shared validator factories configure structural checks only. Trusted-node
readers do not call them. Protocol 12 permits chunked fixed-size bytes and
indefinite tuples; its witness checks distinguish semantic key witnesses from
native-script/data hashes that commit to authored CBOR. The standalone
`auxiliary_scripts` rule uses `Timelock DijkstraEra`, while auxiliary-data native
scripts support the new guard constructor, following the corpus's actual Haskell
types. Redeemer maps preserve repeated keys and authored order.

Reference sources: [corpus rule types](https://github.com/r2rationality/cardano-cbor-dataset/blob/ed6c49a4e273bb540a26c46d61c011974d0192f6/app/Generation/EraSpec.hs),
[pinned CDDL](https://github.com/IntersectMBO/cardano-ledger/blob/6176e413b2be9880c23cedbdaa899f9752693b22/eras/dijkstra/impl/cddl/data/dijkstra.cddl),
[key-witness ordering](https://github.com/IntersectMBO/cardano-ledger/blob/6176e413b2be9880c23cedbdaa899f9752693b22/libs/cardano-ledger-core/src/Cardano/Ledger/Keys/WitVKey.hs),
[bootstrap-witness identity](https://github.com/IntersectMBO/cardano-ledger/blob/6176e413b2be9880c23cedbdaa899f9752693b22/libs/cardano-ledger-core/src/Cardano/Ledger/Keys/Bootstrap.hs).

For standalone reference-ledger serialization, opt in to
`encodeDijkstraReferenceLedgerField` from `@eternl/cbor/encode/dijkstra-reference`.
It accepts the validated tree (or a reconstructed compatible typed field) and its
rule name. It sorts map/set keys by their semantic ledger order, including
credential-keyed balance maps and chunked hash keys, and uses the reference
ledger's compact output and pool-certificate forms. An explicitly null BLS key is
omitted from a standalone pool certificate; present BLS keys are retained.

This policy shares Conway's ordering implementation, with explicit Dijkstra
certificate handling. It retains the original numeric objects and chunked keys
when sorting and never mutates its input. Memoized transaction bodies, witnesses,
native scripts, Plutus data, redeemers, headers, and auxiliary data retain their
current encoding; their nested fields are not reordered. Use the ordinary encoder
when authored standalone map order or an explicitly null BLS field must survive.
