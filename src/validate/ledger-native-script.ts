import { type CborValue }     from '../lib'
import {
  array,
  bytes                       as readBytes,
  integer,
  maxInt64,
  uint,
}                             from './dijkstra-value'

export const createNativeScriptValidator = (
  bytes: typeof readBytes,
  credential?: (value: CborValue, position: string) => void,
) => (root: CborValue, position: string): void => {

  const pending               = [root]

  while (pending.length) {

    const script              = array(pending.pop(), position)
    const kind                = Number(uint(script[0], position, credential ? 6n : 5n))

    array(script, position, kind === 3 ? 3 : 2)

    if (kind === 0) {

      bytes(script[1], position, 28)
    }

    else if (kind === 4 || kind === 5) {

      uint(script[1], position)
    }

    else if (kind === 6) { credential!(script[1], position) }

    else {

      if (kind === 3) { integer(script[1], position, -0x8000000000000000n, maxInt64) }

      for (const child of array(script[kind === 3 ? 2 : 1], position)) {

        pending.push(child)
      }
    }
  }
}

