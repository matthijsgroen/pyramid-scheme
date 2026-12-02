import { describe, expect, it } from "vitest"
import { cardOf, findTrios, isTrio, overlappingTrios, thirdCard, trioRung, type Trio } from "./trios"

describe("the trio rule", () => {
  it("accepts three cards where every feature is all the same or all different", () => {
    expect(isTrio(cardOf(0, 0, 0, 0), cardOf(1, 0, 1, 0), cardOf(2, 0, 2, 0))).toBe(true)
    expect(isTrio(cardOf(0, 0, 0, 0), cardOf(1, 1, 1, 1), cardOf(2, 2, 2, 2))).toBe(true)
  })

  it("refuses three cards where one feature is shared by two and not the third", () => {
    expect(isTrio(cardOf(0, 0, 0, 0), cardOf(0, 1, 1, 0), cardOf(1, 2, 2, 0))).toBe(false)
  })

  it("names exactly one third card for any two, and that card completes them", () => {
    const a = cardOf(0, 2, 1, 0)
    const b = cardOf(1, 2, 0, 2)
    const third = thirdCard(a, b)
    expect(isTrio(a, b, third)).toBe(true)
    for (let other = 0; other < 81; other++) if (other !== third) expect(isTrio(a, b, other)).toBe(false)
  })
})

describe("reading a table", () => {
  // Two trios sharing card 0, plus a card in neither.
  const cards = [
    cardOf(0, 0, 0, 0),
    cardOf(1, 0, 0, 0),
    cardOf(2, 0, 0, 0),
    cardOf(1, 1, 1, 1),
    cardOf(2, 2, 2, 2),
    cardOf(0, 1, 2, 0),
  ]

  it("finds every trio once, indices ascending", () => {
    expect(findTrios(cards)).toEqual([
      [0, 1, 2],
      [0, 3, 4],
    ])
  })

  it("calls a trio that shares only what the board holds fixed all-different", () => {
    const fixedColour = [cardOf(0, 0, 0, 1), cardOf(1, 1, 1, 1), cardOf(2, 2, 2, 1)]
    expect(trioRung({ cards: fixedColour, features: 3 }, [0, 1, 2])).toBe("allDifferent")
    expect(trioRung({ cards: fixedColour, features: 4 }, [0, 1, 2])).not.toBe("allDifferent")
  })

  it("calls a trio sharing most features same, and one sharing half mixed", () => {
    expect(trioRung({ cards, features: 4 }, [0, 1, 2])).toBe("same")
    const half = [cardOf(0, 0, 0, 0), cardOf(1, 1, 0, 0), cardOf(2, 2, 0, 0)]
    expect(trioRung({ cards: half, features: 4 }, [0, 1, 2])).toBe("mixed")
  })

  it("counts as overlapping only the trios that reuse a card another trio holds", () => {
    const trios: Trio[] = [
      [0, 1, 2],
      [0, 3, 4],
      [5, 6, 7],
    ]
    expect(overlappingTrios(trios)).toEqual([trios[0], trios[1]])
  })
})
