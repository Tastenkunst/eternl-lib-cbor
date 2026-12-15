import assert                 from 'node:assert/strict'
import { execFileSync }       from 'node:child_process'
import { access, copyFile, mkdir, mkdtemp, readFile, readdir, realpath, rename, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir }             from 'node:os'
import { join }               from 'node:path'

const directory               = await mkdtemp(join(tmpdir(), 'eternl-cbor-package-'))
const modules                 = join(directory, 'node_modules')
const packed                  = join(modules, '@eternl/cbor')
const readManifest            = async root => JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))

try {

  execFileSync('pnpm', [ 'pack', '--pack-destination', directory ])

  const archive               = (await readdir(directory)).find(file => file.endsWith('.tgz'))

  assert.ok(archive, 'Missing package tarball')
  execFileSync('tar', [ '-xzf', join(directory, archive), '-C', directory ])
  await mkdir(join(modules, '@eternl'), { recursive: true })
  await mkdir(join(modules, '@types'))
  await rename(join(directory, 'package'), packed)

  const manifest              = await readManifest(packed)
  const entries               = Object.keys(manifest.exports).map(key => manifest.name + key.slice(1))

  const index                 = await readFile(join(packed, 'llms.txt'), 'utf8')

  for (const [, link] of index.matchAll(/\]\((\.\/[^)#]+)(?:#[^)]*)?\)/g)) {

    await access(join(packed, link))
  }

  assert.deepEqual(await readFile(join(packed, 'CHANGELOG.md')), await readFile('CHANGELOG.md'))
  assert.equal(manifest.name, '@eternl/cbor')
  assert.equal(manifest.publishConfig.access, 'public')
  assert.equal(manifest.license, 'Apache-2.0')
  assert.deepEqual(manifest.dependencies, (await readManifest('.')).dependencies)
  assert.deepEqual((await readdir(packed)).sort(), [ 'CHANGELOG.md', 'LICENSE', 'NOTICE', 'README.md', 'dist', 'llms.txt', 'package.json', 'spec' ])

  for (const file of [ 'LICENSE', 'NOTICE', 'llms.txt', 'spec/README.md', 'spec/LEDGER-LICENSE', 'spec/LEDGER-NOTICE' ]) {

    assert.deepEqual(await readFile(join(packed, file)), await readFile(file), file)
  }

  for (const era of [ 'byron', 'shelley', 'allegra', 'mary', 'alonzo', 'babbage', 'conway', 'dijkstra' ]) {

    const file                = 'spec/' + era + '.cddl'

    assert.deepEqual(await readFile(join(packed, file)), await readFile(file), file)
  }

  for (const [name, version] of Object.entries(manifest.dependencies)) {

    assert.match(version, /^\d+\.\d+\.\d+$/, name)
    await symlink(await realpath(join('node_modules', name)), join(modules, name), 'junction')
  }

  await symlink(await realpath('node_modules/@types/node'), join(modules, '@types/node'), 'junction')

  for (const target of Object.values(manifest.exports)) {

    for (const file of Object.values(target)) {

      assert.ok((await readFile(join(packed, file))).length, file)
    }
  }

  await copyFile(new URL('./consumer.mjs', import.meta.url), join(directory, 'consumer.mjs'))

  // Start fresh in each module format so the codec cannot reuse cached imports.
  for (const format of [ 'import', 'require' ]) {

    execFileSync(process.execPath, [ 'consumer.mjs', format ], { cwd: directory, stdio: 'inherit' })
  }

  const consumer              = [
    ...entries.map((name, index) => `import type * as Entry${index} from '${name}'`),
    "import { decodeCbor, encodeCbor } from '@eternl/cbor/codec'",
    "import { encodeTransactionHash } from '@eternl/cbor/lib'",
    "import { CN0, TRANSACTION_BODY_MAP_KEY } from '@eternl/cbor/encode/types'",
    "// @ts-expect-error Missing Big declarations must not silently turn CN0 into any.",
    "const invalidLiteral: string = CN0",
    "// @ts-expect-error The body map key must retain its CBOR literal type.",
    "const invalidKey: boolean = TRANSACTION_BODY_MAP_KEY.INPUTS",
    "const hex: string = encodeCbor(decodeCbor('01'))",
    "const hash: string = encodeTransactionHash(Buffer.from(hex, 'hex'))",
  ]

  await writeFile(join(directory, 'consumer.mts'), consumer.join('\n'))
  await copyFile(new URL('./consumer-types.mts', import.meta.url), join(directory, 'consumer-types.mts'))
  execFileSync('tsc', [ '--ignoreConfig', '--noEmit', '--strict', '--module', 'NodeNext', '--target', 'ES2022', '--types', 'node', 'consumer.mts', 'consumer-types.mts' ],
    { cwd: directory, stdio: 'inherit' })

  console.log(`Verified ${entries.length} packed entry points in ESM, CommonJS and TypeScript.`)
}

finally {

  await rm(directory, { recursive: true, force: true })
}
