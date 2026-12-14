import { execFileSync }       from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir }             from 'node:os'
import { resolve }            from 'node:path'

// Offline generation with the pinned Musashi CLI.
const cli                     = process.env.CARDANO_CLI ?? 'cardano-cli'
const run                     = (...args) => execFileSync(cli, args, { encoding: 'utf8' }).trim()
const version                 = run('--version')
const parameters              = JSON.parse(
  readFileSync(new URL('./protocol-parameters-cli.json', import.meta.url), 'utf8'),
)
const address                 =
  'addr_test1qpfepft9zs3y8ejcv84tq6tkp00wdm46fr6h3am02leunk8dc55q34v2ggxw9hea4rr3rry933a2zdh60v43h237s8ks7t2dja'

if (!version.includes('83c0b076019b62e839556be017dd25fec71698b3')) {

  throw new Error('Use the pinned prototype-2026w40a CLI')
}

const directory               = mkdtempSync(resolve(tmpdir(), 'dijkstra-integrity-'))

try {

  const parameterPath         = resolve(directory, 'parameters.json')
  writeFileSync(parameterPath, JSON.stringify(parameters))
  const languages             = ['PlutusV1', 'PlutusV2', 'PlutusV3', 'PlutusV4']
  const scripts               = Object.fromEntries(
    languages.map((language) => {

      const path              = resolve(directory, `${language}.json`)
      // UPLC 1.0.0, lambda returning unit. Used only to derive language views, not evaluate.
      writeFileSync(
        path,
        JSON.stringify({

          type:               language.replace('Plutus', 'PlutusScript'),
          description:        '',
          cborHex:            '450100002499',
        }),
      )
      return [language, { path, policy: run('hash', 'script', '--script-file', path) }]
    }),
  )
  const cases                 = [
    { name: 'conway-v1', era: 'conway', languages: ['PlutusV1'] },
    { name: 'conway-v2', era: 'conway', languages: ['PlutusV2'] },
    { name: 'conway-v3', era: 'conway', languages: ['PlutusV3'] },
    { name: 'dijkstra-v4', era: 'dijkstra', languages: ['PlutusV4'] },
    {

      name:                   'dijkstra-v4-int64-cost',
      era:                    'dijkstra',
      languages:              ['PlutusV4'],
      firstCost:              '9007199254740993',
    },
    { name: 'dijkstra-v4-datum', era: 'dijkstra', languages: ['PlutusV4'], datum: true },
    { name: 'dijkstra-datum-only', era: 'dijkstra', languages: [], datum: true },
    { name: 'dijkstra-v4-budget', era: 'dijkstra', languages: ['PlutusV4'], budget: '(500001,1901)' },
    { name: 'dijkstra-v4-redeemer', era: 'dijkstra', languages: ['PlutusV4'], redeemer: '43' },
    { name: 'dijkstra-all-languages', era: 'dijkstra', languages },
  ].map((test) => {

    const selectedParameters  = structuredClone(parameters)

    if (test.firstCost) {

      selectedParameters.costModels.PlutusV4[0] = test.firstCost
    }
    writeFileSync(
      parameterPath,
      JSON.stringify(selectedParameters).replace('"9007199254740993"', '9007199254740993'),
    )
    const output              = resolve(directory, `${test.name}.json`)
    const mint                = test.languages.map((language) => `1 ${scripts[language].policy}.5634`).join('+')
    const args                = [
      test.era,
      'transaction',
      'build-raw',
      '--tx-in',
      `${'11'.repeat(32)}#0`,
      '--tx-out',
      `${address}+2000000${mint ? '+' + mint : ''}`,
      ...(test.datum ? ['--tx-out-datum-embed-value', '42'] : []),
      ...(mint ? ['--mint', mint] : []),
      ...test.languages.flatMap((language) => [
        '--mint-script-file',
        scripts[language].path,
        '--mint-redeemer-value',
        test.redeemer ?? '42',
        '--mint-execution-units',
        test.budget ?? '(500000,1900)',
      ]),
      '--fee',
      '200000',
      '--protocol-params-file',
      parameterPath,
      '--out-file',
      output,
    ]
    run(...args)
    return { ...test, cborHex: JSON.parse(readFileSync(output, 'utf8')).cborHex }
  })

  writeFileSync(
    new URL('./script-integrity.json', import.meta.url),
    JSON.stringify(
      {

        cli:                  version,
        ledgerRevision:       'd93c654699c8f10c883a625168f65dd387abc695',
        costModels:           parameters.costModels,
        cases,
      },
      null,
      2,
    ) + '\n',
  )
  console.log(`Generated ${cases.length} independent CLI script-integrity vectors`)
} finally {

  rmSync(directory, { recursive: true, force: true })
}
