import clsx from "clsx"
import type { FC } from "react"
import { NUMBER_FACES, type NumberPalette } from "../numberFaces"
import type { InputHandler, InputSignal } from "@/app/input/actions"
import { useGridCursor, type GridCell } from "@/app/input/useGridCursor"
import { useInputLayer } from "@/app/input/useInputLayer"
import type { FutoshikiCell } from "@/mods/puzzle/game/futoshiki/futoshikiState"
import { futoshikiNoteKey } from "@/mods/puzzle/game/futoshiki/futoshikiStatus"
import type { PyramidsConflicts } from "@/mods/puzzle/game/pyramids/pyramidsStatus"
import {
  SIDES,
  pyramidsCellKey,
  pyramidsClueKey,
  type PyramidsCellRef,
  type PyramidsPuzzleData,
  type PyramidsSide,
} from "@/mods/puzzle/game/pyramids/techniques"

type Props = {
  face?: NumberPalette
  puzzle: PyramidsPuzzleData
  cells: FutoshikiCell[][]
  conflicts: PyramidsConflicts
  /** Note keys ("row,col,value") a height placed elsewhere in the line has ruled out. */
  stranded?: ReadonlySet<string>
  selected?: PyramidsCellRef
  /** Cell keys the current hint talks about. */
  highlighted?: ReadonlySet<string>
  /** Clue keys ("side,index") the current hint reads. */
  litClues?: ReadonlySet<string>
  /** Which height the completion run is on: every pyramid still to come shows this height instead. */
  counted?: number
  onSelect: (row: number, col: number) => void
  boardInput?: (board: InputHandler) => InputHandler
  onCursor?: (row: number, col: number) => void
  padKeys?: (signal: InputSignal, at: GridCell) => boolean
}

/**
 * A stepped pyramid `height` tiers tall out of `size`. Every tier is the same height and steps in by the same
 * amount, so a taller pyramid is also a wider one, the way a real one is — a row then reads at a glance as
 * rising or falling.
 */
const Pyramid: FC<{ height: number; size: number; conflicted: boolean }> = ({ height, size, conflicted }) => {
  const tier = 64 / size
  const inset = 38 / size
  const top = 8
  const ground = 94
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden focusable="false">
      {Array.from({ length: height }, (_, level) => {
        const width = top + 2 * inset * (height - level)
        return (
          <rect
            key={level}
            x={50 - width / 2}
            y={ground - tier * (level + 1)}
            width={width}
            height={tier}
            className={conflicted ? "fill-red-400" : level % 2 ? "fill-amber-200" : "fill-amber-300"}
            stroke="rgb(68 64 60 / 0.7)"
            strokeWidth={1}
          />
        )
      })}
    </svg>
  )
}

const NoteGrid: FC<{
  notes: number[]
  size: number
  row: number
  col: number
  stranded?: ReadonlySet<string>
  face: NumberPalette
}> = ({ notes, size, row, col, stranded, face }) => (
  <span
    className="grid size-full place-items-center p-[6%] text-[20cqw] leading-none"
    style={{ gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(size))}, minmax(0, 1fr))` }}
  >
    {Array.from({ length: size }, (_, index) => index + 1).map(value =>
      notes.includes(value) ? (
        <span
          key={value}
          className={stranded?.has(futoshikiNoteKey(row, col, value)) ? "text-red-400/80 line-through" : face.note}
        >
          {value}
        </span>
      ) : (
        <span key={value} aria-hidden className="text-transparent">
          {value}
        </span>
      )
    )}
  </span>
)

/** Where an edge number sits in the (size + 2) wide frame around the squares. */
const clueSpot = (side: PyramidsSide, index: number, size: number) => {
  switch (side) {
    case "top":
      return { gridRow: 1, gridColumn: index + 2 }
    case "bottom":
      return { gridRow: size + 2, gridColumn: index + 2 }
    case "left":
      return { gridRow: index + 2, gridColumn: 1 }
    case "right":
      return { gridRow: index + 2, gridColumn: size + 2 }
  }
}

// The squares with a ring of edge numbers around them, sized off the container and the viewport height so it
// fits a phone without pan or zoom (docs/instructions/puzzle-screens.md).
export const PyramidsBoard: FC<Props> = ({
  face = NUMBER_FACES.stone,
  puzzle,
  cells,
  conflicts,
  stranded,
  selected,
  highlighted,
  litClues,
  counted,
  onSelect,
  boardInput,
  onCursor,
  padKeys,
}) => {
  const { size } = puzzle
  const cursor = useGridCursor({
    rows: size,
    cols: size,
    start: () => {
      const open = Math.max(
        cells.flat().findIndex(cell => !cell.given),
        0
      )
      return { row: Math.floor(open / size), col: open % size }
    },
    onConfirm: onSelect,
    onMove: onCursor,
  })
  const handle: InputHandler = signal =>
    !!padKeys?.(signal, { row: cursor.row, col: cursor.col }) || cursor.handle(signal)
  useInputLayer(boardInput ? boardInput(handle) : handle, boardInput !== undefined)
  const track = `0.6fr repeat(${size}, minmax(0, 1fr)) 0.6fr`
  return (
    <div
      className="@container grid aspect-square w-full max-w-[min(56vh,26rem)] gap-px select-none"
      style={{ gridTemplateColumns: track, gridTemplateRows: track }}
    >
      {SIDES.flatMap(side =>
        puzzle.clues[side].map((clue, index) => {
          const key = pyramidsClueKey(side, index)
          const lit = litClues?.has(key) ?? false
          const broken = conflicts.clues.has(key)
          const matched = conflicts.matched.has(key)
          return (
            <span
              key={key}
              style={clueSpot(side, index, size)}
              className={clsx("flex items-center justify-center font-semibold", {
                [face.sign]: !broken && !lit && !matched,
                [face.litSign]: !broken && lit,
                // The palettes carry no green; a plain one reads on every dark ground they paint.
                "text-emerald-400": !broken && !lit && matched,
                "text-red-400": broken,
              })}
            >
              <span className="text-[min(7cqw,2rem)] leading-none">{clue}</span>
            </span>
          )
        })
      )}
      {cells.map((row, rowIndex) =>
        row.map((cell, colIndex) => {
          const key = pyramidsCellKey(rowIndex, colIndex)
          const conflicted = conflicts.cells.has(key)
          const lit = highlighted?.has(key) ?? false
          const isSelected = selected?.row === rowIndex && selected?.col === colIndex
          const shown = cell.value !== undefined && counted !== undefined && cell.value > counted ? counted : cell.value
          return (
            <button
              key={key}
              style={{ gridRow: rowIndex + 2, gridColumn: colIndex + 2 }}
              onClick={() => cursor.tap(rowIndex, colIndex)}
              className={clsx(
                "@container relative flex aspect-square items-center justify-center rounded border transition-colors",
                {
                  [`${face.edge} ${face.cell}`]: !cell.given && !conflicted,
                  [`${face.givenEdge} ${face.given}`]: cell.given && !conflicted,
                  "border-red-500 bg-red-900": conflicted,
                  [`ring-2 ${face.focus}`]: isSelected,
                  [`ring-2 ${face.evidence}`]: lit && !isSelected,
                  "ring-2 ring-red-500": conflicted && !isSelected && !lit,
                },
                cursor.at(rowIndex, colIndex) && "board-cursor"
              )}
            >
              {shown === undefined ? (
                <NoteGrid
                  notes={cell.notes}
                  size={size}
                  row={rowIndex}
                  col={colIndex}
                  stranded={stranded}
                  face={face}
                />
              ) : (
                <>
                  <Pyramid height={shown} size={size} conflicted={conflicted} />
                  <span
                    className={clsx(
                      "absolute top-[4%] left-[8%] text-[30cqw] leading-none font-semibold",
                      conflicted ? "text-red-100" : cell.given ? face.givenInk : face.ink,
                      counted !== undefined && cell.value !== undefined && cell.value <= counted && "animate-bloom"
                    )}
                  >
                    {shown}
                  </span>
                </>
              )}
            </button>
          )
        })
      )}
    </div>
  )
}
