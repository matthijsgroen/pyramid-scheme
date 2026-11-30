import { useEffect, useRef, useState } from "react"
import { cellsOf, type RushHourPuzzle, type RushHourState } from "@/mods/puzzle/game/rushHour/rushHour"

/** A ring on the water: which cell, and a key that outlives the cell being reused. */
export type Ripple = { id: number; cell: number }

/** How long one ring lives, and so how long a cell waits before it can ring again (`index.css`: ripple). */
const LIFE_MS = 600
/** The most rings on the board at once; a new one past this pushes out the oldest. */
const MAX_RIPPLES = 8

/**
 * The rings a moving piece leaves on the water, one per cell it moves OFF.
 *
 * **Bounded twice**, because shoving one boat to and fro is exactly what a player does: a cell rings at
 * most once per ring's life, and the board holds at most `MAX_RIPPLES`. Read from the offsets rather than
 * from the drag, so a slide by keys, a hint or an undo rings the same way.
 */
export const useWake = (puzzle: RushHourPuzzle, state: RushHourState, enabled: boolean) => {
  const [ripples, setRipples] = useState<Ripple[]>([])
  const previous = useRef(state.offsets)
  const lastRung = useRef(new Map<number, number>())
  const nextId = useRef(0)

  useEffect(() => {
    const before = previous.current
    previous.current = state.offsets
    if (!enabled || before === state.offsets) return
    const now = Date.now()
    const fresh: Ripple[] = []
    puzzle.pieces.forEach((piece, index) => {
      if (before[index] === state.offsets[index]) return
      const after = new Set(cellsOf(puzzle.size, piece, state.offsets[index]))
      for (const cell of cellsOf(puzzle.size, piece, before[index])) {
        if (after.has(cell) || now - (lastRung.current.get(cell) ?? -Infinity) < LIFE_MS) continue
        lastRung.current.set(cell, now)
        fresh.push({ id: nextId.current++, cell })
      }
    })
    if (fresh.length) setRipples(current => [...current, ...fresh].slice(-MAX_RIPPLES))
  }, [puzzle, state.offsets, enabled])

  const done = (id: number) => setRipples(current => current.filter(ripple => ripple.id !== id))
  return { ripples, done }
}
