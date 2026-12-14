import {
  METADATUM_TYPE,
  PLUTUS_DATA_TYPE,
}                             from '../encode/types'

const hasSemanticBytesField   = (
  value:                      Record<string, unknown>
): boolean => {

  return value.type === PLUTUS_DATA_TYPE.BYTES ||
         value.type === METADATUM_TYPE.BYTES
}

export const stripAttachedBytes = <T>(
  value:                      T
): T => {

  const pending               = [value] as unknown[]
  const seen                  = new WeakSet<object>()

  while (pending.length) {

    const current             = pending.pop()

    if (current === null || typeof current !== 'object') { continue }
    if (Buffer.isBuffer(current) || seen.has(current))   { continue }

    seen.add(current)

    const target              = current as Record<string, unknown>

    if (Object.prototype.hasOwnProperty.call(target, 'bytes') && !hasSemanticBytesField(target)) {

      delete target.bytes
    }

    for (const child of Object.values(target)) pending.push(child)
  }

  return value
}
