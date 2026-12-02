import clsx from "clsx"
import { useRef, type FC, type PointerEvent } from "react"
import type { InputHandler } from "@/app/input/actions"
import { useInputLayer } from "@/app/input/useInputLayer"
import { cellAt, colOf, edgeCells, rowOf, type CanalPuzzleData, type Port } from "@/mods/puzzle/game/canal/canal"
import type { LineStatus } from "@/mods/puzzle/game/canal/canalState"
import type { CanalSkin } from "./skins"
import { useCanalCursor } from "./useCanalCursor"

type Props = {
  puzzle: CanalPuzzleData
  skin: CanalSkin
  /** Every stretch of channel on the board, the given ones and the player's. */
  channel: ReadonlySet<number>
  /** Per row, then per column: still owed, met, or past its count. */
  statuses: readonly LineStatus[]
  /** Squares the player marked dry. */
  dry: ReadonlySet<number>
  /** The stretches the current hint digs — hatched, the marking its words name. */
  hatched?: ReadonlySet<number>
  /** The squares the current hint marks dry — hatched as well. */
  hatchedCells?: ReadonlySet<number>
  /** Squares the current hint argues from — ringed. */
  marked?: ReadonlySet<number>
  /** Rows and columns whose counts the current hint reads. */
  litLines?: ReadonlySet<number>
  /**
   * How far the completion run has got, in cells along the channel from the river (puzzle-screens.md: the family
   * owns its celebration), or unset for no run. `path` is the channel in that order.
   */
  lit?: number
  path: readonly number[]
  /** Whether the channel at `from` can go on into `to`: a dig, a given stretch walked along, or a fill back in. */
  goes: (from: number, to: number) => boolean
  /** The channel dragged from one cell into its neighbour. */
  onStep: (from: number, to: number) => void
  /** A tap on a square, which marks it dry or takes the mark off. */
  onTap: (cell: number) => void
  /** A finger landing on the board, which changes nothing by itself. */
  onTouch?: () => void
  /** The shell's `boardInput`: with it the board takes keys and pad, a cursor on the squares. */
  boardInput?: (board: InputHandler) => InputHandler
}

// One square of the drawing, in viewBox units: the board scales with its container and never off a pixel constant
// (docs/instructions/puzzle-screens.md: boards size off available space).
const CELL = 10
// The counts stand in the margin above and to the left; the river and the field poke into whichever margin they face.
const NEAR = 10
const FAR = 5

const centre = (size: number, cell: number) => ({
  x: (colOf(size, cell) + 0.5) * CELL,
  y: (rowOf(size, cell) + 0.5) * CELL,
})

/** Where an opening's mark sits, just outside the board's edge on its side. */
const portEnd = (size: number, port: Port, reach: number) => {
  const { x, y } = centre(size, port.cell)
  const edge = size * CELL
  switch (port.side) {
    case "n":
      return { x, y: -reach }
    case "s":
      return { x, y: edge + reach }
    case "w":
      return { x: -reach, y }
    case "e":
      return { x: edge + reach, y }
  }
}

/**
 * The board: squares of ground, the counts above and beside them, the river's and the field's marks on the edge,
 * and the channel drawn as a rounded run through each square it uses, entering and leaving by the faces it uses
 * (canal.md, board requirements) — so a corner reads as a corner.
 */
export const CanalBoard: FC<Props> = ({
  puzzle,
  skin,
  channel,
  statuses,
  dry,
  hatched,
  hatchedCells,
  marked,
  litLines,
  lit,
  path,
  goes,
  onStep,
  onTap,
  onTouch,
  boardInput,
}) => {
  const { size } = puzzle
  const span = size * CELL
  const box = { x: -NEAR, y: -NEAR, side: span + NEAR + FAR }
  const surface = useRef<SVGSVGElement>(null)
  // The gesture lives in a ref, because a release has to act on where the finger last was rather than on whether
  // React re-rendered between two pointer events (canal.md, controls).
  const drag = useRef<{ start: number; at: number; moved: boolean } | undefined>(undefined)
  const keys = useCanalCursor({ size, start: puzzle.inlet.cell, isDry: cell => dry.has(cell), goes, onStep, onTap })
  // Back puts a picked-up channel down before the shell hears it (and leaves); everything else goes through the shell.
  useInputLayer(
    signal => (signal.action.kind === "back" && keys.handle(signal)) || (boardInput?.(keys.handle)(signal) ?? false),
    boardInput !== undefined
  )
  const cursor = boardInput && lit === undefined ? keys.at : undefined

  /** The square under a pointer, and whether it is well inside it: a finger crossing a corner clips nothing. */
  const under = (event: PointerEvent<SVGSVGElement>) => {
    const frame = surface.current?.getBoundingClientRect()
    if (!frame?.width || !frame.height) return undefined
    const x = box.x + ((event.clientX - frame.left) / frame.width) * box.side
    const y = box.y + ((event.clientY - frame.top) / frame.height) * box.side
    const col = Math.floor(x / CELL)
    const row = Math.floor(y / CELL)
    if (row < 0 || col < 0 || row >= size || col >= size) return undefined
    const inner = Math.max(Math.abs(x - (col + 0.5) * CELL), Math.abs(y - (row + 0.5) * CELL)) < CELL * 0.4
    return { cell: cellAt(size, row, col), inner }
  }

  const down = (event: PointerEvent<SVGSVGElement>) => {
    const hit = under(event)
    if (!hit) return
    onTouch?.()
    keys.point(hit.cell)
    drag.current = { start: hit.cell, at: hit.cell, moved: false }
    // Captured on the whole board, so the moves keep arriving once the finger has left the square it started on.
    surface.current?.setPointerCapture?.(event.pointerId)
  }

  const move = (event: PointerEvent<SVGSVGElement>) => {
    const gesture = drag.current
    if (gesture === undefined) return
    const from = gesture.at
    const hit = under(event)
    if (!hit?.inner || hit.cell === from) return
    gesture.moved = true
    // A quick finger can skip a square along a row or column; the ones between are dug in order. Off the line, the
    // finger has cut a corner, and nothing happens until it reaches a neighbour.
    const [dRow, dCol] = [rowOf(size, hit.cell) - rowOf(size, from), colOf(size, hit.cell) - colOf(size, from)]
    if (dRow !== 0 && dCol !== 0) return
    const stride = dRow === 0 ? Math.sign(dCol) : Math.sign(dRow) * size
    let at = from
    while (at !== hit.cell) {
      const next = at + stride
      if (!goes(at, next)) break
      onStep(at, next)
      at = next
    }
    gesture.at = at
    keys.point(at)
  }

  // A press that never left its square is a tap, and only now is it known to be one.
  const end = () => {
    const gesture = drag.current
    drag.current = undefined
    if (gesture && !gesture.moved) onTap(gesture.start)
  }

  const cancel = () => {
    drag.current = undefined
  }

  const stroke = (a: { x: number; y: number }, b: { x: number; y: number }, width: number, className: string) => (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      strokeWidth={width}
      strokeLinecap="round"
      className={clsx("pointer-events-none", className)}
    />
  )

  /** One stretch, tagged with what it is so a spec can read the board back. */
  const edgeLine = (edge: number, width: number, className: string, kind: string) => {
    const [a, b] = edgeCells(size, edge)
    return (
      <g key={`${kind}-${edge}`} data-stretch={edge} data-kind={kind}>
        {stroke(centre(size, a), centre(size, b), width, className)}
      </g>
    )
  }

  const given = new Set(puzzle.given)
  const flowing = lit === undefined ? [] : path.slice(0, lit)

  return (
    // The board claims its own gestures — a drag across it digs rather than scrolling the page.
    <svg
      ref={surface}
      viewBox={`${box.x} ${box.y} ${box.side} ${box.side}`}
      className="aspect-square w-full max-w-[min(56vh,26rem)] touch-none select-none"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={cancel}
    >
      <defs>
        {/* The hint's own marking, and the only thing on this board that is hatched (puzzle-screens.md §4.2). */}
        <pattern id="canal-hatch" width="2.4" height="2.4" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="2.4" className={skin.hatch} strokeWidth="1.1" />
        </pattern>
      </defs>
      <rect x={-1} y={-1} width={span + 2} height={span + 2} rx={2} className={skin.bank} />
      {Array.from({ length: size * size }, (_, cell) => (
        <rect
          key={cell}
          x={colOf(size, cell) * CELL + 0.5}
          y={rowOf(size, cell) * CELL + 0.5}
          width={CELL - 1}
          height={CELL - 1}
          rx={1.4}
          strokeWidth={0.3}
          className={skin.ground}
        />
      ))}
      {[...dry].map(cell => {
        const { x, y } = centre(size, cell)
        const arm = CELL * 0.2
        return (
          <g key={`dry-${cell}`} data-dry={cell} className="pointer-events-none">
            {stroke({ x: x - arm, y: y - arm }, { x: x + arm, y: y + arm }, 1.2, skin.dry)}
            {stroke({ x: x + arm, y: y - arm }, { x: x - arm, y: y + arm }, 1.2, skin.dry)}
          </g>
        )
      })}
      {[...(hatchedCells ?? [])].map(cell => (
        <rect
          key={`hatched-${cell}`}
          data-hatched-cell={cell}
          x={colOf(size, cell) * CELL + 0.5}
          y={rowOf(size, cell) * CELL + 0.5}
          width={CELL - 1}
          height={CELL - 1}
          rx={1.4}
          fill="url(#canal-hatch)"
          className="pointer-events-none"
        />
      ))}
      {statuses.map((status, line) => {
        const row = line < size
        const at = ((row ? line : line - size) + 0.5) * CELL
        return (
          <text
            key={line}
            x={row ? -NEAR * 0.7 : at}
            y={row ? at : -NEAR * 0.7}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={5.6}
            data-line={line}
            data-status={status}
            className={clsx(
              "pointer-events-none font-semibold transition-colors",
              litLines?.has(line) && status !== "over" ? skin.litCount : skin.count[status]
            )}
          >
            {row ? puzzle.rows[line] : puzzle.cols[line - size]}
          </text>
        )
      })}
      {/* The river and the field are marks just beyond the edge, not squares (canal.md, board requirements), each
          with the stub of channel that opens onto it. */}
      {(
        [
          ["inlet", puzzle.inlet, skin.inlet],
          ["outlet", puzzle.outlet, skin.outlet],
        ] as const
      ).map(([kind, port, className]) => {
        const mark = portEnd(size, port, 2.4)
        return (
          <g key={kind} data-port={kind} data-cell={port.cell} data-side={port.side} className="pointer-events-none">
            {stroke(centre(size, port.cell), portEnd(size, port, 1.4), 4, skin.water)}
            <rect
              x={mark.x - 1.7}
              y={mark.y - 1.7}
              width={3.4}
              height={3.4}
              rx={0.7}
              strokeWidth={0.6}
              className={className}
            />
          </g>
        )
      })}
      {puzzle.given.map(edge => edgeLine(edge, 5.6, skin.givenBed, "bed"))}
      {puzzle.given.map(edge => edgeLine(edge, 3.6, skin.given, "given"))}
      {[...channel].filter(edge => !given.has(edge)).map(edge => edgeLine(edge, 4, skin.water, "dug"))}
      {[...(hatched ?? [])].map(edge => edgeLine(edge, 5, "[stroke:url(#canal-hatch)]", "hatched"))}
      {[...(marked ?? [])].map(cell => (
        <rect
          key={`marked-${cell}`}
          x={colOf(size, cell) * CELL + 0.7}
          y={rowOf(size, cell) * CELL + 0.7}
          width={CELL - 1.4}
          height={CELL - 1.4}
          rx={1.4}
          fill="none"
          strokeWidth={0.9}
          className={clsx("pointer-events-none", skin.evidence)}
        />
      ))}
      {/* The water running the finished channel, from the river along every square to the field. */}
      {flowing.length > 0 && (
        <polyline
          points={[portEnd(size, puzzle.inlet, 1.4), ...flowing.map(cell => centre(size, cell))]
            .map(({ x, y }) => `${x},${y}`)
            .join(" ")}
          fill="none"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={clsx("pointer-events-none", skin.flowing)}
        />
      )}
      {/* The keys' cursor (keyboard-controller-plan.md, look C): an ember rim, thicker and paler while the channel
          is picked up, because a direction then digs rather than moves. */}
      {cursor !== undefined && (
        <rect
          data-held={keys.held || undefined}
          data-cursor={cursor}
          x={colOf(size, cursor) * CELL + 0.2}
          y={rowOf(size, cursor) * CELL + 0.2}
          width={CELL - 0.4}
          height={CELL - 0.4}
          rx={1.6}
          fill="none"
          strokeWidth={keys.held ? 1.5 : 1}
          className={clsx("pointer-events-none svg-cursor", keys.held ? "stroke-ember-200" : "stroke-ember-400")}
        />
      )}
    </svg>
  )
}
