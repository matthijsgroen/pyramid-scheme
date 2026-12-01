import { mulberry32, shuffle } from "@/game/random"

// Generation probe for paths (docs/game-design/puzzles/paths.md): no UI, no registration. Square path tiles
// fill an irregular courtyard; figures stand at its edge openings and at a shrine; a challenge names groups
// that must share one network and pairs of groups kept apart. It answers whether thinned boards stay unique
// and whether the connect/apart rungs, not plain edge fitting, are what solves them.

export const PATH_RUNGS = ["fit", "stock", "apart", "connect", "trial"] as const
export type PathRung = (typeof PATH_RUNGS)[number]

/** Sides of a square, clockwise from the top. */
const SIDES = 4
const opposite = (side: number) => (side + 2) % SIDES

/** Our own tile set: each tile is a list of strands, each strand the sides it joins. */
export const TILES = {
  straight: [[0, 2]],
  bend: [[0, 1]],
  tee: [[0, 1, 2]],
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

/** The distinct ways a tile can lie: a straight has two, a bridge one. */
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

const openMask = (placement: Placement) => placement.strands.flat().reduce((mask, side) => mask | (1 << side), 0)

export type PathBoard = {
  width: number
  height: number
  /** False on pillars and outside the courtyard's shape. */
  live: boolean[]
  /** A shrine cell: its own fixed strand, with a figure standing on it. */
  shrine?: { cell: number; sides: number[] }
  /** Tiles already lying in the courtyard, fixed. */
  fixed: (Placement | undefined)[]
  /** The tiles the player holds, one per open cell. */
  hand: TileKind[]
  /** Where each figure stands: an outer side of a cell, as `cell * 4 + side`, or the shrine. */
  figures: number[]
  /** Outer roads, each joining two outer sides. */
  roads: [number, number][]
  /** Figures that must share one network. */
  groups: number[][]
  /** Pairs of group indexes that must never join. */
  apart: [number, number][]
  ends: Ends
}

/**
 * Where a path may end loose. `closed`: nowhere, every open side meets a path, a figure or a road. `inner`:
 * inside the courtyard sides must meet, but a path may run out over the edge. `open`: anywhere.
 */
export type Ends = "closed" | "inner" | "open"

const outerCache = new WeakMap<PathBoard, Set<number>>()
const isOuter = (board: PathBoard, end: number) => {
  if (!outerCache.has(board)) outerCache.set(board, new Set(outerSides(board)))
  return outerCache.get(board)!.has(end)
}

const neighbourOf = (board: PathBoard, cell: number, side: number) => {
  const x = cell % board.width
  const y = Math.floor(cell / board.width)
  const [nx, ny] = [
    [x, y - 1],
    [x + 1, y],
    [x, y + 1],
    [x - 1, y],
  ][side]
  if (nx < 0 || ny < 0 || nx >= board.width || ny >= board.height) return -1
  const at = ny * board.width + nx
  return board.live[at] ? at : -1
}

/** Outer sides of the courtyard (not facing a pillar inside its bounds): where figures and roads can stand. */
export const outerSides = (board: PathBoard) =>
  board.live.flatMap((live, cell) => {
    if (!live) return []
    return [0, 1, 2, 3].flatMap(side => {
      if (neighbourOf(board, cell, side) >= 0) return []
      const x = cell % board.width
      const y = Math.floor(cell / board.width)
      const [nx, ny] = [
        [x, y - 1],
        [x + 1, y],
        [x, y + 1],
        [x - 1, y],
      ][side]
      const inside = nx >= 0 && ny >= 0 && nx < board.width && ny < board.height
      // A dead square inside the bounds is a pillar when every way out of it is blocked; on the rim it is open air.
      const pillar = inside && !isRim(board, ny * board.width + nx)
      return pillar ? [] : [cell * SIDES + side]
    })
  })

/** Whether a dead square touches the outside of the bounding box through other dead squares. */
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

/** Which side ends are joined, as a union–find over `cell * 4 + side`; undefined cells join nothing. */
const networks = (board: PathBoard, lay: Lay) => {
  const parent = Array.from({ length: board.live.length * SIDES }, (_, at) => at)
  const find = (at: number): number => (parent[at] === at ? at : (parent[at] = find(parent[at])))
  const join = (a: number, b: number) => (parent[find(a)] = find(b))
  lay.forEach((placement, cell) => {
    for (const strand of placement?.strands ?? [])
      for (const side of strand) join(cell * SIDES + strand[0], cell * SIDES + side)
  })
  if (board.shrine)
    for (const side of board.shrine.sides)
      join(board.shrine.cell * SIDES + board.shrine.sides[0], board.shrine.cell * SIDES + side)
  board.live.forEach((live, cell) => {
    if (!live) return
    for (const side of [1, 2]) {
      const next = neighbourOf(board, cell, side)
      if (next < 0) continue
      const here = sidesOpen(board, lay, cell)
      const there = sidesOpen(board, lay, next)
      if (here & (1 << side) && there & (1 << opposite(side))) join(cell * SIDES + side, next * SIDES + opposite(side))
    }
  })
  for (const [a, b] of board.roads) join(a, b)
  return find
}

const sidesOpen = (board: PathBoard, lay: Lay, cell: number) =>
  board.shrine?.cell === cell
    ? board.shrine.sides.reduce((mask, side) => mask | (1 << side), 0)
    : lay[cell]
      ? openMask(lay[cell])
      : 0

/** Whether a full lay keeps every group joined and every apart pair separate (and no loose end the rules forbid). */
export const challengeHolds = (board: PathBoard, lay: Lay) => {
  if (board.ends !== "open" && !fitsEverywhere(board, lay)) return false
  const find = networks(board, lay)
  const net = (figure: number) => find(figure)
  if (!board.groups.every(group => group.every(figure => net(figure) === net(group[0])))) return false
  return board.apart.every(([a, b]) => net(board.groups[a][0]) !== net(board.groups[b][0]))
}

const fitsEverywhere = (board: PathBoard, lay: Lay) =>
  board.live.every((live, cell) => !live || fitsAt(board, lay, cell))

/** What an outer side or neighbour lets a path end in: true open, false closed, undefined still unknown. */
const sideWants = (board: PathBoard, lay: Lay, cell: number, side: number): boolean | undefined => {
  const next = neighbourOf(board, cell, side)
  if (next >= 0) {
    if (board.shrine?.cell !== next && !lay[next]) return undefined
    return Boolean(sidesOpen(board, lay, next) & (1 << opposite(side)))
  }
  const end = cell * SIDES + side
  if (!isOuter(board, end)) return false
  if (board.ends === "inner") return undefined
  return board.figures.includes(end) || board.roads.some(road => road.includes(end))
}

const fitsAt = (board: PathBoard, lay: Lay, cell: number) => {
  const mask = sidesOpen(board, lay, cell)
  return [0, 1, 2, 3].every(side => {
    const wants = sideWants(board, lay, cell, side)
    return wants === undefined || wants === Boolean(mask & (1 << side))
  })
}

/** The open cells, in reading order: the ones the hand fills. */
export const openCells = (board: PathBoard) =>
  board.live.flatMap((live, cell) => (live && board.shrine?.cell !== cell && !board.fixed[cell] ? [cell] : []))

/** Every lay of the hand that meets the challenge, counted up to `limit`, by plain search. */
export const countLays = (board: PathBoard, limit = 2) => {
  const cells = openCells(board)
  const left = new Map<TileKind, number>()
  for (const kind of board.hand) left.set(kind, (left.get(kind) ?? 0) + 1)
  const lay: Lay = [...board.fixed]
  let found = 0
  const walk = (index: number) => {
    if (found >= limit) return
    if (index === cells.length) {
      if (challengeHolds(board, lay)) found++
      return
    }
    const cell = cells[index]
    for (const [kind, count] of left) {
      if (!count) continue
      left.set(kind, count - 1)
      for (const placement of placementsOf(kind)) {
        lay[cell] = placement
        if (board.ends === "open" || fitsAt(board, lay, cell)) walk(index + 1)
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

/** A lay where every undecided cell joins whatever any of its options could join: an upper bound on joining. */
const optimistic = (board: PathBoard, options: Options, cells: number[], lay: Lay) => {
  const parent = Array.from({ length: board.live.length * SIDES }, (_, at) => at)
  const find = (at: number): number => (parent[at] === at ? at : (parent[at] = find(parent[at])))
  const join = (a: number, b: number) => (parent[find(a)] = find(b))
  const mayOpen = board.live.map((_, cell) => sidesOpen(board, lay, cell))
  cells.forEach((cell, index) => {
    for (const placement of options[index]) {
      mayOpen[cell] |= openMask(placement)
      for (const strand of placement.strands)
        for (const side of strand) join(cell * SIDES + strand[0], cell * SIDES + side)
    }
  })
  lay.forEach((placement, cell) => {
    for (const strand of placement?.strands ?? [])
      for (const side of strand) join(cell * SIDES + strand[0], cell * SIDES + side)
  })
  if (board.shrine)
    for (const side of board.shrine.sides)
      join(board.shrine.cell * SIDES + board.shrine.sides[0], board.shrine.cell * SIDES + side)
  board.live.forEach((live, cell) => {
    if (!live) return
    for (const side of [1, 2]) {
      const next = neighbourOf(board, cell, side)
      if (next >= 0 && mayOpen[cell] & (1 << side) && mayOpen[next] & (1 << opposite(side)))
        join(cell * SIDES + side, next * SIDES + opposite(side))
    }
  })
  for (const [a, b] of board.roads) join(a, b)
  return find
}

const fitRung = (board: PathBoard, options: Options, cells: number[], lay: Lay): PathStep | undefined => {
  if (board.ends === "open") return undefined
  for (const [index, cell] of cells.entries()) {
    for (const side of [0, 1, 2, 3]) {
      const next = neighbourOf(board, cell, side)
      const nextIndex = cells.indexOf(next)
      // An undecided neighbour still constrains the side when all its options agree on it.
      let wants = sideWants(board, lay, cell, side)
      if (wants === undefined && nextIndex >= 0) {
        const opens = options[nextIndex].map(placement => Boolean(openMask(placement) & (1 << opposite(side))))
        if (opens.every(Boolean)) wants = true
        else if (!opens.some(Boolean)) wants = false
      }
      if (wants === undefined) continue
      const keep = options[index].filter(placement => Boolean(openMask(placement) & (1 << side)) === wants)
      if (keep.length < options[index].length) {
        const removed = options[index].length - keep.length
        options[index] = keep
        return { rung: "fit", cell, removed }
      }
    }
  }
  return undefined
}

const stockRung = (board: PathBoard, options: Options, cells: number[]): PathStep | undefined => {
  const kinds = [...new Set(board.hand)]
  for (const kind of kinds) {
    const held = board.hand.filter(at => at === kind).length
    const sure = options.filter(list => list.length && list.every(placement => placement.kind === kind)).length
    const could = options.filter(list => list.some(placement => placement.kind === kind)).length
    for (const [index, cell] of cells.entries()) {
      const list = options[index]
      const mine = list.every(placement => placement.kind === kind)
      // All of this kind already spoken for elsewhere: no other cell may take one.
      if (sure === held && !mine && list.some(placement => placement.kind === kind)) {
        options[index] = list.filter(placement => placement.kind !== kind)
        return { rung: "stock", cell, removed: list.length - options[index].length }
      }
      // Exactly as many cells can take it as are held: each of them must.
      if (could === held && !mine && list.some(placement => placement.kind === kind)) {
        options[index] = list.filter(placement => placement.kind === kind)
        return { rung: "stock", cell, removed: list.length - options[index].length }
      }
    }
  }
  return undefined
}

/** Strike options that would, together with what is already settled, join two groups kept apart. */
const apartRung = (board: PathBoard, options: Options, cells: number[], lay: Lay): PathStep | undefined => {
  for (const [index, cell] of cells.entries()) {
    if (options[index].length < 2) continue
    const keep = options[index].filter(placement => {
      const trial = decided(options, cells, lay)
      trial[cell] = placement
      const find = networks(board, trial)
      return board.apart.every(([a, b]) => find(board.groups[a][0]) !== find(board.groups[b][0]))
    })
    if (keep.length < options[index].length) {
      const removed = options[index].length - keep.length
      options[index] = keep
      return { rung: "apart", cell, removed }
    }
  }
  return undefined
}

/** Strike options that would leave some group unable to join, however the rest is laid. */
const connectRung = (board: PathBoard, options: Options, cells: number[], lay: Lay): PathStep | undefined => {
  for (const [index, cell] of cells.entries()) {
    if (options[index].length < 2) continue
    const keep = options[index].filter(placement => {
      const trial = options.map((list, at) => (at === index ? [placement] : list))
      const find = optimistic(board, trial, cells, decided(trial, cells, lay))
      return board.groups.every(group => group.every(figure => find(figure) === find(group[0])))
    })
    if (keep.length < options[index].length) {
      const removed = options[index].length - keep.length
      options[index] = keep
      return { rung: "connect", cell, removed }
    }
  }
  return undefined
}

const brokenOptions = (board: PathBoard, options: Options, cells: number[], lay: Lay) => {
  if (options.some(list => !list.length)) return true
  const kinds = new Set(board.hand)
  for (const kind of kinds) {
    const held = board.hand.filter(at => at === kind).length
    const sure = options.filter(list => list.every(placement => placement.kind === kind)).length
    if (sure > held) return true
  }
  if (options.every(list => list.length === 1)) return !challengeHolds(board, decided(options, cells, lay))
  return false
}

const cheapStep = (board: PathBoard, options: Options, cells: number[], rank: number) =>
  fitRung(board, options, cells, board.fixed) ??
  (rank >= 1 ? stockRung(board, options, cells) : undefined) ??
  (rank >= 2 ? apartRung(board, options, cells, board.fixed) : undefined) ??
  (rank >= 3 ? connectRung(board, options, cells, board.fixed) : undefined)

/** Lay one option and run the cheaper rungs; an option that breaks the board is struck. */
const trialRung = (board: PathBoard, options: Options, cells: number[]): PathStep | undefined => {
  for (const [index, cell] of cells.entries()) {
    if (options[index].length < 2) continue
    const keep = options[index].filter(placement => {
      const trial = options.map((list, at) => (at === index ? [placement] : [...list]))
      for (;;) {
        if (brokenOptions(board, trial, cells, board.fixed)) return false
        if (!cheapStep(board, trial, cells, 3)) return true
      }
    })
    if (keep.length < options[index].length) {
      const removed = options[index].length - keep.length
      options[index] = keep
      return { rung: "trial", cell, removed }
    }
  }
  return undefined
}

export const solvePaths = (board: PathBoard, cap: PathRung = "trial") => {
  const rank = PATH_RUNGS.indexOf(cap)
  const cells = openCells(board)
  const kinds = [...new Set(board.hand)]
  const options: Options = cells.map(() => kinds.flatMap(placementsOf))
  const steps: PathStep[] = []
  for (;;) {
    if (brokenOptions(board, options, cells, board.fixed)) return { solved: false, steps }
    if (options.every(list => list.length === 1))
      return { solved: true, steps, lay: decided(options, cells, board.fixed) }
    const step = cheapStep(board, options, cells, rank) ?? (rank >= 4 ? trialRung(board, options, cells) : undefined)
    if (!step) return { solved: false, steps }
    steps.push(step)
  }
}

export type Shape = "rect" | "ell" | "plus"

export type PathOptions = {
  shape: Shape
  width: number
  height: number
  /** Dead squares scattered inside a rectangle. */
  pillars: number
  shrine: boolean
  roads: number
  ends: Ends
  /** The most tiles left in the hand; generation stops thinning there. */
  hand: number
  /** The fewest tiles a board may hand over; a board that keeps more in place is redrawn. */
  minHand: number
  cap: PathRung
  /** The fewest figures a group keeps; 1 lets a group shrink to a lone figure that only an apart pair names. */
  minGroup?: number
  /** Strike group members before apart pairs, so "kept apart" is what is left to carry the board. */
  groupsFirst?: boolean
  /** Redraw a board whose solve never uses the apart rung. */
  requiresApart?: boolean
  /** Thin against the plain search instead of the ladder. */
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
 * Lay a random tiling, stand figures at its open outer sides (and on a shrine), read the groups and the apart
 * pairs off the networks, then move tiles from the courtyard into the hand while one answer remains.
 */
export const generatePaths = (seed: number, options: PathOptions) => {
  const random = mulberry32(seed)
  const kinds = Object.keys(TILES) as TileKind[]
  for (let attempt = 1; attempt <= 200; attempt++) {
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
      ends: options.ends,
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
    const outer = outerSides(board)
    // Outer ends decided first, so a closed lay knows which edge sides may carry a path.
    const ends = shuffle(outer, random)
    const pathEnds = new Set(ends.slice(0, Math.max(2, Math.round(ends.length * (0.4 + random() * 0.3)))))
    const lay: Lay = live.map(() => undefined)
    const order = cells.filter(cell => board.shrine?.cell !== cell)
    const wantsAt = (cell: number, side: number) => {
      const next = neighbourOf(board, cell, side)
      if (next >= 0) {
        if (board.shrine?.cell !== next && !lay[next]) return undefined
        return Boolean(sidesOpen(board, lay, next) & (1 << opposite(side)))
      }
      if (!outer.includes(cell * SIDES + side)) return false
      return options.ends === "closed" ? pathEnds.has(cell * SIDES + side) : undefined
    }
    const fill = (index: number, budget: { left: number }): boolean => {
      if (index === order.length) return true
      if (--budget.left < 0) return false
      const cell = order[index]
      for (const kind of shuffle(kinds, random))
        for (const placement of shuffle(placementsOf(kind), random)) {
          const mask = openMask(placement)
          const fits = [0, 1, 2, 3].every(side => {
            const wants = wantsAt(cell, side)
            return wants === undefined || wants === Boolean(mask & (1 << side))
          })
          if (!fits) continue
          lay[cell] = placement
          if (fill(index + 1, budget)) return true
        }
      lay[cell] = undefined
      return false
    }
    if (!fill(0, { left: 20_000 })) continue
    // Figures stand at outer sides a path reaches; a share of those pairs become an outer road instead.
    const reached = outer.filter(end => {
      const cell = Math.floor(end / SIDES)
      return Boolean(sidesOpen(board, lay, cell) & (1 << (end % SIDES)))
    })
    const open = shuffle(reached, random)
    for (let road = 0; road < options.roads && open.length >= 4; road++) board.roads.push([open.pop()!, open.pop()!])
    board.figures.push(...open)
    const find = networks(board, lay)
    const nets = new Map<number, number[]>()
    for (const figure of board.figures) nets.set(find(figure), [...(nets.get(find(figure)) ?? []), figure])
    const teams = [...nets.values()]
    board.groups = teams.filter(team => team.length > 1)
    if (board.groups.length < 2) continue
    // Each group is kept apart from every other one with a figure; the thinning below drops the ones not needed.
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
    if (board.hand.length < options.minHand) continue
    const thinApart = () => {
      for (const pair of shuffle([...board.apart], random)) {
        board.apart = board.apart.filter(at => at !== pair)
        if (!unique()) board.apart.push(pair)
      }
    }
    // A figure left out of its group is free.
    const thinGroups = () => {
      for (const [index, group] of board.groups.entries())
        for (const figure of shuffle([...group], random)) {
          if (board.groups[index].length <= (options.minGroup ?? 2)) break
          board.groups[index] = board.groups[index].filter(at => at !== figure)
          if (!unique()) board.groups[index] = [...board.groups[index], figure]
        }
    }
    if (options.groupsFirst) {
      thinGroups()
      thinApart()
    } else {
      thinApart()
      thinGroups()
    }
    if (options.requiresApart && !solvePaths(board, options.cap).steps.some(step => step.rung === "apart")) continue
    return { board, solution: lay, attempts: attempt }
  }
  return undefined
}
