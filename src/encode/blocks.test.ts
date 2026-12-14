import {
  describe,
  expect,
  it,
}                             from 'vitest'

import {
  decodeBlockCbor,
  decodeHeaderBodyCbor,
  decodeHeaderCbor,
  decodeOperationalCertCbor,
}                             from '../decode-buffer/blocks'
import {
  cn,
  decodeCbor,
  encodeCborBuffer,
}                             from '../lib'
import {
  encodeOperationalCert,
  encodePraosHeader,
  encodePraosHeaderBody,
  encodeShelleyBlock,
}                             from './blocks'
import { ERA }                from './types'

const hash                    = `590020${'11'.repeat(32)}`
const signature               = `590040${'22'.repeat(64)}`
const vrf                     = `98025800590050${'33'.repeat(80)}`
const certFields              = `${hash}1900011a00000002${signature}`
const cert                    = `9f${certFields}ff`
const version                 = '9802180b1800'
const kes                     = `5a000001c0${'44'.repeat(448)}`
const modernFields            = `1801190002f6${hash}${hash}${vrf}1800${hash}`
const modern                  = `9f${modernFields}${cert}${version}ff`
const header                  = `9802${modern}${kes}`
const body                    = 'bf18021800180080180180ff'
const blockParts              = `${header}9802${body}${body}9fa0a0ffbf190001a01800a0ff`

for (const trackPositions of [true, false]) {

  describe(`preserving Praos block codecs (${trackPositions})`, () => {

    for (const [label, raw] of [
      ['modern grouped', modern],
      ['modern flattened', `980e${modernFields}${certFields}180b1800`],
      ['legacy grouped', `980b1801190002f6${hash}${hash}${vrf}${vrf}1800${hash}${cert}${version}`],
      ['legacy flattened', `9f1801190002f6${hash}${hash}${vrf}${vrf}1800${hash}${certFields}180b1800ff`],
    ]) {

      it(`preserves ${label} header-body layout and all number/byte/tuple heads`, () => {

        const value           = decodeHeaderBodyCbor(decodeCbor(raw!, { trackPositions }))

        expect(encodeCborBuffer(encodePraosHeaderBody(value)).toString('hex')).toBe(raw)
      })
    }

    it('preserves the full header and operational certificate', () => {

      const value             = decodeHeaderCbor(decodeCbor(header, { trackPositions }))
      const certificate       = decodeOperationalCertCbor(decodeCbor(cert, { trackPositions }))

      expect(encodeCborBuffer(encodePraosHeader(value)).toString('hex')).toBe(header)
      expect(encodeCborBuffer(encodeOperationalCert(certificate)).toString('hex')).toBe(cert)
    })

    it('writes edits to numeric fields and signature payloads', () => {

      const value             = decodeHeaderCbor(decodeCbor(header, { trackPositions }))

      value.headerBody.blockNumber = cn(24, 26)
      value.headerBody.operationalCert.sequenceNumber = cn(3, 25)
      value.bodySignature     = Buffer.alloc(448, 0x55)

      const encoded           = encodeCborBuffer(encodePraosHeader(value)).toString('hex')

      expect(encoded).toBe(header.replace('98029f1801', '98029f1a00000018').replace('190001', '190003').replace(kes, `5901c0${'55'.repeat(448)}`))
    })
  })
}

describe('inner Shelley-through-Conway block serialization', () => {

  for (const raw of [`9f${blockParts}9f1801ffff`, `9804${blockParts}`]) {

    it(`preserves block, auxiliary-map and collection framing: ${raw.slice(0, 10)}`, () => {

      const value             = decodeBlockCbor(raw)

      if (!value || value.kind !== ERA.SHELLEY) { throw new Error('Expected Shelley block') }

      expect(encodeCborBuffer(encodeShelleyBlock(value.block, { targetEra: ERA.CONWAY })).toString('hex')).toBe(raw)
    })
  }

  it('uses current auxiliary map entries and body values after edits', () => {

    const value               = decodeBlockCbor(`9f${blockParts}80ff`)

    if (!value || value.kind !== ERA.SHELLEY) { throw new Error('Expected Shelley block') }

    delete value.block.auxiliaryDataSet[1]
    value.block.auxiliaryDataSet[2] = value.block.auxiliaryDataSet[0]!
    value.block.transactionBodies[0]!.fee = cn(24, 26)

    const encoded             = encodeShelleyBlock(value.block, { targetEra: ERA.CONWAY })
    const reparsed            = decodeBlockCbor(encodeCborBuffer(encoded))

    if (!reparsed || reparsed.kind !== ERA.SHELLEY) { throw new Error('Expected Shelley block') }

    expect(Object.keys(reparsed.block.auxiliaryDataSet)).toEqual(['0', '2'])
    expect(reparsed.block.transactionBodies[0]!.fee.toNumber()).toBe(24)
    expect(reparsed.block.transactionBodies[0]!.fee.additionalInfo).toBe(26)
    expect(encodeCborBuffer(encoded[3]).toString('hex')).toBe('bf1800a002a0ff')
  })

  it('includes a newly added invalid-transaction array and requires separate Dijkstra framing', () => {

    const value               = decodeBlockCbor(`9804${blockParts}`)

    if (!value || value.kind !== ERA.SHELLEY) { throw new Error('Expected Shelley block') }

    value.block.invalidTransactions.push(cn(1))
    expect(encodeShelleyBlock(value.block)).toHaveLength(5)
    expect(() => encodeShelleyBlock(value.block, { targetEra: ERA.DIJKSTRA })).toThrow('explicit framing')
  })
})
