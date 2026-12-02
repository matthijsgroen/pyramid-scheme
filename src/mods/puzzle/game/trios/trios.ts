/**
 * An amulet card is four features of three values each, packed as one base-3 number (0–80): count, shape,
 * fill, colour. Three cards are a trio when every feature is the same on all three or different on all three
 * — which, with values 0–2, is the same as every feature summing to a multiple of three.
 */
export const FEATURES = ["count", "shape", "fill", "colour"] as const

export type Feature = (typeof FEATURES)[number]

export type Card = number

export type TriosPuzzleData = {
  /** The cards on the table, in the order they are dealt. */
  cards: Card[]
  /** How many features vary on this board: 3 holds colour fixed, 4 lets it vary too. */
  features: 3 | 4
}

/** A trio as the indices of its three cards on the table, ascending. */
export type Trio = readonly [number, number, number]

export const cardOf = (count: number, shape: number, fill: number, colour: number): Card =>
  count + 3 * shape + 9 * fill + 27 * colour

export const featureOf = (card: Card, feature: Feature): number => Math.floor(card / 3 ** FEATURES.indexOf(feature)) % 3

export const isTrio = (a: Card, b: Card, c: Card): boolean =>
  a !== b &&
  FEATURES.every(feature => (featureOf(a, feature) + featureOf(b, feature) + featureOf(c, feature)) % 3 === 0)

/** The one card that completes any two: per feature, the third value when they differ, the same when not. */
export const thirdCard = (a: Card, b: Card): Card =>
  FEATURES.reduce((card, feature, index) => {
    const value = (6 - featureOf(a, feature) - featureOf(b, feature)) % 3
    return card + value * 3 ** index
  }, 0)

export const trioKey = (trio: readonly number[]): string => [...trio].sort((a, b) => a - b).join("-")

/** Every trio on the table, each once, its indices ascending. */
export const findTrios = (cards: readonly Card[]): Trio[] => {
  const trios: Trio[] = []
  for (let i = 0; i < cards.length; i++)
    for (let j = i + 1; j < cards.length; j++)
      for (let k = j + 1; k < cards.length; k++) if (isTrio(cards[i], cards[j], cards[k])) trios.push([i, j, k])
  return trios
}

/** How many features the three cards share. A trio of distinct cards shares at most all but one. */
export const sharedFeatures = (cards: readonly Card[], trio: Trio): number =>
  FEATURES.filter(feature => new Set(trio.map(index => featureOf(cards[index], feature))).size === 1).length

/**
 * The rungs of the ladder a trio sits on (PUZZLE_FAMILIES.md, Trios): seen at a glance when most features are
 * shared, mixed in between, and all-different when the only features shared are the ones the board holds fixed.
 */
export type TrioRung = "same" | "mixed" | "allDifferent"

export const trioRung = (puzzle: TriosPuzzleData, trio: Trio): TrioRung => {
  const shared = sharedFeatures(puzzle.cards, trio) - (FEATURES.length - puzzle.features)
  if (shared === 0) return "allDifferent"
  return shared * 2 > puzzle.features ? "same" : "mixed"
}

/** Trios that reuse a card another trio on the table also holds. */
export const overlappingTrios = (trios: readonly Trio[]): Trio[] =>
  trios.filter(trio => trios.some(other => other !== trio && other.some(index => trio.includes(index))))
