import {
  type CborMap,
  type CborNumber,
  type EncodingInfo,
  updateEncodingInfo,
}                             from '../codec'

// Numeric record maps are reconstructed from named fields. Restore their key
// CborNumbers as well as their order, while keeping edited/added field values.
export const restoreNumericMapEncoding = (
  target:                     CborMap<CborNumber>,
  source:                     EncodingInfo,
  defaultOrder?:              CborNumber[],
): void => {

  const keys                  = source.keyOrder ?? defaultOrder

  if (keys) {

    const positions           = new Map<number, number>()

    for (let index = 0; index < keys.length; index++) {

      positions.set(Number(keys[index]), index)
    }

    if (source.keyOrder) {

      for (const entry of target) {

        const index           = positions.get(Number(entry[0]))

        if (index !== undefined) { entry[0] = keys[index] }
      }
    }

    target.sort((a, b) =>
      (positions.get(Number(a[0])) ?? keys.length + Number(a[0]))
      - (positions.get(Number(b[0])) ?? keys.length + Number(b[0])),
    )
  }

  updateEncodingInfo(target, source)
}
