// @vitest-environment jsdom
import { beforeAll, describe, expect, it, vi } from "vitest"
import { fireEvent, render, within } from "@testing-library/react"
import { act } from "react"
import type { RushHourPuzzle as RushHourPuzzleData } from "@/mods/puzzle/game/rushHour/rushHour"
import { RushHourPuzzle } from "./RushHourPuzzle"

const played = vi.hoisted(() => [] as string[])
vi.mock("@/app/audio/audio", async importOriginal => ({
  ...(await importOriginal<typeof import("@/app/audio/audio")>()),
  playSound: (name: string) => name === "puzzle.boatSplash" && played.push(name),
}))

// A made-up board: the player and one vertical boat with room to move.
const board: RushHourPuzzleData = {
  size: 6,
  pieces: [
    { lane: 0, offset: 0, len: 2, horizontal: true },
    { lane: 3, offset: 0, len: 2, horizontal: false },
  ],
}

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.setPointerCapture = () => {}
})

const CELL = 100
const drag = (container: HTMLElement, dy: number) => {
  const frame = container.querySelector<HTMLElement>(".aspect-square")!
  frame.getBoundingClientRect = () => ({ width: CELL * 6, height: CELL * 6, x: 0, y: 0 }) as DOMRect
  const piece = within(container).getByRole("button", { name: "piece 2" })
  act(() => fireEvent.pointerDown(piece, { clientX: 0, clientY: 0, pointerId: 1 }))
  act(() => fireEvent.pointerMove(frame, { clientX: 0, clientY: dy, pointerId: 1 }))
  act(() => fireEvent.pointerUp(frame, { pointerId: 1 }))
}

describe("RushHourPuzzle splash", () => {
  it("splashes once when a boat on the quay is let go somewhere new, and not when it went nowhere", () => {
    played.length = 0
    const { container } = render(<RushHourPuzzle puzzle={board} role="water" onSolved={() => {}} onCancel={() => {}} />)
    drag(container, CELL * 2)
    expect(played).toEqual(["puzzle.boatSplash"])
    drag(container, 0)
    expect(played).toEqual(["puzzle.boatSplash"])
  })

  it("stays quiet on a face that is not water", () => {
    played.length = 0
    const { container } = render(<RushHourPuzzle puzzle={board} role="trade" onSolved={() => {}} onCancel={() => {}} />)
    drag(container, CELL * 2)
    expect(played).toEqual([])
  })
})
