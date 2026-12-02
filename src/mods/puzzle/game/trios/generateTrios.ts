import type { Grade } from "@/game/families/familyMeta"
import { mulberry32 } from "@/game/random"
import { cardOf, findTrios, overlappingTrios, trioRung, type Trio, type TriosPuzzleData } from "./trios"

export type TriosPuzzle = TriosPuzzleData & {
  /** Every trio the deal holds, a fact of the deal: the board is solved when each has a row. */
  trios: Trio[]
}

type Range = readonly [min: number, max: number]

/** A tier's recipe: which trios a deal must hold, read off the deal (PUZZLE_FAMILIES.md, Trios). */
export type TriosOptions = {
  cards: 9 | 12
  features: 3 | 4
  trios: Range
  /** Trios that share nothing but what the board holds fixed. */
  allDifferent: Range
  /** Trios that reuse a card another trio holds. */
  overlapping: Range
  /** The hardest rung: an all-different trio that also reuses a card. At least this many. */
  allDifferentOverlapping: number
}

const MAX_ATTEMPTS = 2000

const within = (value: number, [min, max]: Range) => value >= min && value <= max

const deal = (count: number, features: 3 | 4, random: () => number): number[] => {
  const pick = () => Math.floor(random() * 3)
  const colour = pick()
  const cards: number[] = []
  while (cards.length < count) {
    const card = cardOf(pick(), pick(), pick(), features === 4 ? pick() : colour)
    if (!cards.includes(card)) cards.push(card)
  }
  return cards
}

/** The rung the deal reaches, for the seed list's difficulty signal. */
const deepestRung = (puzzle: TriosPuzzle): string => {
  const rungs = puzzle.trios.map(trio => trioRung(puzzle, trio))
  if (overlappingTrios(puzzle.trios).length) return "overlap"
  if (rungs.includes("allDifferent")) return "allDifferent"
  return rungs.includes("mixed") ? "mixed" : "same"
}

/** Whether a board's trios match the tier's recipe. The generator keeps a deal exactly when this does. */
export const gradeTrios = (puzzle: TriosPuzzle, options: TriosOptions): Grade | null => {
  const { trios } = puzzle
  if (puzzle.cards.length !== options.cards || puzzle.features !== options.features) return null
  const overlapping = overlappingTrios(trios)
  const allDifferent = (list: readonly Trio[]) => list.filter(trio => trioRung(puzzle, trio) === "allDifferent")
  if (!within(trios.length, options.trios)) return null
  if (!within(allDifferent(trios).length, options.allDifferent)) return null
  if (!within(overlapping.length, options.overlapping)) return null
  if (allDifferent(overlapping).length < options.allDifferentOverlapping) return null
  return { steps: trios.length, deepest: deepestRung(puzzle) }
}

// Deal, test every triple, keep the deal when its trios match the recipe. Nothing deeper to verify: the
// trios a deal holds are a fact of the deal.
export const generateTrios = (seed: number, options: TriosOptions, attempts: number = MAX_ATTEMPTS): TriosPuzzle => {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const random = mulberry32(seed * 7919 + attempt)
    const cards = deal(options.cards, options.features, random)
    const board: TriosPuzzle = { cards, features: options.features, trios: findTrios(cards) }
    if (gradeTrios(board, options)) return board
  }
  throw new Error(`generateTrios: no deal matching the tier's recipe (seed=${seed})`)
}
