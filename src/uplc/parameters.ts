import { type PlutusData }    from '../decode'
import {
  UPLC_ERROR,
  UplcError,
}                             from '../error/uplc'
import {
  type UplcProgram,
  type UplcTerm,
}                             from './types'

/** Apply data arguments in source order without evaluating or mutating the template. */
export const applyUplcDataParameters = (
  program:                    UplcProgram,
  parameters:                 readonly PlutusData[]
): UplcProgram => {

  let body                    = program.body

  for (const value of parameters) {

    body                      = { kind: 'application', func: body, arg: { kind: 'constant', constant: { type: 'data', value } } }
  }

  return { version: program.version, body }
}

/** Peel exactly count outer data applications, returning parameters in source order. */
export const extractUplcDataParameters = (
  program:                    UplcProgram,
  count:                      number
): { program: UplcProgram, parameters: PlutusData[] } => {

  if (!Number.isSafeInteger(count) || count < 0) { throw new UplcError(UPLC_ERROR.PARAMETERS, 'parameter count') }

  const parameters: PlutusData[] = []
  let body: UplcTerm          = program.body

  for (let index = 0; index < count; index++) {

    if (body.kind !== 'application' || body.arg.kind !== 'constant' || body.arg.constant.type !== 'data') {

      throw new UplcError(UPLC_ERROR.PARAMETERS, 'expected an applied data constant')
    }

    parameters.push(body.arg.constant.value as PlutusData)
    body                      = body.func
  }

  return { program: { version: program.version, body }, parameters: parameters.reverse() }
}
