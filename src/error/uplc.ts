export const UPLC_ERROR        = {
  INVALID:                    'uplcInvalidEncoding',
  UNSUPPORTED:                'uplcUnsupportedEncoding',
  LIMIT:                      'uplcLimitExceeded',
  PARAMETERS:                 'uplcInvalidParameters',
} as const

export class UplcError extends Error {

  constructor(
    readonly code:            typeof UPLC_ERROR[keyof typeof UPLC_ERROR],
    detail:                   string
  ) {

    super(`${code}: ${detail}`)
    this.name                 = 'UplcError'
  }
}
