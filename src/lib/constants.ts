export const MAJOR_TYPE              = {
  UNSIGNED_INT:               0,        // 0b000xxxxx - Unsigned integer
  NEGATIVE_INT:               1,        // 0b001xxxxx - Negative integer
  BYTE_STRING:                2,        // 0b010xxxxx - Byte string
  TEXT_STRING:                3,        // 0b011xxxxx - Text string (UTF-8)
  ARRAY:                      4,        // 0b100xxxxx - Array of data items
  MAP:                        5,        // 0b101xxxxx - Map of key-value pairs
  TAG:                        6,        // 0b110xxxxx - Semantic tag
  SIMPLE_OR_FLOAT:            7,        // 0b111xxxxx - Simple values and floats
} as const

// Additional Information (5-bit in initial byte)
export const ADDITIONAL_INFO         = {
  FALSE:                      20,       // Simple value false
  TRUE:                       21,       // Simple value true
  NULL:                       22,       // Simple value null
  UNDEFINED:                  23,       // Simple value undefined
  UINT8_FOLLOWS:              24,       // Next 1 byte is value
  UINT16_FOLLOWS:             25,       // Next 2 bytes is value
  UINT32_FOLLOWS:             26,       // Next 4 bytes is value
  UINT64_FOLLOWS:             27,       // Next 8 bytes is value
  INDEFINITE:                 31,       // Indefinite length (terminated by break byte 0xff)
} as const

export const CBOR_ENCODING           = {
  DEFINITE:                   'definite',
  INDEFINITE:                 'indefinite'
} as const
