import { useState } from "react"
import type { Direction } from "@/game/siteTypes"
import type { InputHandler } from "@/app/input/actions"
import { neighbourOf, type Side } from "@/mods/puzzle/game/canal/canal"

type Options = {
  size: number
  /** Where the cursor starts. Read once. */
  start: number
  /** Whether the player marked a cell dry: confirm there takes the mark off rather than picking anything up. */
  isDry: (cell: number) => boolean
  /** Whether the channel picked up at `from` can be dug, carried along a given stretch, or filled back into `to`. */
  goes: (from: number, to: number) => boolean
  /** The channel dragged from one cell into its neighbour. */
  onStep: (from: number, to: number) => void
  /** A tap on a square: marks it dry, or takes the mark off. */
  onTap: (cell: number) => void
}

/**
 * Keys and pad on the canal. A direction moves the cursor one square. Confirm picks the square up, and then a
 * direction digs the way a finger drags: on into fresh ground, along a given stretch, or back over the last stretch
 * to fill it in — and the cursor goes only as far as the channel does. Confirm or back puts it down. Alt marks the
 * square dry, and confirm on a dry square takes the mark off.
 */
export const useCanalCursor = ({ size, start, isDry, goes, onStep, onTap }: Options) => {
  const [at, setAt] = useState(start)
  const [held, setHeld] = useState(false)

  const go = (dir: Direction) => {
    const next = neighbourOf(size, at, dir as Side)
    if (next === undefined) return
    if (!held) {
      setAt(next)
      return
    }
    if (!goes(at, next)) return
    onStep(at, next)
    setAt(next)
  }

  const handle: InputHandler = ({ action, repeat, released, target }) => {
    if (released) return false
    if (action.kind === "move") {
      // The cursor takes over from a focused button: Enter on it would press that button, not the cell.
      if (target instanceof HTMLElement && target !== document.body) target.blur()
      go(action.dir)
      return true
    }
    if (action.kind === "confirm") {
      if (repeat) return true
      if (held) setHeld(false)
      else if (isDry(at)) onTap(at)
      else setHeld(true)
      return true
    }
    if (action.kind === "alt") {
      if (!repeat) {
        setHeld(false)
        onTap(at)
      }
      return true
    }
    if (action.kind === "back" && held) {
      if (!repeat) setHeld(false)
      return true
    }
    return false
  }

  /** Where a finger touched: the cursor follows it, and lets go of anything it held. */
  const point = (cell: number) => {
    setAt(cell)
    setHeld(false)
  }

  return { at, held, handle, point }
}
