import { describe, expect, it } from "vitest"
import type { TriosPuzzle } from "./generateTrios"
import { cardOf, findTrios } from "./trios"
import { createTriosState, isTriosSolved, nextTriosHint, tapTriosCard, type TriosState } from "./triosState"

// A made-up table: trios {0,1,2} and {0,3,4} share card 0; card 5 is in neither.
const cards = [
  cardOf(0, 0, 0, 0),
  cardOf(1, 0, 0, 0),
  cardOf(2, 0, 0, 0),
  cardOf(1, 1, 1, 0),
  cardOf(2, 2, 2, 0),
  cardOf(0, 1, 2, 0),
]
const puzzle: TriosPuzzle = { cards, features: 3, trios: findTrios(cards) }

const tapAll = (state: TriosState, taps: number[]) =>
  taps.reduce<{ state: TriosState; kinds: string[] }>(
    (run, card) => {
      const { state: next, tap } = tapTriosCard(puzzle, run.state, card)
      return { state: next, kinds: [...run.kinds, tap.kind] }
    },
    { state, kinds: [] }
  )

describe("tapping cards into a row", () => {
  it("lights the first two cards of a trio without boxing anything", () => {
    const { state, kinds } = tapAll(createTriosState(), [0, 1])
    expect(kinds).toEqual(["picked", "picked"])
    expect(state).toEqual({ found: [], picked: [0, 1] })
  })

  it("boxes three cards that are a trio into the next row, in any tap order", () => {
    const { state, kinds } = tapAll(createTriosState(), [2, 0, 1])
    expect(kinds).toEqual(["picked", "picked", "found"])
    expect(state.found).toEqual([[0, 1, 2]])
    expect(state.picked).toEqual([])
  })

  it("refuses three that are not a trio and sends all three back", () => {
    const { state } = tapAll(createTriosState(), [0, 1])
    const { state: next, tap } = tapTriosCard(puzzle, state, 5)
    expect(tap).toEqual({ kind: "refused", cards: [0, 1, 5] })
    expect(next).toEqual({ found: [], picked: [] })
  })

  it("lights the row already holding a trio picked a second time, and boxes nothing new", () => {
    const { state } = tapAll(createTriosState(), [0, 3, 4, 0, 1, 2, 4, 3])
    const { state: next, tap } = tapTriosCard(puzzle, state, 0)
    expect(tap).toEqual({ kind: "again", row: 0 })
    expect(next.found).toHaveLength(2)
    expect(next.picked).toEqual([])
  })

  it("takes a picked card back when it is tapped again", () => {
    const { state, kinds } = tapAll(createTriosState(), [3, 3])
    expect(kinds).toEqual(["picked", "unpicked"])
    expect(state.picked).toEqual([])
  })

  it("lets one card sit in two rows", () => {
    const { state } = tapAll(createTriosState(), [0, 1, 2, 0, 3, 4])
    expect(state.found).toEqual([
      [0, 1, 2],
      [0, 3, 4],
    ])
  })

  it("is solved once every trio on the table has a row, and not before", () => {
    const one = tapAll(createTriosState(), [0, 1, 2]).state
    expect(isTriosSolved(puzzle, one)).toBe(false)
    expect(isTriosSolved(puzzle, tapAll(one, [0, 3, 4]).state)).toBe(true)
  })
})

describe("the hint", () => {
  it("names one card of a trio not yet boxed, never the trio", () => {
    const state = tapAll(createTriosState(), [0, 1, 2]).state
    const hint = nextTriosHint(puzzle, state)
    expect(hint?.key).toBe("card")
    expect(hint?.cards).toHaveLength(1)
    expect([0, 3, 4]).toContain(hint?.cards[0])
  })

  it("asked again for the same card, adds one partner from that card's missing trio", () => {
    const state = tapAll(createTriosState(), [0, 1, 2]).state
    const first = nextTriosHint(puzzle, state)
    const second = nextTriosHint(puzzle, state, first?.cards[0])
    expect(second?.key).toBe("partner")
    expect(second?.cards).toHaveLength(2)
    for (const card of second?.cards ?? []) expect([0, 3, 4]).toContain(card)
  })

  it("starts over with a single card once the named card's trios are all boxed", () => {
    const state = tapAll(createTriosState(), [0, 1, 2]).state
    expect(nextTriosHint(puzzle, state, 1)?.key).toBe("card")
  })

  it("has nothing to say on a solved board", () => {
    const solved = tapAll(createTriosState(), [0, 1, 2, 0, 3, 4]).state
    expect(nextTriosHint(puzzle, solved)).toBeUndefined()
  })
})
