import { mulberry32, shuffle } from "@/game/random"

// Generation probe for paths (docs/game-design/puzzles/paths.md): no UI, no registration. Square tiles fill an
// irregular courtyard. Every tile is open on all four sides and differs only in which sides join inside it, so
// a path never ends inside the courtyard; loose ends exist only at the rim. Figures stand at rim openings and
// on a shrine; the challenge names groups that must share one network and pairs of groups never joined.

export const PATH_RUNGS = ["stock", "apart", "connect", "trial"] as const
export type PathRung = (typeof PATH_RUNGS)[number]

/** Sides of a square, clockwise from the top. */
const SIDES = 4
const opposite = (side: number) => (side + 2) % SIDES

/**
 * The tile set: each tile splits its four open sides into joined strands, and no side is ever alone (no stubs), so
 * a path only ends at the rim. These three are every such split of four sides there is.
 */
export const TILES = {
  crossroads: [[0, 1, 2, 3]],
  bridge: [
    [0, 2],
    [1, 3],
  ],
  hairpins: [
    [0, 1],
    [2, 3],
  ],
} as const satisfies Record<string, readonly (readonly number[])[]>
export type TileKind = keyof typeof TILES

export type Placement = { kind: TileKind; strands: number[][] }

const rotate = (strands: readonly (readonly number[])[], turns: number) =>
  strands.map(strand => strand.map(side => (side + turns) % SIDES).sort((a, b) => a - b))

/** The distinct ways a tile can lie: hairpins have two, a bridge one. */
export const placementsOf = (kind: TileKind): Placement[] => {
  const seen = new Set<string>()
  return [0, 1, 2, 3].flatMap(turns => {
    const strands = rotate(TILES[kind], turns).sort((a, b) => a[0] - b[0])
    const key = JSON.stringify(strands)
    if (seen.has(key)) return []
    seen.add(key)
    return [{ kind, strands }]
  })
}

export type PathBoard = {
  width: number
  height: number
  /** False on pillars and outside the courtyard's shape. */
  live: boolean[]
  /** A shrine cell: the sides its figure's path leaves by; its other sides are stubs. */
  shrine?: { cell: number; sides: number[] }
  /** Tiles already lying in the courtyard, fixed. */
  fixed: (Placement | undefined)[]
  /** The tiles the player holds, one per open cell. */
  hand: TileKind[]
  /** Where each figure stands: a rim side of a cell, as `cell * 4 + side`, or the shrine. */
  figures: number[]
  /** Outer roads, each joining two rim sides. */
  roads: [number, number][]
  /** Each group's figures must share one network. A one-figure group only exists to be named in `apart`. */
  groups: number[][]
  /** Pairs of group indexes that must never join. */
  apart: [number, number][]
}

const neighbourOf = (board: PathBoard, cell: number, side: number) => {
  const x = (cell % board.width) + [0, 1, 0, -1][side]
  const y = Math.floor(cell / board.width) + [-1, 0, 1, 0][side]
  if (x < 0 || y < 0 || x >= board.width || y >= board.height) return -1
  const at = y * board.width + x
  return board.live[at] ? at : -1
}

/** Rim sides that face open air rather than a pillar: where figures and roads can stand. */
export const rimSides = (board: PathBoard) =>
  board.live.flatMap((live, cell) => {
    if (!live) return []
    return [0, 1, 2, 3].flatMap(side => {
      if (neighbourOf(board, cell, side) >= 0) return []
      const x = (cell % board.width) + [0, 1, 0, -1][side]
      const y = Math.floor(cell / board.width) + [-1, 0, 1, 0][side]
      const inside = x >= 0 && y >= 0 && x < board.width && y < board.height
      return inside && !isRim(board, y * board.width + x) ? [] : [cell * SIDES + side]
    })
  })

/** Whether a dead square reaches the outside of the bounding box through other dead squares (else it is a pillar). */
const isRim = (board: PathBoard, start: number) => {
  const seen = new Set([start])
  const queue = [start]
  while (queue.length) {
    const at = queue.pop()!
    const x = at % board.width
    const y = Math.floor(at / board.width)
    if (x === 0 || y === 0 || x === board.width - 1 || y === board.height - 1) return true
    for (const next of [at - board.width, at + board.width, x > 0 ? at - 1 : -1, x < board.width - 1 ? at + 1 : -1])
      if (next >= 0 && !board.live[next] && !seen.has(next)) {
        seen.add(next)
        queue.push(next)
      }
  }
  return false
}

type Lay = (Placement | undefined)[]

/**
 * Which side ends join, as a union–find over `cell * 4 + side`. Neighbouring sides always meet, since every side
 * is open. A cell in `wild` joins all four of its sides: the most any tile could join.
 */
const networks = (board: PathBoard, lay: Lay, wild: readonly number[] = []) => {
  const parent = Array.from({ length: board.live.length * SIDES }, (_, at) => at)
  const find = (at: number): number => (parent[at] === at ? at : (parent[at] = find(parent[at])))
  const join = (a: number, b: number) => (parent[find(a)] = find(b))
  const strand = (cell: number, sides: readonly number[]) => {
    for (const side of sides) join(cell * SIDES + sides[0], cell * SIDES + side)
  }
  lay.forEach((placement, cell) => placement?.strands.forEach(sides => strand(cell, sides)))
  for (const cell of wild) strand(cell, [0, 1, 2, 3])
  if (board.shrine) strand(board.shrine.cell, board.shrine.sides)
  board.live.forEach((live, cell) => {
    if (!live) return
    for (const side of [1, 2]) {
      const next = neighbourOf(board, cell, side)
      if (next >= 0) join(cell * SIDES + side, next * SIDES + opposite(side))
    }
  })
  for (const [a, b] of board.roads) join(a, b)
  return find
}

const groupsJoined = (board: PathBoard, find: (at: number) => number) =>
  board.groups.every(group => group.every(figure => find(figure) === find(group[0])))

const apartKept = (board: PathBoard, find: (at: number) => number) =>
  board.apart.every(([a, b]) => find(board.groups[a][0]) !== find(board.groups[b][0]))

/** Whether a full lay keeps every group joined and every apart pair separate. */
export const challengeHolds = (board: PathBoard, lay: Lay) => {
  const find = networks(board, lay)
  return groupsJoined(board, find) && apartKept(board, find)
}

/** The open cells, in reading order: the ones the hand fills. */
export const openCells = (board: PathBoard) =>
  board.live.flatMap((live, cell) => (live && board.shrine?.cell !== cell && !board.fixed[cell] ? [cell] : []))

/**
 * Every lay of the hand that meets the challenge, counted up to `limit`, by plain search. A partial lay is cut
 * off once it has joined an apart pair (joins only grow) or a group cannot join even with every empty cell a
 * crossroads.
 */
export const countLays = (board: PathBoard, limit = 2) => {
  const cells = openCells(board)
  const left = new Map<TileKind, number>()
  for (const kind of board.hand) left.set(kind, (left.get(kind) ?? 0) + 1)
  const lay: Lay = [...board.fixed]
  let found = 0
  const walk = (index: number) => {
    if (found >= limit) return
    if (!apartKept(board, networks(board, lay))) return
    if (!groupsJoined(board, networks(board, lay, cells.slice(index)))) return
    if (index === cells.length) {
      found++
      return
    }
    const cell = cells[index]
    for (const [kind, count] of left) {
      if (!count) continue
      left.set(kind, count - 1)
      for (const placement of placementsOf(kind)) {
        lay[cell] = placement
        walk(index + 1)
      }
      lay[cell] = undefined
      left.set(kind, count)
    }
  }
  walk(0)
  return found
}

export type PathStep = { rung: PathRung; cell: number; removed: number }

type Options = Placement[][]

const decided = (options: Options, cells: number[], lay: Lay) => {
  const out: Lay = [...lay]
  cells.forEach((cell, index) => {
    if (options[index].length === 1) out[cell] = options[index][0]
  })
  return out
}

/** An upper bound on joining: every undecided cell joins whatever any of its options could join. */
const optimistic = (board: PathBoard, options: Options, cells: number[], lay: Lay) => {
  const loose: Lay = [...lay]
  const find = networks(board, loose)
  const parent = new Map<number, number>()
  const root = (at: number): number => {
    const up = parent.get(at) ?? at
    return up === at ? at : root(up)
  }
  const join = (a: number, b: number) => parent.set(root(find(a)), root(find(b)))
  cells.forEach((cell, index) => {
    if (options[index].length === 1) return
    for (const placement of options[index])
      for (const strand of placement.strands)
        for (const side of strand) join(cell * SIDES + strand[0], cell * SIDES + side)
  })
  return (at: number) => root(find(at))
}

const stockRung = (board: PathBoard, options: Options, cells: number[]): PathStep | undefined => {
  for (const kind of new Set(board.hand)) {
    const held = board.hand.filter(at => at === kind).length
    const sure = options.filter(list => list.length && list.every(placement => placement.kind === kind)).length
    const could = options.filter(list => list.some(placement => placement.kind === kind)).length
    for (const [index, cell] of cells.entries()) {
      const list = options[index]
      if (list.every(placement => placement.kind === kind) || !list.some(placement => placement.kind === kind)) continue
      // All of this kind spoken for elsewhere: this cell takes none. As many cells can take it as are held: this one must.
      const keep =
        sure === held
          ? list.filter(placement => placement.kind !== kind)
          : could === held
            ? list.filter(placement => placement.kind === kind)
            : list
      if (keep.length < list.length) {
        options[index] = keep
        return { rung: "stock", cell, removed: list.length - keep.length }
      }
    }
  }
  return undefined
}

const strike = (
  rung: PathRung,
  options: Options,
  cells: number[],
  keeps: (index: number, placement: Placement) => boolean
) => {
  for (const [index, cell] of cells.entries()) {
    if (options[index].length < 2) continue
    const keep = options[index].filter(placement => keeps(index, placement))
    if (keep.length < options[index].length) {
      const removed = options[index].length - keep.length
      options[index] = keep
      return { rung, cell, removed }
    }
  }
  return undefined
}

/** Strike options that would, together with what is already settled, join two groups kept apart. */
const apartRung = (board: PathBoard, options: Options, cells: number[]) =>
  strike("apart", options, cells, (index, placement) => {
    const trial = decided(options, cells, board.fixed)
    trial[cells[index]] = placement
    return apartKept(board, networks(board, trial))
  })

/** Strike options that would leave some group unable to join, however the rest is laid. */
const connectRung = (board: PathBoard, options: Options, cells: number[]) =>
  strike("connect", options, cells, (index, placement) => {
    const trial = options.map((list, at) => (at === index ? [placement] : list))
    return groupsJoined(board, optimistic(board, trial, cells, decided(trial, cells, board.fixed)))
  })

const brokenOptions = (board: PathBoard, options: Options, cells: number[]) => {
  if (options.some(list => !list.length)) return true
  for (const kind of new Set(board.hand)) {
    const held = board.hand.filter(at => at === kind).length
    if (options.filter(list => list.every(placement => placement.kind === kind)).length > held) return true
  }
  if (options.every(list => list.length === 1)) return !challengeHolds(board, decided(options, cells, board.fixed))
  return false
}

const cheapStep = (board: PathBoard, options: Options, cells: number[], rank: number) =>
  stockRung(board, options, cells) ??
  (rank >= 1 ? apartRung(board, options, cells) : undefined) ??
  (rank >= 2 ? connectRung(board, options, cells) : undefined)

/** Lay one option and run the cheaper rungs; an option that breaks the board is struck. */
const trialRung = (board: PathBoard, options: Options, cells: number[]) =>
  strike("trial", options, cells, (index, placement) => {
    const trial = options.map((list, at) => (at === index ? [placement] : [...list]))
    for (;;) {
      if (brokenOptions(board, trial, cells)) return false
      if (!cheapStep(board, trial, cells, 2)) return true
    }
  })

export const solvePaths = (board: PathBoard, cap: PathRung = "trial") => {
  const rank = PATH_RUNGS.indexOf(cap)
  const cells = openCells(board)
  const kinds = [...new Set(board.hand)]
  const options: Options = cells.map(() => kinds.flatMap(placementsOf))
  const steps: PathStep[] = []
  for (;;) {
    if (brokenOptions(board, options, cells)) return { solved: false, steps }
    if (options.every(list => list.length === 1))
      return { solved: true, steps, lay: decided(options, cells, board.fixed) }
    const step = cheapStep(board, options, cells, rank) ?? (rank >= 3 ? trialRung(board, options, cells) : undefined)
    if (!step) return { solved: false, steps }
    steps.push(step)
  }
}

/** The challenge as statements: one per group of two or more figures, one per apart pair. */
export const statements = (board: PathBoard) =>
  board.groups.filter(group => group.length > 1).length + board.apart.length

export type Shape = "rect" | "ell" | "plus"

export type PathOptions = {
  shape: Shape
  width: number
  height: number
  /** Dead squares scattered inside the shape. */
  pillars: number
  shrine: boolean
  roads: number
  /** Share of the free rim sides a figure stands at. */
  figureShare: number
  /** The most tiles left in the hand; generation stops thinning there. */
  hand: number
  /** The fewest tiles a board may hand over; a board that keeps more in place is redrawn. */
  minHand: number
  cap: PathRung
  /** Redraw a board whose solve never uses the apart rung. */
  requiresApart?: boolean
  /** Redraw a board whose irreducible challenge needs more statements than this. */
  maxStatements?: number
  /** The tile kinds dealt; all of `TILES` when absent. */
  kinds?: TileKind[]
  /** Thin against the plain search instead of the ladder, to see whether the ladder or the board is the limit. */
  thinByOracle?: boolean
}

const courtyard = (random: () => number, { shape, width, height, pillars }: PathOptions) => {
  const live = Array.from({ length: width * height }, (_, cell) => {
    const x = cell % width
    const y = Math.floor(cell / width)
    if (shape === "ell") return x < Math.ceil(width / 2) || y >= Math.floor(height / 2)
    if (shape === "plus") return !((x === 0 || x === width - 1) && (y === 0 || y === height - 1))
    return true
  })
  const inner = live.flatMap((alive, cell) => {
    const x = cell % width
    const y = Math.floor(cell / width)
    return alive && x > 0 && y > 0 && x < width - 1 && y < height - 1 ? [cell] : []
  })
  for (const cell of shuffle(inner, random).slice(0, pillars)) live[cell] = false
  return live
}

/**
 * Lay random tiles, stand figures at rim sides (and on a shrine), make every network a group and every pair of
 * groups an apart pair, move tiles into the hand while one answer remains, then strike statements one at a time
 * while it still remains, which leaves a grouping where no statement can go.
 */
export const generatePaths = (seed: number, options: PathOptions) => {
  const random = mulberry32(seed)
  const kinds = options.kinds ?? (Object.keys(TILES) as TileKind[])
  for (let attempt = 1; attempt <= 300; attempt++) {
    const live = courtyard(random, options)
    const board: PathBoard = {
      width: options.width,
      height: options.height,
      live,
      fixed: live.map(() => undefined),
      hand: [],
      figures: [],
      roads: [],
      groups: [],
      apart: [],
    }
    const cells = live.flatMap((alive, cell) => (alive ? [cell] : []))
    if (options.shrine) {
      const cell = cells[Math.floor(random() * cells.length)]
      const inward = [0, 1, 2, 3].filter(side => neighbourOf(board, cell, side) >= 0)
      if (inward.length < 2) continue
      const sides = shuffle(inward, random).slice(0, 2 + Math.floor(random() * Math.min(2, inward.length - 1)))
      board.shrine = { cell, sides: sides.sort((a, b) => a - b) }
      board.figures.push(cell * SIDES + sides[0])
    }
    const order = cells.filter(cell => board.shrine?.cell !== cell)
    const lay: Lay = live.map(() => undefined)
    for (const cell of order) {
      const options = placementsOf(kinds[Math.floor(random() * kinds.length)])
      lay[cell] = options[Math.floor(random() * options.length)]
    }
    const rim = shuffle(rimSides(board), random)
    for (let road = 0; road < options.roads && rim.length >= 4; road++) board.roads.push([rim.pop()!, rim.pop()!])
    board.figures.push(...rim.slice(0, Math.max(3, Math.round(rim.length * options.figureShare))))
    const find = networks(board, lay)
    const nets = new Map<number, number[]>()
    for (const figure of board.figures) nets.set(find(figure), [...(nets.get(find(figure)) ?? []), figure])
    board.groups = [...nets.values()]
    if (board.groups.filter(group => group.length > 1).length < 2) continue
    for (let a = 0; a < board.groups.length; a++)
      for (let b = a + 1; b < board.groups.length; b++) board.apart.push([a, b])
    board.fixed = [...lay]

    const unique = () => (options.thinByOracle ? countLays(board) === 1 : solvePaths(board, options.cap).solved)
    for (const cell of shuffle(order, random)) {
      if (board.hand.length >= options.hand) break
      const placement = board.fixed[cell]!
      board.fixed[cell] = undefined
      board.hand.push(placement.kind)
      if (unique()) continue
      board.fixed[cell] = placement
      board.hand.pop()
    }
    if (board.hand.length < options.minHand || !unique()) continue
    // Strike whole statements first: an apart pair, or a group cut back to the one figure an apart pair names.
    const said = shuffle(
      [
        ...board.apart.map(pair => ({ apart: pair })),
        ...board.groups.flatMap((group, index) => (group.length > 1 ? [{ group: index }] : [])),
      ],
      random
    )
    for (const statement of said) {
      if ("apart" in statement) {
        board.apart = board.apart.filter(pair => pair !== statement.apart)
        if (!unique()) board.apart.push(statement.apart)
      } else {
        const full = board.groups[statement.group]
        board.groups[statement.group] = full.slice(0, 1)
        if (!unique()) board.groups[statement.group] = full
      }
    }
    // Then name as few figures as possible inside the groups that stay.
    for (const [index, group] of board.groups.entries())
      for (const figure of shuffle(group.slice(1), random)) {
        if (board.groups[index].length <= 2) break
        board.groups[index] = board.groups[index].filter(at => at !== figure)
        if (!unique()) board.groups[index] = [...board.groups[index], figure]
      }
    if (options.maxStatements !== undefined && statements(board) > options.maxStatements) continue
    if (options.requiresApart && !solvePaths(board, options.cap).steps.some(step => step.rung === "apart")) continue
    return { board, solution: lay, attempts: attempt }
  }
  return undefined
}
