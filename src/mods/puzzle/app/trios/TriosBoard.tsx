import clsx from "clsx"
import type { FC } from "react"
import type { InputHandler } from "@/app/input/actions"
import { useGridCursor } from "@/app/input/useGridCursor"
import { useInputLayer } from "@/app/input/useInputLayer"
import type { TriosPuzzle } from "@/mods/puzzle/game/trios/generateTrios"
import type { TriosState } from "@/mods/puzzle/game/trios/triosState"
import { AmuletCard } from "./AmuletCard"
import { TRIOS_SKIN as skin } from "./skin"

/** What the rows are showing for a moment: a row lit by a trio found twice, or three cards sent back. */
export type TriosFlash =
  { kind: "again"; row: number; nonce: number } | { kind: "refused"; cards: number[]; nonce: number }

type Props = {
  puzzle: TriosPuzzle
  state: TriosState
  /** The cards the revealed hint names. */
  hinted?: readonly number[]
  flash?: TriosFlash
  /** How many boxed rows have had their turn in the completion run, so far. */
  celebrated: number
  onTapCard: (card: number) => void
  /** The shell's `boardInput`: with it the table takes keys and pad, a cursor whose confirm is a tap. */
  boardInput?: (board: InputHandler) => InputHandler
}

const columnsFor = (cards: number) => (cards > 9 ? 4 : 3)

export const TriosBoard: FC<Props> = ({ puzzle, state, hinted, flash, celebrated, onTapCard, boardInput }) => {
  const cols = columnsFor(puzzle.cards.length)
  const rows = Math.ceil(puzzle.cards.length / cols)
  const cursor = useGridCursor({ rows, cols, onConfirm: (row, col) => onTapCard(row * cols + col) })
  useInputLayer(boardInput ? boardInput(cursor.handle) : cursor.handle, boardInput !== undefined)

  const pendingRow = state.found.length
  const rowCards = (row: number): number[] =>
    row < state.found.length
      ? [...state.found[row]]
      : row === pendingRow
        ? flash?.kind === "refused"
          ? flash.cards
          : state.picked
        : []

  return (
    <div className="flex w-full max-w-[min(100%,26rem)] touch-manipulation flex-col gap-4 select-none">
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {puzzle.cards.map((card, index) => (
          <button
            key={index}
            type="button"
            data-card={index}
            aria-pressed={state.picked.includes(index)}
            onClick={() => cursor.tap(Math.floor(index / cols), index % cols)}
            className={clsx(
              "aspect-[5/3] min-h-11 rounded-md p-[6%] transition-transform",
              skin.card,
              state.picked.includes(index) && skin.picked,
              hinted?.includes(index) && skin.hinted,
              cursor.at(Math.floor(index / cols), index % cols) && "board-cursor"
            )}
          >
            <AmuletCard card={card} />
          </button>
        ))}
      </div>
      <div
        className={clsx("grid gap-2", puzzle.trios.length > 3 ? "grid-cols-2" : "mx-auto w-3/4 grid-cols-1")}
        data-rows
      >
        {puzzle.trios.map((_, row) => {
          const cards = rowCards(row)
          const lit = flash?.kind === "again" && flash.row === row
          const refused = flash?.kind === "refused" && row === pendingRow
          return (
            <div
              key={`${row}-${lit || refused ? flash?.nonce : ""}`}
              data-row={row}
              data-state={row < state.found.length ? "found" : row === pendingRow ? "pending" : "empty"}
              data-lit={lit || undefined}
              className={clsx(
                "grid grid-cols-3 gap-1 rounded-md p-1",
                skin.tray,
                lit && skin.again,
                refused && skin.refused,
                row < celebrated && skin.celebrate
              )}
            >
              {[0, 1, 2].map(slot => (
                <div
                  key={slot}
                  className={clsx(
                    "aspect-[5/3] rounded-sm p-[6%]",
                    cards[slot] === undefined ? skin.slot : skin.card,
                    row >= state.found.length && cards[slot] !== undefined && skin.pending
                  )}
                >
                  {cards[slot] !== undefined && <AmuletCard card={puzzle.cards[cards[slot]]} />}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
