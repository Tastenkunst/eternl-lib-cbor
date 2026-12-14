# Preprod deeply nested native witness

`deep-native-script.cbor` is transaction index 3 of preprod block 5,183,974,
captured from `preprod-node.play.dev.cardano.org:3001` on 10 November 2026.
The manifest records its block point, exact payload digest, transaction ID,
native-script hash and pubkey leaf. No transaction was created for this test.

The witness contains 5,383 nested `script_all` wrappers around one pubkey
script. Both published `@eternl/cbor` 0.51.0 and 0.52.0 overflow their JavaScript
call stack on these bytes under Bun 1.4.2. This is a historical accepted-chain
specimen; the package remains a decoder, not a ledger validator.

The regression tests exercise both semantic transaction representations,
original body/script bytes and credential facts. Separate synthetic tests
cover deeply nested maps, tags and definite/indefinite arrays, plus malformed
termination. Recursive encoding of newly constructed deep trees is outside
this decoding fix; hashing the captured script uses its original byte slice.
