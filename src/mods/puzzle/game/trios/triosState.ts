import type { TriosPuzzle } from "./generateTrios"
import { isTrio, trioKey, type Trio } from "./trios"

export type TriosState = {
  /** The trios boxed so far, one per row, in the order they were found. */
  found: Trio[]
  /** The cards lit on the table, at most two between taps: a row takes them only once a third makes a trio. */
  picked: number[]
}

/** What a tap did, so the board can show it: a row filled, a row lit, a refusal. */
export type TriosTap =
  | { kind: "picked" | "unpicked" }
  | { kind: "found"; row: number }
  /** The three were a trio already boxed: the row that holds it. */
  | { kind: "again"; row: number }
  /** The three are not a trio, and go back to the table. */
  | { kind: "refused"; cards: number[] }

export const createTriosState = (): TriosState => ({ found: [], picked: [] })

const sorted = (cards: readonly number[]): Trio => [...cards].sort((a, b) => a - b) as unknown as Trio

/** One tap on a table card: picks it, takes it back, or — as the third — tries the three as a row. */
export const tapTriosCard = (
  puzzle: TriosPuzzle,
  state: TriosState,
  card: number
): { state: TriosState; tap: TriosTap } => {
  if (state.picked.includes(card))
    return { state: { ...state, picked: state.picked.filter(other => other !== card) }, tap: { kind: "unpicked" } }
  const picked = [...state.picked, card]
  if (picked.length < 3) return { state: { ...state, picked }, tap: { kind: "picked" } }

  const cleared = { ...state, picked: [] }
  const [a, b, c] = picked.map(index => puzzle.cards[index])
  if (!isTrio(a, b, c)) return { state: cleared, tap: { kind: "refused", cards: picked } }
  const trio = sorted(picked)
  const row = state.found.findIndex(other => trioKey(other) === trioKey(trio))
  if (row >= 0) return { state: cleared, tap: { kind: "again", row } }
  return { state: { found: [...state.found, trio], picked: [] }, tap: { kind: "found", row: state.found.length } }
}

export const isTriosSolved = (puzzle: TriosPuzzle, state: TriosState): boolean =>
  state.found.length === puzzle.trios.length

export const missingTrios = (puzzle: TriosPuzzle, state: TriosState): Trio[] => {
  const boxed = new Set(state.found.map(trioKey))
  return puzzle.trios.filter(trio => !boxed.has(trioKey(trio)))
}

export type TriosHint = {
  /** `card`: one card of a trio not yet boxed. `partner`: that card and one partner of it. */
  key: "card" | "partner"
  cards: number[]
}

/**
 * A card, never the trio (P6). The first ask names one card of a trio still missing; asked again while that
 * card is still in a missing trio, it adds one partner, which leaves only the third to find — the pair check
 * is the method, so the hint never does it.
 */
export const nextTriosHint = (puzzle: TriosPuzzle, state: TriosState, named?: number): TriosHint | undefined => {
  const missing = missingTrios(puzzle, state)
  if (!missing.length) return undefined
  const still = named === undefined ? undefined : missing.find(trio => trio.includes(named))
  if (still && named !== undefined)
    return { key: "partner", cards: [named, still.find(index => index !== named) as number] }
  return { key: "card", cards: [missing[0][0]] }
}
