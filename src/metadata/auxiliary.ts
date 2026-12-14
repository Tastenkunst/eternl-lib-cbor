import {
  type AuxiliaryData,
  type TransactionMetadataMap,
  createShelleyAuxiliaryData,
}                             from '../decode'
import { createCborMap }      from '../lib'
import {
  checkTxMetadataFromStringArray,
  createSimpleMetadataJson,
}                             from './message'
import {
  getEntryMetadatum,
  parseMetadataLabel,
}                             from './metadatum'
import {
  type MetadataEntry,
  MetadataJsonSchema,
}                             from './types'

const CIP149_METADATA_LABEL   = 3692

export const getMetadataFromJSON = (
  entries:                    MetadataEntry[],
  schema:                     MetadataJsonSchema = MetadataJsonSchema.NoConversions
): AuxiliaryData | null => {

  if (entries.length === 0)   { return null }

  const metadata             = createCborMap()

  for (const entry of entries) {

    metadata.push([
      parseMetadataLabel(entry.label),
      getEntryMetadatum(entry, schema)
    ])
  }

  return createShelleyAuxiliaryData(metadata as TransactionMetadataMap)
}

export const getTxMetadataFromAuxData = (
  auxData:                    AuxiliaryData
): AuxiliaryData => auxData

export const getTxMetadataFromStringArray = (
  messageArray:               string[],
  label:                      number = 674,
  encryption?:                string
): AuxiliaryData | null => {

  checkTxMetadataFromStringArray(messageArray)

  const messageArrayFiltered = messageArray.filter(s => s.trim().length > 0)

  if (messageArrayFiltered.length === 0) { return null }

  const auxData              = getMetadataFromJSON([{
    label,
    metadatum:                JSON.parse(createSimpleMetadataJson(messageArrayFiltered, encryption))
  }])

  return auxData
}

export const getTxMetadataFromJson = (
  jsonString:                 string,
  label:                      number
): AuxiliaryData | null => {

  return getMetadataFromJSON([{
    label,
    metadatum:                JSON.parse(jsonString)
  }])
}

export const getMilkomedaMetadata = (
  label:                      [number, number] | number[],
  data:                       [unknown, unknown] | unknown[]
): AuxiliaryData | null => {

  const auxData              = getMetadataFromJSON([
    {
      label:                  label[0]!,
      metadatum:              data[0]
    },
    {
      label:                  label[1]!,
      metadatum:              data[1]
    }
  ])

  return auxData
}

export const getCIP149Metadata = (
  donationBasisPoints:        number
): AuxiliaryData | null => {

  if (donationBasisPoints <= 0) { return null }

  const auxData               = getMetadataFromJSON([{
    label:                    CIP149_METADATA_LABEL,
    metadatum:                { donationBasisPoints }
  }])

  return auxData
}
