// The deduction system behind generation and hints, per docs/game-design/puzzles/canal.md (its deduction ladder).
// A board is a grid of cells that are dug, dry or not yet known, and the edges between them, which carry channel,
// are closed, or are not yet known. The river's and the field's openings count as one carried edge each.
import {
  cellAt,
  edgeBetween,
  edgeCells,
  edgeCount,
  lineCells,
  lineCount,
  linksOf,
  portsAt,
  rowOf,
  colOf,
  type CanalPuzzleData,
} from "./canal"

/** The ladder, weakest first; a tier's cap is a prefix of it. */
export const DEMANDS = [
  "lineFull",
  "lineDone",
  "continue",
  "deadEnd",
  "noLoop",
  "lineParity",
  "mustReach",
  "overspend",
] as const

export type DemandId = (typeof DEMANDS)[number]

/**
 * The order the solver TRIES them in, which is the order a player spots them rather than the ladder's: a line
 * that is finished, then a line whose remaining squares are forced, then a dug end with one way out, then the
 * counting arguments (canal.md, hints).
 */
export const TECHNIQUES: readonly DemandId[] = [
  "lineDone",
  "lineFull",
  "continue",
  "deadEnd",
  "noLoop",
  "lineParity",
  "mustReach",
  "overspend",
]

export const demandRank = (demand: DemandId): number => DEMANDS.indexOf(demand)

/** Every technique a tier capped at `demand` may spend, in the order the solver tries them. */
export const techniquesFor = (demand: DemandId): DemandId[] =>
  TECHNIQUES.filter(technique => demandRank(technique) <= demandRank(demand))

export const UNKNOWN = 0
export const DUG = 1
export const DRY = 2
export const ON = 1
export const OFF = 2

export type CanalBoard = {
  /** Per cell: UNKNOWN, DUG or DRY. */
  cells: number[]
  /** Per edge: UNKNOWN, ON or OFF. */
  edges: number[]
  /** Set once something was forced onto a board that could not take it. */
  broken: boolean
}

export type CanalDecision =
  { kind: "cell"; cell: number; to: "dug" | "dry" } | { kind: "edge"; edge: number; to: "on" | "off" }

export type CanalStep = {
  technique: DemandId
  /** Which reading of the technique fired — each one is a different sentence to the player. */
  variant?: string
  /** The squares the reason talks about. */
  cells: number[]
  /** The rows (0..size-1) and columns (size..2*size-1) whose counts the reason reads. */
  lines: number[]
  params: { count?: number; crossings?: number }
  decisions: CanalDecision[]
}

const cloneBoard = (board: CanalBoard): CanalBoard => ({
  cells: [...board.cells],
  edges: [...board.edges],
  broken: board.broken,
})

const carried = (puzzle: CanalPuzzleData, board: CanalBoard, cell: number): number =>
  portsAt(puzzle, cell) + linksOf(puzzle.size, cell).filter(link => board.edges[link.edge] === ON).length

const open = (puzzle: CanalPuzzleData, board: CanalBoard, cell: number) =>
  linksOf(puzzle.size, cell).filter(link => board.edges[link.edge] === UNKNOWN)

/**
 * What any decision makes true by itself, settled at once: a carried edge digs both its cells, a dry cell closes
 * every edge it has, and a cell carrying channel both ways closes the rest. The player sees all three on the
 * board without being told, so none of them is a step.
 */
const tidy = (puzzle: CanalPuzzleData, board: CanalBoard, cell: number) => {
  if (board.cells[cell] === DRY) {
    for (const link of linksOf(puzzle.size, cell)) {
      if (board.edges[link.edge] === ON) board.broken = true
      if (board.edges[link.edge] === UNKNOWN) board.edges[link.edge] = OFF
    }
    return
  }
  if (board.cells[cell] !== DUG) return
  const ways = carried(puzzle, board, cell)
  if (ways > 2) board.broken = true
  if (ways === 2) for (const link of open(puzzle, board, cell)) board.edges[link.edge] = OFF
}

const setCell = (puzzle: CanalPuzzleData, board: CanalBoard, cell: number, to: number) => {
  if (board.cells[cell] === to) return
  if (board.cells[cell] !== UNKNOWN) {
    board.broken = true
    return
  }
  board.cells[cell] = to
  tidy(puzzle, board, cell)
}

const setEdge = (puzzle: CanalPuzzleData, board: CanalBoard, edge: number, to: number) => {
  if (board.edges[edge] === to) return
  if (board.edges[edge] !== UNKNOWN) {
    board.broken = true
    return
  }
  board.edges[edge] = to
  if (to !== ON) return
  for (const cell of edgeCells(puzzle.size, edge)) {
    setCell(puzzle, board, cell, DUG)
    tidy(puzzle, board, cell)
  }
}

export const applyDecision = (puzzle: CanalPuzzleData, board: CanalBoard, decision: CanalDecision) =>
  decision.kind === "cell"
    ? setCell(puzzle, board, decision.cell, decision.to === "dug" ? DUG : DRY)
    : setEdge(puzzle, board, decision.edge, decision.to === "on" ? ON : OFF)

export const stillChanges = (board: CanalBoard, decision: CanalDecision): boolean =>
  decision.kind === "cell" ? board.cells[decision.cell] === UNKNOWN : board.edges[decision.edge] === UNKNOWN

/** The board a player leaves: every stretch carried, the river's and the field's cells dug, every marked square dry. */
export const createCanalBoard = (
  puzzle: CanalPuzzleData,
  channel: Iterable<number>,
  dry: Iterable<number> = []
): CanalBoard => {
  const board: CanalBoard = {
    cells: new Array<number>(puzzle.size * puzzle.size).fill(UNKNOWN),
    edges: new Array<number>(edgeCount(puzzle.size)).fill(UNKNOWN),
    broken: false,
  }
  setCell(puzzle, board, puzzle.inlet.cell, DUG)
  setCell(puzzle, board, puzzle.outlet.cell, DUG)
  for (const edge of channel) setEdge(puzzle, board, edge, ON)
  for (const cell of dry) setCell(puzzle, board, cell, DRY)
  return board
}

/** Which piece of channel every cell belongs to, by the lowest cell id of the piece; -1 for a cell with none. */
const pieces = (puzzle: CanalPuzzleData, board: CanalBoard): number[] => {
  const piece = new Array<number>(board.cells.length).fill(-1)
  for (let start = 0; start < board.cells.length; start++) {
    if (board.cells[start] !== DUG || piece[start] >= 0) continue
    piece[start] = start
    const queue = [start]
    while (queue.length) {
      const cell = queue.pop()!
      for (const link of linksOf(puzzle.size, cell))
        if (board.edges[link.edge] === ON && piece[link.other] < 0) {
          piece[link.other] = start
          queue.push(link.other)
        }
    }
  }
  return piece
}

/** Whether the carried edges close a ring anywhere: a piece with as many edges as cells. */
const hasRing = (puzzle: CanalPuzzleData, board: CanalBoard): boolean => {
  const piece = pieces(puzzle, board)
  const cells = new Map<number, number>()
  const edges = new Map<number, number>()
  piece.forEach(id => id >= 0 && cells.set(id, (cells.get(id) ?? 0) + 1))
  board.edges.forEach((state, edge) => {
    if (state !== ON) return
    const id = piece[edgeCells(puzzle.size, edge)[0]]
    edges.set(id, (edges.get(id) ?? 0) + 1)
  })
  return [...edges].some(([id, count]) => count >= (cells.get(id) ?? 0))
}

/** The side of a cut a cell lies on: a row cut sits below `at`, a column cut right of it. */
type Cut = { across: "rows" | "cols"; at: number }

const cutEdges = (size: number, { across, at }: Cut): number[] =>
  Array.from({ length: size }, (_, step) =>
    across === "rows"
      ? edgeBetween(size, cellAt(size, at, step), cellAt(size, at + 1, step))!
      : edgeBetween(size, cellAt(size, step, at), cellAt(size, step, at + 1))!
  )

const beyond = (size: number, cut: Cut, cell: number) =>
  (cut.across === "rows" ? rowOf(size, cell) : colOf(size, cell)) > cut.at

/** Whether the river and the field lie on different sides of the cut, so the channel crosses it an odd number of times. */
const oddCut = (puzzle: CanalPuzzleData, cut: Cut) =>
  beyond(puzzle.size, cut, puzzle.inlet.cell) !== beyond(puzzle.size, cut, puzzle.outlet.cell)

const cuts = (size: number): Cut[] => [
  ...Array.from({ length: size - 1 }, (_, at) => ({ across: "rows" as const, at })),
  ...Array.from({ length: size - 1 }, (_, at) => ({ across: "cols" as const, at })),
]

/** The lines either side of a cut, as line ids. */
const cutLines = (size: number, cut: Cut) =>
  cut.across === "rows" ? [cut.at, cut.at + 1] : [size + cut.at, size + cut.at + 1]

/** The cells the channel can still reach from the river, over cells not dry and edges not closed, skipping `without`. */
const reachable = (puzzle: CanalPuzzleData, board: CanalBoard, without?: number): Set<number> => {
  const seen = new Set<number>()
  if (puzzle.inlet.cell === without) return seen
  seen.add(puzzle.inlet.cell)
  const queue = [puzzle.inlet.cell]
  while (queue.length) {
    const cell = queue.pop()!
    for (const link of linksOf(puzzle.size, cell))
      if (
        board.edges[link.edge] !== OFF &&
        board.cells[link.other] !== DRY &&
        link.other !== without &&
        !seen.has(link.other)
      ) {
        seen.add(link.other)
        queue.push(link.other)
      }
  }
  return seen
}

const lines = (size: number) => Array.from({ length: 2 * size }, (_, line) => line)

/** Whether the board already contradicts itself. */
export const contradicts = (puzzle: CanalPuzzleData, board: CanalBoard): boolean => {
  if (board.broken) return true
  for (const line of lines(puzzle.size)) {
    const cells = lineCells(puzzle.size, line)
    const dug = cells.filter(cell => board.cells[cell] === DUG).length
    const unknown = cells.filter(cell => board.cells[cell] === UNKNOWN).length
    const count = lineCount(puzzle, line)
    if (dug > count || dug + unknown < count) return true
  }
  for (let cell = 0; cell < board.cells.length; cell++)
    if (board.cells[cell] === DUG && carried(puzzle, board, cell) + open(puzzle, board, cell).length < 2) return true
  for (const cut of cuts(puzzle.size)) {
    const edges = cutEdges(puzzle.size, cut)
    if (edges.some(edge => board.edges[edge] === UNKNOWN)) continue
    if (edges.filter(edge => board.edges[edge] === ON).length % 2 !== (oddCut(puzzle, cut) ? 1 : 0)) return true
  }
  if (hasRing(puzzle, board)) return true
  // A channel already joined from the river to the field takes no more cells, so every count must be met by it.
  const piece = pieces(puzzle, board)
  if (piece[puzzle.inlet.cell] === piece[puzzle.outlet.cell]) {
    const whole = piece[puzzle.inlet.cell]
    if (piece.some((id, cell) => board.cells[cell] === DUG && id !== whole)) return true
    for (const line of lines(puzzle.size))
      if (lineCells(puzzle.size, line).filter(cell => piece[cell] === whole).length !== lineCount(puzzle, line))
        return true
  }
  return false
}

type Technique = (puzzle: CanalPuzzleData, board: CanalBoard) => CanalStep[]

const lineState = (puzzle: CanalPuzzleData, board: CanalBoard, line: number) => {
  const cells = lineCells(puzzle.size, line)
  return {
    count: lineCount(puzzle, line),
    dug: cells.filter(cell => board.cells[cell] === DUG).length,
    unknown: cells.filter(cell => board.cells[cell] === UNKNOWN),
  }
}

const IMPLEMENTATIONS: Record<DemandId, Technique> = {
  // "This row has its 4 — the rest is dry."
  lineDone: (puzzle, board) =>
    lines(puzzle.size).flatMap(line => {
      const { count, dug, unknown } = lineState(puzzle, board, line)
      if (!unknown.length || dug !== count) return []
      return [
        {
          technique: "lineDone" as const,
          cells: unknown,
          lines: [line],
          params: { count },
          decisions: unknown.map(cell => ({ kind: "cell" as const, cell, to: "dry" as const })),
        },
      ]
    }),

  // "This row needs 3 more, and 3 squares are left."
  lineFull: (puzzle, board) =>
    lines(puzzle.size).flatMap(line => {
      const { count, dug, unknown } = lineState(puzzle, board, line)
      if (!unknown.length || count - dug !== unknown.length) return []
      return [
        {
          technique: "lineFull" as const,
          cells: unknown,
          lines: [line],
          params: { count: count - dug },
          decisions: unknown.map(cell => ({ kind: "cell" as const, cell, to: "dug" as const })),
        },
      ]
    }),

  // A dug square takes the channel in and out: with only as many ways left as it still needs, it uses them all.
  continue: (puzzle, board) =>
    board.cells.flatMap((state, cell) => {
      if (state !== DUG) return []
      const ways = carried(puzzle, board, cell)
      const left = open(puzzle, board, cell)
      if (ways >= 2 || !left.length || ways + left.length !== 2) return []
      return [
        {
          technique: "continue" as const,
          variant: ways === 1 ? "end" : "through",
          cells: [cell, ...left.map(link => link.other)],
          lines: [],
          params: {},
          decisions: left.map(link => ({ kind: "edge" as const, edge: link.edge, to: "on" as const })),
        },
      ]
    }),

  // A square with fewer than two ways in and out could only ever be an end, and the ends are the river and the field.
  deadEnd: (puzzle, board) =>
    board.cells.flatMap((state, cell) => {
      if (state !== UNKNOWN || open(puzzle, board, cell).length >= 2) return []
      return [
        {
          technique: "deadEnd" as const,
          cells: [cell],
          lines: [],
          params: {},
          decisions: [{ kind: "cell" as const, cell, to: "dry" as const }],
        },
      ]
    }),

  // Joining two ends of one piece closes a ring; joining the river's piece to the field's finishes the channel,
  // which only works if every count is met by then and no other dug square is left out of it.
  noLoop: (puzzle, board) => {
    const piece = pieces(puzzle, board)
    const river = piece[puzzle.inlet.cell]
    const field = piece[puzzle.outlet.cell]
    const finishes = (a: number, b: number) => {
      const joined = (cell: number) => piece[cell] === a || piece[cell] === b
      if (board.cells.some((state, cell) => state === DUG && !joined(cell))) return false
      return lines(puzzle.size).every(
        line => lineCells(puzzle.size, line).filter(joined).length === lineCount(puzzle, line)
      )
    }
    return board.edges.flatMap((state, edge) => {
      if (state !== UNKNOWN) return []
      const [a, b] = edgeCells(puzzle.size, edge)
      if (board.cells[a] !== DUG || board.cells[b] !== DUG) return []
      const ring = piece[a] === piece[b]
      const early =
        !ring &&
        river !== field &&
        new Set([piece[a], piece[b]]).size === 2 &&
        [river, field].includes(piece[a]) &&
        [river, field].includes(piece[b]) &&
        !finishes(river, field)
      if (!ring && !early) return []
      return [
        {
          technique: "noLoop" as const,
          variant: ring ? "ring" : "early",
          cells: [a, b],
          lines: [],
          params: {},
          decisions: [{ kind: "edge" as const, edge, to: "off" as const }],
        },
      ]
    })
  },

  // The river and the field on opposite sides of a cut: the channel crosses it an odd number of times, else an
  // even number. With one way across still open, the count so far says whether it is taken.
  lineParity: (puzzle, board) =>
    cuts(puzzle.size).flatMap(cut => {
      const edges = cutEdges(puzzle.size, cut)
      const unknown = edges.filter(edge => board.edges[edge] === UNKNOWN)
      if (unknown.length !== 1) return []
      const crossings = edges.filter(edge => board.edges[edge] === ON).length
      const odd = oddCut(puzzle, cut)
      const take = crossings % 2 !== (odd ? 1 : 0)
      return [
        {
          technique: "lineParity" as const,
          variant: odd ? "odd" : "even",
          cells: edgeCells(puzzle.size, unknown[0]),
          lines: cutLines(puzzle.size, cut),
          params: { crossings },
          decisions: [{ kind: "edge" as const, edge: unknown[0], to: take ? ("on" as const) : ("off" as const) }],
        },
      ]
    }),

  // Ground the river cannot reach stays dry; a square every route to the field passes through is dug.
  mustReach: (puzzle, board) => {
    const reached = reachable(puzzle, board)
    const stranded = board.cells.flatMap((state, cell) => (state === UNKNOWN && !reached.has(cell) ? [cell] : []))
    if (stranded.length)
      return [
        {
          technique: "mustReach" as const,
          variant: "unreachable",
          cells: stranded,
          lines: [],
          params: {},
          decisions: stranded.map(cell => ({ kind: "cell" as const, cell, to: "dry" as const })),
        },
      ]
    return board.cells.flatMap((state, cell) => {
      if (state !== UNKNOWN) return []
      const without = reachable(puzzle, board, cell)
      const cut = !without.has(puzzle.outlet.cell) || board.cells.some((other, at) => other === DUG && !without.has(at))
      if (!cut) return []
      return [
        {
          technique: "mustReach" as const,
          variant: "through",
          cells: [cell],
          lines: [],
          params: {},
          decisions: [{ kind: "cell" as const, cell, to: "dug" as const }],
        },
      ]
    })
  },

  // Dig this square and follow the channel as far as it is forced: a line ends up owing more than its count.
  overspend: (puzzle, board) =>
    board.cells.flatMap((state, cell) => {
      if (state !== UNKNOWN) return []
      const trial = cloneBoard(board)
      setCell(puzzle, trial, cell, DUG)
      propagate(puzzle, trial, ["continue"], false)
      const over = lines(puzzle.size).find(line => {
        const { count, dug } = lineState(puzzle, trial, line)
        return dug > count
      })
      if (over === undefined) return []
      return [
        {
          technique: "overspend" as const,
          cells: [
            cell,
            ...lineCells(puzzle.size, over).filter(
              at => at !== cell && trial.cells[at] === DUG && board.cells[at] !== DUG
            ),
          ],
          lines: [over],
          params: { count: lineCount(puzzle, over) },
          decisions: [{ kind: "cell" as const, cell, to: "dry" as const }],
        },
      ]
    }),
}

const MAX_PASSES = 4000

type Propagation = { steps: CanalStep[]; broken: boolean }

const propagate = (
  puzzle: CanalPuzzleData,
  board: CanalBoard,
  allowed: readonly DemandId[],
  checked = true
): Propagation => {
  const steps: CanalStep[] = []
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    if (board.broken || (checked && contradicts(puzzle, board))) return { steps, broken: true }
    let harvest: CanalStep[] | undefined
    for (const technique of allowed) {
      const found = IMPLEMENTATIONS[technique](puzzle, board)
      if (found.length) {
        harvest = found
        break
      }
    }
    if (!harvest) break
    for (const step of harvest) {
      const live = step.decisions.filter(decision => stillChanges(board, decision))
      if (!live.length) continue
      for (const decision of live) applyDecision(puzzle, board, decision)
      steps.push(step)
    }
  }
  return { steps, broken: board.broken || (checked && contradicts(puzzle, board)) }
}

/** The cheapest technique that decides something on this board, or undefined when nothing is forced. */
export const nextCanalStep = (
  puzzle: CanalPuzzleData,
  board: CanalBoard,
  allowed: readonly DemandId[] = TECHNIQUES
): CanalStep | undefined => {
  for (const technique of allowed) {
    const steps = IMPLEMENTATIONS[technique](puzzle, board)
    const live = steps.find(step => step.decisions.some(decision => stillChanges(board, decision)))
    if (live) return live
  }
  return undefined
}

/** Every square decided and every dug one carrying the channel both ways. */
export const isSettled = (puzzle: CanalPuzzleData, board: CanalBoard): boolean =>
  board.cells.every((state, cell) => state === DRY || (state === DUG && carried(puzzle, board, cell) === 2))

export type CanalSolveResult = {
  board: CanalBoard
  settled: boolean
  steps: CanalStep[]
  /** The highest rung of the ladder the solve reached for. */
  deepest?: DemandId
}

export const solveCanalByTechniques = (
  puzzle: CanalPuzzleData,
  allowed: readonly DemandId[] = TECHNIQUES,
  /** Off only where the board is known to hold a channel, so a sound ladder cannot break it: thinning. */
  checked = true
): CanalSolveResult => {
  const board = createCanalBoard(puzzle, puzzle.given)
  const { steps, broken } = propagate(puzzle, board, allowed, checked)
  return {
    board,
    settled: !broken && isSettled(puzzle, board),
    steps,
    deepest: steps.reduce<DemandId | undefined>(
      (deepest, step) => (!deepest || demandRank(step.technique) > demandRank(deepest) ? step.technique : deepest),
      undefined
    ),
  }
}

/** The edges a settled board carries. */
export const carriedEdges = (board: CanalBoard): number[] =>
  board.edges.flatMap((state, edge) => (state === ON ? [edge] : []))

/** Every row then every column count a channel through these cells shows. */
export const readCounts = (size: number, path: readonly number[]) => ({
  rows: Array.from({ length: size }, (_, row) => path.filter(cell => rowOf(size, cell) === row).length),
  cols: Array.from({ length: size }, (_, col) => path.filter(cell => colOf(size, cell) === col).length),
})

// The rules a branch search prunes with: each reads one line or one square, so each is plainly true of every
// channel, which is what keeps the count independent of the ladder above them.
const PRUNE: readonly DemandId[] = ["lineDone", "lineFull", "continue", "deadEnd"]

/**
 * How many channels fit the board, stopping at `limit`. It branches on every square and every edge, using only the
 * plainest rules to prune and checking a finished board against the rules themselves.
 */
export const countCanalSolutions = (puzzle: CanalPuzzleData, limit = 2): number => {
  const search = (board: CanalBoard): number => {
    if (propagate(puzzle, board, PRUNE).broken) return 0
    const cell = board.cells.indexOf(UNKNOWN)
    if (cell >= 0) {
      let found = 0
      for (const to of [DUG, DRY]) {
        const branch = cloneBoard(board)
        setCell(puzzle, branch, cell, to)
        found += search(branch)
        if (found >= limit) break
      }
      return found
    }
    const edge = board.edges.indexOf(UNKNOWN)
    if (edge >= 0) {
      let found = 0
      for (const to of [ON, OFF]) {
        const branch = cloneBoard(board)
        setEdge(puzzle, branch, edge, to)
        found += search(branch)
        if (found >= limit) break
      }
      return found
    }
    return isSettled(puzzle, board) && !contradicts(puzzle, board) && isOnePath(puzzle, board) ? 1 : 0
  }
  return search(createCanalBoard(puzzle, puzzle.given))
}

/** Whether the carried edges are one channel from the river to the field. */
const isOnePath = (puzzle: CanalPuzzleData, board: CanalBoard): boolean => {
  const piece = pieces(puzzle, board)
  const whole = piece[puzzle.inlet.cell]
  return (
    whole === piece[puzzle.outlet.cell] && board.cells.every((state, cell) => state !== DUG || piece[cell] === whole)
  )
}

export { cloneBoard as cloneCanalBoard }
