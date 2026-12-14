// Copied into the isolated consumer project by test-package.mjs.
import assert                 from 'node:assert/strict'
import { readFile }           from 'node:fs/promises'
import { createRequire, registerHooks } from 'node:module'

const load                    = process.argv[2] === 'import' ? name => import(name) : createRequire(import.meta.url)
const manifest                = JSON.parse(await readFile('node_modules/@eternl/cbor/package.json', 'utf8'))
const hooks                   = registerHooks({

  resolve(name, context, next) {

    assert.doesNotMatch(name, /^(@eternl\/tools|@noble\/|@scure\/)/)
    return next(name, context)
  },
})
const codec                   = await load('@eternl/cbor/codec')

hooks.deregister()

const hex                     = '9f18015f41014102ffff'

assert.equal(codec.encodeTransactionHash, undefined)
assert.equal(codec.encodeCbor(codec.decodeCbor(hex, { trackPositions: true })), hex)

for (const key of Object.keys(manifest.exports)) {

  await load(manifest.name + key.slice(1))
}

const lib                     = await load('@eternl/cbor/lib')

assert.equal(lib.cn, codec.cn)
assert.equal(lib.encodeTransactionHash(Buffer.from('a0', 'hex')),
  'd36a2619a672494604e11bb447cbcf5231e9f2ba25c2169177edc941bd50ad6c')
