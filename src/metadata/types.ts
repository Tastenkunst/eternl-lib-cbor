export enum MetadataJsonSchema {
  NoConversions               = 0,
  BasicConversions            = 1,
  DetailedSchema              = 2,
}

export type MetadataLabel     = string | number | bigint

export interface MetadataJsonEntry {
  label:                      MetadataLabel
  metadatum:                  unknown
}

export interface MetadataHexEntry {
  label:                      MetadataLabel
  bytes:                      string
}

export type MetadataEntry     = MetadataJsonEntry | MetadataHexEntry
