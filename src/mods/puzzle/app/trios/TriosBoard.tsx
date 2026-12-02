import clsx from "clsx"
import type { FC } from "react"
import type { InputHandler } from "@/app/input/actions"
import { useGridCursor } from "@/app/input/useGridCursor"
import { useInputLayer } from "@/app/input/useInputLayer"
import type { TriosPuzzle } from "@/mods/puzzle/game/trios/generateTrios"
import type { TriosState } from "@/mods/puzzle/game/trios/triosState"
import { AmuletCard } from "./AmuletCard"
import { TRIOS_SKIN as skin } from "./skin"

/** What the board shows for a moment: a row lit by a trio found twice, or three lit cards that are not a trio. */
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

/**
 * The inset an amulet keeps inside its 5:3 card. Both are percentages of the width, so the drawing's own 5:3 fills
 * what is left exactly and nothing hangs on the card's height: WebKit leaves a percentage height inside an
 * aspect-ratio box unresolved, and drew the figures low.
 */
const FACE = "px-[10%] py-[6%]"

export const TriosBoard: FC<Props> = ({ puzzle, state, hinted, flash, celebrated, onTapCard, boardInput }) => {
  const cols = columnsFor(puzzle.cards.length)
  const rows = Math.ceil(puzzle.cards.length / cols)
  const cursor = useGridCursor({ rows, cols, onConfirm: (row, col) => onTapCard(row * cols + col) })
  useInputLayer(boardInput ? boardInput(cursor.handle) : cursor.handle, boardInput !== undefined)

  // The cards on their way to a trio stay lit on the table; a row only ever holds a trio.
  const refusing = (card: number) => flash?.kind === "refused" && flash.cards.includes(card)

  return (
    <div className="flex w-full max-w-[min(100%,26rem)] touch-manipulation flex-col gap-4 select-none">
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {puzzle.cards.map((card, index) => (
          <button
            key={`${index}-${refusing(index) ? flash?.nonce : ""}`}
            type="button"
            data-card={index}
            data-refused={refusing(index) || undefined}
            aria-pressed={state.picked.includes(index)}
            onClick={() => cursor.tap(Math.floor(index / cols), index % cols)}
            className={clsx(
              "aspect-[5/3] min-h-11 rounded-md transition-transform",
              FACE,
              skin.card,
              (state.picked.includes(index) || refusing(index)) && skin.picked,
              refusing(index) && skin.refused,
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
          const cards = state.found[row] ?? []
          const lit = flash?.kind === "again" && flash.row === row
          return (
            <div
              key={`${row}-${lit ? flash?.nonce : ""}`}
              data-row={row}
              data-state={row < state.found.length ? "found" : "empty"}
              data-lit={lit || undefined}
              className={clsx(
                "grid grid-cols-3 gap-1 rounded-md p-1",
                skin.tray,
                lit && skin.again,
                row < celebrated && skin.celebrate
              )}
            >
              {[0, 1, 2].map(slot => (
                <div
                  key={slot}
                  className={clsx("aspect-[5/3] rounded-sm", FACE, cards[slot] === undefined ? skin.slot : skin.card)}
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
