export const ERROR_MESSAGE_LINE_TOO_LONG = 'ErrorBuildTx.messageLineTooLong'

export const createSimpleMetadataJson = (
  message:                    string | string[],
  encryption?:                string
): string => {

  const msg                  = Array.isArray(message) ? message : [ message ]

  return encryption
    ? JSON.stringify({ msg, enc: encryption })
    : JSON.stringify({ msg })
}

export const checkAndTrimTxMessageLineList = (
  messageLineList:            string[]
): boolean => {

  for (let i = messageLineList.length - 1; i >= 0; i--) {

    const line               = messageLineList[i]!.trim()

    if (line.length === 0)   { messageLineList.splice(i, 1) }
    else                     { messageLineList[i] = line }
  }

  for (let i = messageLineList.length - 1; i >= 0; i--) {

    if (messageLineList[i]!.length > 64) { throw ERROR_MESSAGE_LINE_TOO_LONG }
  }

  return messageLineList.length > 0
}

export const checkTxMetadataFromStringArray = (
  messageArray:               string[]
): boolean => {

  const messageArrayFiltered = messageArray.filter(s => s.trim().length > 0)

  if (messageArrayFiltered.length === 0) { return true }

  for (let i = 0; i < messageArrayFiltered.length; i++) {

    const bytes              = Buffer.byteLength(messageArrayFiltered[i]!)

    if (bytes > 64) {

      throw new Error(`Error: max 64 byte string allowed [row: ${i + 1}, bytes: ${bytes}]`)
    }
  }

  return true
}
