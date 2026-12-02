// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react"
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { controlsInARow, press } from "@/app/input/controlsInARow.testing"
import type { TriosPuzzle as TriosDeal } from "@/mods/puzzle/game/trios/generateTrios"
import { cardOf, findTrios } from "@/mods/puzzle/game/trios/trios"
import { TriosPuzzle } from "./TriosPuzzle"

vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }))

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {}
})
beforeEach(() => {
  controlsInARow()
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

// A made-up table of three columns: cards 0, 1, 2 (the top row) are a trio, card 3 completes no pair of them.
const cards = [cardOf(0, 0, 0, 0), cardOf(1, 0, 0, 0), cardOf(2, 0, 0, 0), cardOf(1, 1, 1, 0), cardOf(2, 2, 2, 0)]
const puzzle: TriosDeal = { cards, features: 3, trios: findTrios(cards) }

const open = () => {
  const { container } = render(<TriosPuzzle puzzle={puzzle} onSolved={() => {}} onCancel={() => {}} />)
  const card = (index: number) => container.querySelector<HTMLButtonElement>(`[data-card="${index}"]`)!
  return {
    tap: (index: number) => act(() => card(index).click()),
    lit: () => cards.map((_, index) => index).filter(index => card(index).getAttribute("aria-pressed") === "true"),
    rows: () => [...container.querySelectorAll<HTMLElement>("[data-row]")].map(row => row.dataset.state),
    amuletsInRows: () => container.querySelectorAll("[data-row] svg").length,
    refused: () => [...container.querySelectorAll<HTMLElement>("[data-refused]")].map(el => Number(el.dataset.card)),
  }
}

describe("lighting amulets toward a trio", () => {
  it("lights tapped amulets on the table and lays nothing in a row before the third", () => {
    const board = open()
    board.tap(0)
    board.tap(1)
    expect(board.lit()).toEqual([0, 1])
    expect(board.rows().every(state => state === "empty")).toBe(true)
    expect(board.amuletsInRows()).toBe(0)
  })

  it("lays three lit amulets in a row once they are a trio, and puts them out", () => {
    const board = open()
    board.tap(2)
    board.tap(0)
    board.tap(1)
    expect(board.rows()[0]).toBe("found")
    expect(board.amuletsInRows()).toBe(3)
    expect(board.lit()).toEqual([])
  })

  it("shakes three lit amulets that are not a trio on the table and lays nothing in a row", () => {
    const board = open()
    board.tap(0)
    board.tap(1)
    board.tap(3)
    expect(board.refused()).toEqual([0, 1, 3])
    expect(board.lit()).toEqual([])
    expect(board.rows().every(state => state === "empty")).toBe(true)
    expect(board.amuletsInRows()).toBe(0)
  })

  it("lights amulets by keys as taps do: confirm lights, the third confirm lays the trio", () => {
    const board = open()
    press("Enter")
    press("ArrowRight")
    press("Enter")
    expect(board.lit()).toEqual([0, 1])
    expect(board.amuletsInRows()).toBe(0)
    press("ArrowRight")
    press("Enter")
    expect(board.rows()[0]).toBe("found")
    expect(board.lit()).toEqual([])
  })
})
