// The deduction system behind both generation and hints, per docs/game-design/PUZZLE_FAMILIES.md (Pyramids, seen from the edge)
// (its technique ladder). A Latin square of pyramid heights, read from the edge: a clue says how many
// pyramids a traveller standing at that end of the line can see, a taller one hiding every lower one
// behind it.

/**
 * The ladder as a tier asks for it: edge one → edge full → sight limit → last-one → opposite pair → case
 * split. A tier's cap is a prefix of this list.
 */
export const DEMANDS = ["edgeOne", "edgeFull", "sightLimit", "lastOne", "oppositePair", "caseSplit"] as const

export type DemandId = (typeof DEMANDS)[number]

/**
 * The order the solver TRIES them in, which is not the ladder: placements come before eliminations, so the
 * cheap "nothing else fits here" is said before a sight limit the player no longer needs.
 */
export const TECHNIQUES = [
  "edgeOne",
  "edgeFull",
  "nakedSingle",
  "hiddenSingle",
  "sightLimit",
  "oppositePair",
  "caseSplit",
] as const

export type TechniqueId = (typeof TECHNIQUES)[number]

const DEMAND_OF: Record<TechniqueId, DemandId> = {
  edgeOne: "edgeOne",
  edgeFull: "edgeFull",
  nakedSingle: "lastOne",
  hiddenSingle: "lastOne",
  sightLimit: "sightLimit",
  oppositePair: "oppositePair",
  caseSplit: "caseSplit",
}

export const demandOf = (technique: TechniqueId): DemandId => DEMAND_OF[technique]

export const demandRank = (demand: DemandId): number => DEMANDS.indexOf(demand)

/** Every technique a tier capped at `demand` may spend, in the order the solver tries them. */
export const techniquesFor = (demand: DemandId): TechniqueId[] =>
  TECHNIQUES.filter(technique => demandRank(demandOf(technique)) <= demandRank(demand))

export type PyramidsSide = "top" | "bottom" | "left" | "right"

export const SIDES: readonly PyramidsSide[] = ["top", "bottom", "left", "right"]

/** The count seen from each end of every line; undefined where the edge says nothing. Indexed by column
 * for top/bottom and by row for left/right. */
export type PyramidsClues = Record<PyramidsSide, (number | undefined)[]>

export type PyramidsPuzzleData = {
  size: number
  /** Heights the board starts with; undefined where the player builds. */
  givens: (number | undefined)[][]
  clues: PyramidsClues
}

export type PyramidsCellRef = { row: number; col: number }

export type PyramidsClueRef = { side: PyramidsSide; index: number }

export type PyramidsValues = (number | undefined)[][]

export type PyramidsNotes = number[][][]

export type PyramidsDecision =
  | { kind: "place"; row: number; col: number; value: number }
  | { kind: "eliminate"; row: number; col: number; values: number[] }

export type PyramidsStep = {
  technique: TechniqueId
  /** Which reading of the technique fired — each one is a different sentence to the player. */
  variant?: string
  /** The squares the reason talks about, the decided one first. */
  cells: PyramidsCellRef[]
  /** The edge numbers the reason reads. */
  clues: PyramidsClueRef[]
  params: { value?: number; clue?: number; bound?: number; other?: number }
  decisions: PyramidsDecision[]
}

export type PyramidsBoard = {
  size: number
  values: PyramidsValues
  candidates: Set<number>[][]
}

export const pyramidsCellKey = (row: number, col: number): string => `${row},${col}`

export const pyramidsClueKey = (side: PyramidsSide, index: number): string => `${side},${index}`

/** The squares of one line in the order a traveller at `side` meets them. */
export const sightLine = (size: number, side: PyramidsSide, index: number): PyramidsCellRef[] =>
  Array.from({ length: size }, (_, step) => {
    switch (side) {
      case "top":
        return { row: step, col: index }
      case "bottom":
        return { row: size - 1 - step, col: index }
      case "left":
        return { row: index, col: step }
      case "right":
        return { row: index, col: size - 1 - step }
    }
  })

/** How many of these heights a traveller at the start of the list sees. */
export const visibleCount = (heights: readonly number[]): number => {
  let tallest = 0
  let seen = 0
  for (const height of heights)
    if (height > tallest) {
      tallest = height
      seen++
    }
  return seen
}

const OPPOSITE: Record<PyramidsSide, PyramidsSide> = { top: "bottom", bottom: "top", left: "right", right: "left" }

const range = (size: number): number[] => Array.from({ length: size }, (_, i) => i + 1)

/**
 * The starting point for every deduction: each empty square may hold any height its row and column do not
 * already show. The player's notes narrow it where they wrote some; notes that leave nothing are ignored
 * rather than trusted, so a slip of the pencil never makes a board undecidable.
 */
export const createPyramidsBoard = (
  puzzle: PyramidsPuzzleData,
  values: PyramidsValues,
  notes?: PyramidsNotes
): PyramidsBoard => {
  const { size } = puzzle
  const candidates = values.map((cells, row) =>
    cells.map((value, col) => {
      if (value !== undefined) return new Set<number>()
      const taken = new Set<number>()
      for (let i = 0; i < size; i++) {
        const inRow = values[row][i]
        const inCol = values[i][col]
        if (inRow !== undefined) taken.add(inRow)
        if (inCol !== undefined) taken.add(inCol)
      }
      const open = range(size).filter(candidate => !taken.has(candidate))
      const written = notes?.[row]?.[col]
      const narrowed = written?.length ? open.filter(candidate => written.includes(candidate)) : open
      return new Set(narrowed.length ? narrowed : open)
    })
  )
  return { size, values: values.map(cells => [...cells]), candidates }
}

const cloneBoard = (board: PyramidsBoard): PyramidsBoard => ({
  size: board.size,
  values: board.values.map(cells => [...cells]),
  candidates: board.candidates.map(cells => cells.map(set => new Set(set))),
})

const applyDecision = (board: PyramidsBoard, decision: PyramidsDecision) => {
  if (decision.kind === "eliminate") {
    for (const value of decision.values) board.candidates[decision.row][decision.col].delete(value)
    return
  }
  board.values[decision.row][decision.col] = decision.value
  board.candidates[decision.row][decision.col] = new Set()
  for (let i = 0; i < board.size; i++) {
    board.candidates[decision.row][i].delete(decision.value)
    board.candidates[i][decision.col].delete(decision.value)
  }
}

const stillChanges = (board: PyramidsBoard, decision: PyramidsDecision): boolean =>
  decision.kind === "place"
    ? board.values[decision.row][decision.col] === undefined
    : decision.values.some(value => board.candidates[decision.row][decision.col].has(value))

/** A placement onto a square that cannot take it: the board under it is already wrong. */
const breaks = (board: PyramidsBoard, decision: PyramidsDecision): boolean =>
  decision.kind === "place" &&
  board.values[decision.row][decision.col] === undefined &&
  !board.candidates[decision.row][decision.col].has(decision.value)

const eliminate = (board: PyramidsBoard, cell: PyramidsCellRef, values: number[]): PyramidsDecision[] => {
  const live = values.filter(value => board.candidates[cell.row][cell.col].has(value))
  return live.length ? [{ kind: "eliminate", row: cell.row, col: cell.col, values: live }] : []
}

const possible = (board: PyramidsBoard, cell: PyramidsCellRef): number[] => {
  const value = board.values[cell.row][cell.col]
  return value !== undefined ? [value] : [...board.candidates[cell.row][cell.col]]
}

type Clued = { side: PyramidsSide; index: number; clue: number; cells: PyramidsCellRef[] }

const cluedLines = (puzzle: PyramidsPuzzleData): Clued[] =>
  SIDES.flatMap(side =>
    puzzle.clues[side].flatMap((clue, index) =>
      clue === undefined ? [] : [{ side, index, clue, cells: sightLine(puzzle.size, side, index) }]
    )
  )

/**
 * Every filling of one line that its squares still allow and that both its edge numbers accept (either may
 * be absent). The line is at most six long, so a walk over its orders is cheap enough to run inside a hint.
 * `cells` run from the `near` end.
 */
const lineFillings = (
  board: PyramidsBoard,
  cells: PyramidsCellRef[],
  near: number | undefined,
  far: number | undefined
): number[][] => {
  const options = cells.map(cell => possible(board, cell))
  const found: number[][] = []
  const picked: number[] = []
  const used = new Set<number>()
  const walk = (at: number, tallest: number, seen: number) => {
    if (near !== undefined && seen > near) return
    if (at === cells.length) {
      if (near !== undefined && seen !== near) return
      if (far !== undefined && visibleCount([...picked].reverse()) !== far) return
      found.push([...picked])
      return
    }
    for (const value of options[at]) {
      if (used.has(value)) continue
      used.add(value)
      picked.push(value)
      walk(at + 1, Math.max(tallest, value), value > tallest ? seen + 1 : seen)
      picked.pop()
      used.delete(value)
    }
  }
  walk(0, 0, 0)
  return found
}

type Technique = (puzzle: PyramidsPuzzleData, board: PyramidsBoard) => PyramidsStep[]

const IMPLEMENTATIONS: Record<TechniqueId, Technique> = {
  // A one on the edge: the first pyramid hides all the rest, so it is the tallest.
  edgeOne: (puzzle, board) =>
    cluedLines(puzzle).flatMap(({ side, index, clue, cells }) => {
      const first = cells[0]
      if (clue !== 1 || board.values[first.row][first.col] !== undefined) return []
      return [
        {
          technique: "edgeOne" as const,
          cells: [first],
          clues: [{ side, index }],
          params: { value: puzzle.size, clue },
          decisions: [{ kind: "place" as const, row: first.row, col: first.col, value: puzzle.size }],
        },
      ]
    }),

  // The whole line in view: nothing hides anything, so it rises one step at a time.
  edgeFull: (puzzle, board) =>
    cluedLines(puzzle).flatMap(({ side, index, clue, cells }) => {
      if (clue !== puzzle.size) return []
      const open = cells.flatMap((cell, step) =>
        board.values[cell.row][cell.col] === undefined
          ? [{ kind: "place" as const, row: cell.row, col: cell.col, value: step + 1 }]
          : []
      )
      if (!open.length) return []
      return [
        {
          technique: "edgeFull" as const,
          cells: open.map(({ row, col }) => ({ row, col })),
          clues: [{ side, index }],
          params: { clue },
          decisions: open,
        },
      ]
    }),

  // Nothing else fits: the row and the column have used up every other height.
  nakedSingle: (_puzzle, board) =>
    board.values.flatMap((cells, row) =>
      cells.flatMap((value, col) => {
        if (value !== undefined || board.candidates[row][col].size !== 1) return []
        const only = [...board.candidates[row][col]][0]
        return [
          {
            technique: "nakedSingle" as const,
            cells: [{ row, col }],
            clues: [],
            params: { value: only },
            decisions: [{ kind: "place" as const, row, col, value: only }],
          },
        ]
      })
    ),

  // A height with only one square left in its row or column.
  hiddenSingle: (puzzle, board) =>
    (["row", "col"] as const).flatMap(kind =>
      Array.from({ length: puzzle.size }, (_, index) =>
        Array.from({ length: puzzle.size }, (_, i) =>
          kind === "row" ? { row: index, col: i } : { row: i, col: index }
        )
      ).flatMap(line => {
        const placed = new Set(line.map(cell => board.values[cell.row][cell.col]))
        return range(puzzle.size).flatMap(value => {
          if (placed.has(value)) return []
          const hosts = line.filter(cell => board.candidates[cell.row][cell.col].has(value))
          if (hosts.length !== 1) return []
          return [
            {
              technique: "hiddenSingle" as const,
              variant: kind,
              cells: [hosts[0]],
              clues: [],
              params: { value },
              decisions: [{ kind: "place" as const, row: hosts[0].row, col: hosts[0].col, value }],
            },
          ]
        })
      })
    ),

  // Seeing c pyramids needs c-1 lower ones in front of the tallest seen, so a square d steps in can be no
  // taller than size - c + 1 + d.
  sightLimit: (puzzle, board) =>
    cluedLines(puzzle).flatMap(({ side, index, clue, cells }) => {
      if (clue < 2 || clue >= puzzle.size) return []
      return cells.flatMap((cell, step) => {
        const bound = puzzle.size - clue + 1 + step
        if (bound >= puzzle.size) return []
        const decisions = eliminate(
          board,
          cell,
          range(puzzle.size).filter(value => value > bound)
        )
        if (!decisions.length) return []
        return [
          {
            technique: "sightLimit" as const,
            cells: [cell],
            clues: [{ side, index }],
            params: { clue, bound },
            decisions,
          },
        ]
      })
    }),

  // Both ends of one line read together: a height that no filling satisfying both numbers puts here.
  oppositePair: (puzzle, board) =>
    cluedLines(puzzle).flatMap(({ side, index, clue, cells }) => {
      // Each line once, from the end that sorts first.
      if (side === "bottom" || side === "right") return []
      const other = puzzle.clues[OPPOSITE[side]][index]
      if (other === undefined) return []
      const fillings = lineFillings(board, cells, clue, other)
      return cells.flatMap((cell, step) => {
        if (board.values[cell.row][cell.col] !== undefined) return []
        const allowed = new Set(fillings.map(filling => filling[step]))
        const decisions = eliminate(
          board,
          cell,
          [...board.candidates[cell.row][cell.col]].filter(value => !allowed.has(value))
        )
        if (!decisions.length) return []
        return [
          {
            technique: "oppositePair" as const,
            cells: [cell],
            clues: [
              { side, index },
              { side: OPPOSITE[side], index },
            ],
            params: {
              clue,
              other,
              value: decisions[0].kind === "eliminate" ? decisions[0].values[0] : undefined,
            },
            decisions,
          },
        ]
      })
    }),

  // Try one of a square's two heights; if everything gentler then breaks the board, it is the other.
  caseSplit: (puzzle, board) => {
    const gentler = TECHNIQUES.filter(technique => technique !== "caseSplit")
    for (let row = 0; row < puzzle.size; row++)
      for (let col = 0; col < puzzle.size; col++) {
        if (board.values[row][col] !== undefined || board.candidates[row][col].size !== 2) continue
        for (const value of [...board.candidates[row][col]].sort((a, b) => a - b)) {
          const trial = cloneBoard(board)
          applyDecision(trial, { kind: "place", row, col, value })
          if (!propagate(puzzle, trial, gentler).broken) continue
          const other = [...board.candidates[row][col]].find(candidate => candidate !== value)
          return [
            {
              technique: "caseSplit" as const,
              cells: [{ row, col }],
              clues: [],
              params: { value, other },
              decisions: [{ kind: "eliminate" as const, row, col, values: [value] }],
            },
          ]
        }
      }
    return []
  },
}

/** Whether the board already contradicts itself: a square with nothing left, or a clued line nothing fits. */
const contradicts = (puzzle: PyramidsPuzzleData, board: PyramidsBoard): boolean => {
  for (let row = 0; row < puzzle.size; row++)
    for (let col = 0; col < puzzle.size; col++)
      if (board.values[row][col] === undefined && board.candidates[row][col].size === 0) return true
  for (const { side, index, clue, cells } of cluedLines(puzzle)) {
    if (side === "bottom" || side === "right") {
      // Read with its partner from the other end, unless that end is bare.
      if (puzzle.clues[OPPOSITE[side]][index] !== undefined) continue
      if (!lineFillings(board, cells, clue, undefined).length) return true
      continue
    }
    if (!lineFillings(board, cells, clue, puzzle.clues[OPPOSITE[side]][index]).length) return true
  }
  return false
}

const MAX_PASSES = 2000

type Propagation = { steps: PyramidsStep[]; broken: boolean }

const propagate = (puzzle: PyramidsPuzzleData, board: PyramidsBoard, allowed: readonly TechniqueId[]): Propagation => {
  const steps: PyramidsStep[] = []
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    if (contradicts(puzzle, board)) return { steps, broken: true }
    let harvest: PyramidsStep[] | undefined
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
      if (live.some(decision => breaks(board, decision))) return { steps, broken: true }
      for (const decision of live) applyDecision(board, decision)
      steps.push(step)
    }
  }
  return { steps, broken: contradicts(puzzle, board) }
}

/**
 * The cheapest technique that decides something on this board, or undefined when nothing is forced. Which
 * techniques are allowed comes from the board's own tier, so a hint never reaches past it.
 */
export const nextPyramidsStep = (
  puzzle: PyramidsPuzzleData,
  board: PyramidsBoard,
  allowed: readonly TechniqueId[] = TECHNIQUES
): PyramidsStep | undefined => {
  for (const technique of allowed) {
    const steps = IMPLEMENTATIONS[technique](puzzle, board)
    if (steps.length) return steps[0]
  }
  return undefined
}

export type PyramidsSolveResult = {
  values: PyramidsValues
  /** Every square decided by deduction alone. */
  settled: boolean
  steps: PyramidsStep[]
  /** The highest rung of the ladder the solve reached for. */
  deepest?: DemandId
}

export const solvePyramidsByTechniques = (
  puzzle: PyramidsPuzzleData,
  allowed: readonly TechniqueId[] = TECHNIQUES
): PyramidsSolveResult => {
  const board = createPyramidsBoard(puzzle, puzzle.givens)
  const { steps, broken } = propagate(puzzle, board, allowed)
  return {
    values: board.values,
    settled: !broken && board.values.every(cells => cells.every(value => value !== undefined)),
    steps,
    deepest: steps.reduce<DemandId | undefined>((deepest, step) => {
      const demand = demandOf(step.technique)
      return !deepest || demandRank(demand) > demandRank(deepest) ? demand : deepest
    }, undefined),
  }
}

/** Every edge number this filled board shows, read straight off it. */
export const readClues = (solution: number[][]): PyramidsClues => {
  const size = solution.length
  const read = (side: PyramidsSide) =>
    Array.from({ length: size }, (_, index) =>
      visibleCount(sightLine(size, side, index).map(cell => solution[cell.row][cell.col]))
    )
  return { top: read("top"), bottom: read("bottom"), left: read("left"), right: read("right") }
}

/**
 * How many answers the board has, stopping at `limit`. Independent of the ladder's soundness in the sense
 * that matters: it branches on every height a square could take, using the techniques only to prune.
 */
export const countPyramidsSolutions = (puzzle: PyramidsPuzzleData, limit = 2): number => {
  const prune = TECHNIQUES.filter(technique => technique !== "caseSplit")
  const search = (board: PyramidsBoard): number => {
    if (propagate(puzzle, board, prune).broken) return 0
    let pick: PyramidsCellRef | undefined
    for (let row = 0; row < puzzle.size; row++)
      for (let col = 0; col < puzzle.size; col++)
        if (
          board.values[row][col] === undefined &&
          (!pick || board.candidates[row][col].size < board.candidates[pick.row][pick.col].size)
        )
          pick = { row, col }
    if (!pick) {
      const clues = readClues(board.values as number[][])
      return SIDES.every(side => puzzle.clues[side].every((clue, i) => clue === undefined || clue === clues[side][i]))
        ? 1
        : 0
    }
    let found = 0
    for (const value of [...board.candidates[pick.row][pick.col]]) {
      const branch = cloneBoard(board)
      applyDecision(branch, { kind: "place", row: pick.row, col: pick.col, value })
      found += search(branch)
      if (found >= limit) break
    }
    return found
  }
  return search(createPyramidsBoard(puzzle, puzzle.givens))
}

export type PyramidsMistake = PyramidsCellRef & { kind: "value" | "note" }

/** The first thing on the board that contradicts the answer: every technique reasons from what is written. */
export const firstPyramidsMistake = (
  values: PyramidsValues,
  notes: PyramidsNotes,
  solution: number[][]
): PyramidsMistake | undefined => {
  for (let row = 0; row < solution.length; row++)
    for (let col = 0; col < solution.length; col++) {
      const value = values[row][col]
      if (value !== undefined && value !== solution[row][col]) return { row, col, kind: "value" }
    }
  for (let row = 0; row < solution.length; row++)
    for (let col = 0; col < solution.length; col++) {
      const written = notes[row][col]
      if (values[row][col] === undefined && written.length && !written.includes(solution[row][col]))
        return { row, col, kind: "note" }
    }
  return undefined
}
