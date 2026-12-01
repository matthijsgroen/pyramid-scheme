// The canal board and the channel a player digs on it (docs/game-design/puzzles/canal.md). Water enters at one
// edge and leaves at another; the player digs one channel between them whose cells match every row and column
// count. A cell is `row * size + col`; an edge joins two neighbouring cells.

export type Side = "n" | "e" | "s" | "w"

/** Where water crosses the grid's edge: the boundary cell it enters, and the face it enters by. */
export type Port = { cell: number; side: Side }

export type CanalPuzzleData = {
  size: number
  /** Where the river comes in. */
  inlet: Port
  /** Where the field takes the water. */
  outlet: Port
  /** How many cells of each row the channel runs through, top to bottom. */
  rows: number[]
  /** How many cells of each column the channel runs through, left to right. */
  cols: number[]
  /** Stretches already dug when the board opens, as edge ids. */
  given: number[]
}

export const rowOf = (size: number, cell: number) => Math.floor(cell / size)
export const colOf = (size: number, cell: number) => cell % size
export const cellAt = (size: number, row: number, col: number) => row * size + col

/** Every edge on the board: the horizontal ones row by row, then the vertical ones. */
export const edgeCount = (size: number) => 2 * size * (size - 1)

/** The two cells an edge joins, the lower id first. */
export const edgeCells = (size: number, edge: number): [number, number] => {
  const horizontal = size * (size - 1)
  if (edge < horizontal) {
    const row = Math.floor(edge / (size - 1))
    const col = edge % (size - 1)
    return [cellAt(size, row, col), cellAt(size, row, col + 1)]
  }
  const at = edge - horizontal
  const row = Math.floor(at / size)
  const col = at % size
  return [cellAt(size, row, col), cellAt(size, row + 1, col)]
}

/** The edge between two cells, or undefined when they do not touch. */
export const edgeBetween = (size: number, a: number, b: number): number | undefined => {
  const [low, high] = a < b ? [a, b] : [b, a]
  const [lowRow, lowCol] = [rowOf(size, low), colOf(size, low)]
  if (high === low + 1 && rowOf(size, high) === lowRow) return lowRow * (size - 1) + lowCol
  if (high === low + size) return size * (size - 1) + lowRow * size + lowCol
  return undefined
}

const STEPS: Record<Side, [number, number]> = { n: [-1, 0], e: [0, 1], s: [1, 0], w: [0, -1] }
export const SIDES: readonly Side[] = ["n", "e", "s", "w"]

/** The cell beside this one on a side, or undefined off the board. */
export const neighbourOf = (size: number, cell: number, side: Side): number | undefined => {
  const row = rowOf(size, cell) + STEPS[side][0]
  const col = colOf(size, cell) + STEPS[side][1]
  return row < 0 || col < 0 || row >= size || col >= size ? undefined : cellAt(size, row, col)
}

/** Every neighbour of a cell with the edge that joins them, in n/e/s/w order. */
export type Link = { side: Side; other: number; edge: number }

// The solver asks for a cell's links and a line's cells thousands of times a board, so each size builds them once.
const LINKS = new Map<number, readonly Link[][]>()
const LINES = new Map<number, readonly number[][]>()

export const linksOf = (size: number, cell: number): readonly Link[] => {
  let table = LINKS.get(size)
  if (!table) {
    table = Array.from({ length: size * size }, (_, at) =>
      SIDES.flatMap(side => {
        const other = neighbourOf(size, at, side)
        return other === undefined ? [] : [{ side, other, edge: edgeBetween(size, at, other)! }]
      })
    )
    LINKS.set(size, table)
  }
  return table[cell]
}

/** The cells of one line: rows first (0..size-1), then columns (size..2*size-1). */
export const lineCells = (size: number, line: number): readonly number[] => {
  let table = LINES.get(size)
  if (!table) {
    table = Array.from({ length: 2 * size }, (_, at) =>
      Array.from({ length: size }, (_, step) => (at < size ? cellAt(size, at, step) : cellAt(size, step, at - size)))
    )
    LINES.set(size, table)
  }
  return table[line]
}

export const lineCount = (puzzle: Pick<CanalPuzzleData, "size" | "rows" | "cols">, line: number): number =>
  line < puzzle.size ? puzzle.rows[line] : puzzle.cols[line - puzzle.size]

/** How many of the two ports open into a cell. */
export const portsAt = (puzzle: Pick<CanalPuzzleData, "inlet" | "outlet">, cell: number): number =>
  (puzzle.inlet.cell === cell ? 1 : 0) + (puzzle.outlet.cell === cell ? 1 : 0)

/** The edges a channel through these cells, in order, runs along. */
export const pathEdges = (size: number, path: readonly number[]): number[] =>
  path.slice(1).map((cell, index) => edgeBetween(size, path[index], cell)!)
