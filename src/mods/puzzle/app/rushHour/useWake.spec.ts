// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, renderHook } from "@testing-library/react"
import type { RushHourPuzzle, RushHourState } from "@/mods/puzzle/game/rushHour/rushHour"
import { useWake } from "./useWake"

// A made-up board: one horizontal two-cell boat in row 0 of a 6×6.
const puzzle: RushHourPuzzle = { size: 6, pieces: [{ lane: 0, offset: 0, len: 2, horizontal: true }] }
const at = (offset: number): RushHourState => ({ offsets: [offset] })

const wakeOf = (enabled = true) =>
  renderHook(({ state }) => useWake(puzzle, state, enabled), { initialProps: { state: at(0) } })

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe("useWake", () => {
  it("rings the cell a boat moved off, not the ones it still covers", () => {
    const { result, rerender } = wakeOf()
    rerender({ state: at(1) })
    expect(result.current.ripples.map(ripple => ripple.cell)).toEqual([0])
  })

  it("does not ring a cell again while its last ring still lives", () => {
    vi.useFakeTimers()
    const { result, rerender } = wakeOf()
    rerender({ state: at(1) })
    rerender({ state: at(0) })
    rerender({ state: at(1) })
    expect(result.current.ripples.map(ripple => ripple.cell)).toEqual([0, 2])
    vi.advanceTimersByTime(700)
    rerender({ state: at(0) })
    rerender({ state: at(1) })
    expect(result.current.ripples.map(ripple => ripple.cell)).toEqual([0, 2, 2, 0])
  })

  it("keeps at most eight rings, dropping the oldest", () => {
    // Five boats, one per row, each shoved two cells at once: ten cells vacated together.
    const fleet = {
      size: 6,
      pieces: [0, 1, 2, 3, 4].map(lane => ({ lane, offset: 0, len: 2, horizontal: true })),
    }
    const { result, rerender } = renderHook(({ state }) => useWake(fleet, state, true), {
      initialProps: { state: { offsets: [0, 0, 0, 0, 0] } as RushHourState },
    })
    rerender({ state: { offsets: [2, 2, 2, 2, 2] } })
    expect(result.current.ripples.map(ripple => ripple.cell)).toEqual([6, 7, 12, 13, 18, 19, 24, 25])
  })

  it("leaves no rings on a face that is not water", () => {
    const { result, rerender } = wakeOf(false)
    rerender({ state: at(1) })
    expect(result.current.ripples).toEqual([])
  })
})
