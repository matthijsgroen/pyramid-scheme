// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, waitFor, within } from "@testing-library/react"
import { press } from "@/app/input/controlsInARow.testing"
import { colOf, edgeBetween, rowOf } from "@/mods/puzzle/game/canal/canal"
import type { CanalPuzzle as CanalPuzzleData } from "@/mods/puzzle/game/canal/generateCanal"
import { CanalPuzzle } from "./CanalPuzzle"

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) => `${key}${params ? JSON.stringify(params) : ""}`,
  }),
}))

const FRAME = 400

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.setPointerCapture = () => {}
  Element.prototype.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: FRAME, height: FRAME, right: FRAME, bottom: FRAME, x: 0, y: 0 }) as DOMRect
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

// 3×3: the river in at the top-left from the west, along the top row, down the right side to the field.
//   0 1 2
//   . . 5
//   . . 8
const PUZZLE: CanalPuzzleData = {
  size: 3,
  inlet: { cell: 0, side: "w" },
  outlet: { cell: 8, side: "e" },
  rows: [3, 1, 1],
  cols: [1, 1, 3],
  given: [],
  solution: [0, 1, 2, 5, 8],
  techniqueCap: "continue",
}

const open = (puzzle = PUZZLE) => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  const onSolved = vi.fn()
  const { container } = render(
    <CanalPuzzle puzzle={puzzle} difficulty="starter" onSolved={onSolved} onCancel={() => {}} />
  )
  const svg = container.querySelector("svg")!
  const pointAt = (cell: number) => {
    const [left, top, side] = svg.getAttribute("viewBox")!.split(" ").map(Number)
    const x = (colOf(puzzle.size, cell) + 0.5) * 10
    const y = (rowOf(puzzle.size, cell) + 0.5) * 10
    return { clientX: ((x - left) / side) * FRAME, clientY: ((y - top) / side) * FRAME }
  }
  return {
    container,
    onSolved,
    /** The stretches the player has dug, by edge id. */
    dug: () =>
      [...container.querySelectorAll('[data-kind="dug"]')].map(node => Number(node.getAttribute("data-stretch"))),
    /** The squares marked dry. */
    dry: () => [...container.querySelectorAll("[data-dry]")].map(node => Number(node.getAttribute("data-dry"))),
    drag: (cells: number[]) => {
      act(() => void fireEvent.pointerDown(svg, { pointerId: 1, ...pointAt(cells[0]) }))
      for (const cell of cells.slice(1)) act(() => void fireEvent.pointerMove(svg, { pointerId: 1, ...pointAt(cell) }))
      act(() => void fireEvent.pointerUp(svg, { pointerId: 1 }))
    },
    undo: () => within(container).getByRole<HTMLButtonElement>("button", { name: /↩/ }),
  }
}

const e = (a: number, b: number) => edgeBetween(3, a, b)!

describe("the canal screen", () => {
  it("digs the channel by dragging from the river, and reports the solve once it reaches the field", async () => {
    const board = open()
    board.drag([0, 1, 2, 5, 8])
    expect(board.dug()).toEqual([e(0, 1), e(1, 2), e(2, 5), e(5, 8)])
    await waitFor(() => expect(within(board.container).getByText(/⏱/)).toBeDefined())
  })

  it("digs every square a quick finger skips along a row", () => {
    const board = open()
    board.drag([0, 2])
    expect(board.dug()).toEqual([e(0, 1), e(1, 2)])
  })

  it("fills a stretch back in when the finger drags back over it", () => {
    const board = open()
    board.drag([0, 1, 2, 1])
    expect(board.dug()).toEqual([e(0, 1)])
  })

  it("marks a square dry with a tap, and keeps the channel out of it", () => {
    const board = open()
    board.drag([4])
    expect(board.dry()).toEqual([4])
    board.drag([3, 4])
    expect(board.dug()).toEqual([])
    board.drag([4])
    expect(board.dry()).toEqual([])
  })

  it("digs a stretch away from the channel", () => {
    const board = open()
    board.drag([4, 7])
    expect(board.dug()).toEqual([e(4, 7)])
  })

  it("undoes one dig at a time", () => {
    const board = open()
    board.drag([0, 1, 2])
    act(() => board.undo().click())
    expect(board.dug()).toEqual([e(0, 1)])
  })

  it("puts a count past its number in the error state", () => {
    const board = open()
    board.drag([0, 3, 4])
    // Row 1 owes 1 and now holds two squares.
    expect(board.container.querySelector('[data-line="1"]')!.getAttribute("data-status")).toBe("over")
  })

  it("dims a count once the channel meets it", () => {
    const board = open()
    board.drag([0, 1, 2])
    expect(board.container.querySelector('[data-line="0"]')!.getAttribute("data-status")).toBe("met")
  })

  it("reports a wrong stretch before anything else", () => {
    const board = open()
    board.drag([0, 3])
    act(() =>
      within(board.container)
        .getByRole("button", { name: /hint|💡/i })
        .click()
    )
    expect(board.container.textContent).toContain("canal.hint.mistake.stretch")
  })

  it("asks for the squares a finished row leaves dry, hatched, with its reason", () => {
    const board = open()
    act(() =>
      within(board.container)
        .getByRole("button", { name: /hint|💡/i })
        .click()
    )
    expect(board.container.textContent).toContain("canal.hint.lineDone.row")
    expect(board.container.textContent).toContain("canal.hint.move.dry")
    const hatched = [...board.container.querySelectorAll("[data-hatched-cell]")]
    expect(hatched.map(node => Number(node.getAttribute("data-hatched-cell"))).sort()).toEqual([6, 7])
  })
})

describe("the canal screen by keys", () => {
  it("picks the channel up at the river and digs it along the arrows to the field", async () => {
    const board = open()
    press("Enter")
    press("ArrowRight")
    press("ArrowRight")
    press("ArrowDown")
    press("ArrowDown")
    expect(board.dug()).toEqual([e(0, 1), e(1, 2), e(2, 5), e(5, 8)])
    await waitFor(() => expect(within(board.container).getByText(/⏱/)).toBeDefined())
  })

  it("moves the cursor without digging until the channel is picked up", () => {
    const board = open()
    press("ArrowRight")
    press("ArrowDown")
    expect(board.dug()).toEqual([])
    expect(board.container.querySelector("[data-cursor]")!.getAttribute("data-cursor")).toBe("4")
  })

  it("marks the square under the cursor dry, and Enter there takes the mark off", () => {
    const board = open()
    press("ArrowDown")
    press("KeyN")
    expect(board.dry()).toEqual([3])
    press("Enter")
    expect(board.dry()).toEqual([])
  })

  it("puts the channel down on Escape, so the arrows move again", () => {
    const board = open()
    press("Enter")
    press("ArrowRight")
    press("Escape")
    press("ArrowDown")
    expect(board.dug()).toEqual([e(0, 1)])
    expect(board.container.querySelector("[data-cursor]")!.getAttribute("data-cursor")).toBe("4")
  })

  it("fills the last stretch back in when the arrows go back over it", () => {
    const board = open()
    press("Enter")
    press("ArrowRight")
    press("ArrowRight")
    press("ArrowLeft")
    expect(board.dug()).toEqual([e(0, 1)])
  })
})
