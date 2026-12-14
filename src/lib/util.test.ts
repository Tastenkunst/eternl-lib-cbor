import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  createPlutusConstr,
  decodePlutusData,
}                             from '../decode'
import {
  type EncodedPlutusData,
  CBOR_TAG,
}                             from '../encode'
import {
  cn,
  decodeCbor,
  encodePlutusDataHash,
}                             from './index'

const decodeDatum            = (datumHex: string) => {

  return decodePlutusData(decodeCbor(datumHex) as EncodedPlutusData)
}

describe('util', () => {

  it('matches emurgo hash_plutus_data for constr 0', () => {

    expect(encodePlutusDataHash(decodeDatum('d87980'))).toBe('923918e403bf43c34b4ef6b48eb2ee04babed17320d8d1b9ff9ad086e86f44ec')

    const datumNoBytes       = createPlutusConstr(cn(0), [], CBOR_TAG.TAG_121)

    expect(encodePlutusDataHash(datumNoBytes)).toBe('923918e403bf43c34b4ef6b48eb2ee04babed17320d8d1b9ff9ad086e86f44ec')
  })
})
