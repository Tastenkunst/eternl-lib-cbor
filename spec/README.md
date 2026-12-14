# Cardano CDDL sources

These schemas are versioned references for the codec. They span several
revisions of [Cardano Ledger](https://github.com/IntersectMBO/cardano-ledger).
See [LEDGER-LICENSE](LEDGER-LICENSE) and [LEDGER-NOTICE](LEDGER-NOTICE).

| Era | Source | Local differences |
|---|---|---|
| Byron | [`8e18f1607ffd`](https://github.com/IntersectMBO/cardano-ledger/blob/8e18f1607ffd9ff17ccb146065de6623bb3cdf39/eras/byron/ledger/impl/cddl-spec/byron.cddl) | Retains the older address attribute encoding alongside a commented alternative. See also [the earlier update template](https://github.com/IntersectMBO/cardano-ledger/blob/b009b43ce4b8c726bf90d5f307d3ff518faced78/eras/byron/ledger/impl/cddl-spec/byron.cddl). |
| Shelley | [`06cc27f039b2`](https://github.com/IntersectMBO/cardano-ledger/blob/06cc27f039b2f378c820e109935ea071912491c2/eras/shelley/impl/cddl-files/shelley.cddl) | Whitespace and change notice |
| Allegra | [`06cc27f039b2`](https://github.com/IntersectMBO/cardano-ledger/blob/06cc27f039b2f378c820e109935ea071912491c2/eras/allegra/impl/cddl-files/allegra.cddl) | Unchanged |
| Mary | [`436f484d537f`](https://github.com/IntersectMBO/cardano-ledger/blob/436f484d537f220fb8e31c0c40884f824bd96985/eras/mary/impl/cddl-files/mary.cddl) | Unchanged |
| Alonzo | [`436f484d537f`](https://github.com/IntersectMBO/cardano-ledger/blob/436f484d537f220fb8e31c0c40884f824bd96985/eras/alonzo/impl/cddl-files/alonzo.cddl) | Unchanged |
| Babbage | [`b58c106d16cf`](https://github.com/IntersectMBO/cardano-ledger/blob/b58c106d16cf81ce399b1320438498df7647b2ee/eras/babbage/impl/cddl-files/babbage.cddl) | Unchanged |
| Conway | [`b38a75808293`](https://github.com/IntersectMBO/cardano-ledger/blob/b38a75808293b778a45983f0c392cb37f1a610b4/eras/conway/impl/cddl-files/conway.cddl) | Whitespace and change notice |
| Dijkstra | [`94755ead5446`](https://github.com/IntersectMBO/cardano-ledger/blob/94755ead5446ca1dd8fbef87191a884f93910d44/eras/dijkstra/impl/cddl/data/dijkstra.cddl) | Unchanged |

The Dijkstra tests also compare the ledger's [golden transaction](https://github.com/IntersectMBO/cardano-ledger/blob/8a054a384ec5f7aeb2aa092732525af61d9cdc68/eras/dijkstra/impl/golden/tx.cbor)
and [schema](https://github.com/IntersectMBO/cardano-ledger/blob/8a054a384ec5f7aeb2aa092732525af61d9cdc68/eras/dijkstra/impl/cddl/data/dijkstra.cddl)
at the earlier fixture revision. Neither fixture is needed at runtime.
