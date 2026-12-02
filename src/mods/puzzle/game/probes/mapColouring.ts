import { mulberry32, shuffle } from "@/game/random"

// Generation probe for map colouring (docs/game-design/puzzles/map-colouring.md): no UI, no registration.
// It answers whether thinned three- and four-colour maps stay unique, which rungs their solves need, and what
// a second clue type (a count per colour, same-colour pairs, different-colour pairs) adds.

export const MAP_RUNGS = ["touches", "same", "count", "squeeze", "chain"] as const
export type MapRung = (typeof MAP_RUNGS)[number]

export type ColourMap = {
  colours: number
  /** Province ids that share a border, per province. */
  neighbours: number[][]
  /** The painted provinces; the rest are blank. */
  givens: (number | undefined)[]
  /** How many provinces wear each colour, where printed. */
  counts?: (number | undefined)[]
  /** Pairs of provinces marked "same colour". */
  same?: [number, number][]
  /** Pairs of provinces that do not touch but are marked "different colour". */
  differ?: [number, number][]
}

export type MapStep = { rung: MapRung; province: number; colour?: number; removed?: number[] }

/** Candidate colours per province as a bit mask, and which provinces are painted. */
type Candidates = { mask: number[]; done: boolean[] }

const bit = (colour: number) => 1 << colour
const popcount = (mask: number) => mask.toString(2).replaceAll("0", "").length
const coloursIn = (mask: number) => [0, 1, 2, 3].filter(colour => mask & bit(colour))

/** A marked "different colour" pair constrains like a shared border, so the solver reads it as one. */
const withDiffer = (map: ColourMap): ColourMap => {
  if (!map.differ?.length) return map
  const neighbours = map.neighbours.map(list => [...list])
  for (const [a, b] of map.differ) {
    if (!neighbours[a].includes(b)) neighbours[a].push(b)
    if (!neighbours[b].includes(a)) neighbours[b].push(a)
  }
  return { ...map, neighbours }
}

const startCandidates = (map: ColourMap): Candidates => ({
  mask: map.givens.map(given => (given === undefined ? (1 << map.colours) - 1 : bit(given))),
  done: map.givens.map(given => given !== undefined),
})

const copy = (cands: Candidates): Candidates => ({ mask: [...cands.mask], done: [...cands.done] })

/** Drops every colour a painted neighbour wears: bookkeeping the player does by looking, never a rung. */
const settleNeighbours = (map: ColourMap, cands: Candidates) => {
  cands.mask.forEach((_, province) => {
    if (cands.done[province]) return
    for (const at of map.neighbours[province]) if (cands.done[at]) cands.mask[province] &= ~cands.mask[at]
  })
}

const tally = (map: ColourMap, cands: Candidates, colour: number) => {
  const painted = cands.mask.filter((mask, at) => cands.done[at] && mask === bit(colour)).length
  const open = cands.mask.flatMap((mask, at) => (!cands.done[at] && mask & bit(colour) ? [at] : []))
  return { painted, open, wanted: map.counts?.[colour] }
}

const broken = (map: ColourMap, cands: Candidates) =>
  cands.mask.some(
    (mask, province) =>
      mask === 0 ||
      (cands.done[province] && map.neighbours[province].some(at => cands.done[at] && cands.mask[at] === mask))
  ) ||
  (map.same ?? []).some(([a, b]) => (cands.mask[a] & cands.mask[b]) === 0) ||
  Array.from({ length: map.colours }, (_, colour) => tally(map, cands, colour)).some(
    ({ painted, open, wanted }) => wanted !== undefined && (painted > wanted || painted + open.length < wanted)
  )

/** Every other colour is already on a neighbour, so this province wears the one left. */
const touches = (cands: Candidates): MapStep | undefined => {
  const province = cands.mask.findIndex((mask, at) => !cands.done[at] && popcount(mask) === 1)
  return province < 0 ? undefined : { rung: "touches", province, colour: Math.log2(cands.mask[province]) }
}

/** Two provinces marked "same colour" can only wear what both still can. */
const same = (map: ColourMap, cands: Candidates): MapStep | undefined => {
  for (const [a, b] of map.same ?? [])
    for (const [from, to] of [
      [a, b],
      [b, a],
    ]) {
      if (cands.done[to]) continue
      const shared = cands.mask[to] & cands.mask[from]
      if (shared === cands.mask[to]) continue
      if (cands.done[from] || popcount(shared) === 1) return { rung: "same", province: to, colour: Math.log2(shared) }
      return { rung: "same", province: to, removed: coloursIn(cands.mask[to] & ~shared) }
    }
  return undefined
}

/** A colour whose printed count is used up is struck everywhere else; one that needs every open place takes them. */
const count = (map: ColourMap, cands: Candidates): MapStep | undefined => {
  for (let colour = 0; colour < map.colours; colour++) {
    const { painted, open, wanted } = tally(map, cands, colour)
    if (wanted === undefined || !open.length) continue
    if (painted === wanted) return { rung: "count", province: open[0], removed: [colour] }
    if (painted + open.length === wanted) return { rung: "count", province: open[0], colour }
  }
  return undefined
}

/** Two or three provinces that border each other share exactly as many colours, so a province touching all of them wears none. */
const squeeze = (map: ColourMap, cands: Candidates): MapStep | undefined => {
  const open = cands.mask.map((_, province) => province).filter(province => !cands.done[province])
  const cliques: number[][] = []
  for (const a of open)
    for (const b of map.neighbours[a]) {
      if (b <= a || cands.done[b]) continue
      cliques.push([a, b])
      for (const c of map.neighbours[b])
        if (c > b && !cands.done[c] && map.neighbours[a].includes(c)) cliques.push([a, b, c])
    }
  for (const clique of cliques) {
    const union = clique.reduce((mask, province) => mask | cands.mask[province], 0)
    if (popcount(union) !== clique.length) continue
    for (const province of open) {
      if (clique.includes(province) || (cands.mask[province] & union) === 0) continue
      if (!clique.every(member => map.neighbours[province].includes(member))) continue
      return { rung: "squeeze", province, removed: coloursIn(cands.mask[province] & union) }
    }
  }
  return undefined
}

const apply = (map: ColourMap, cands: Candidates, step: MapStep) => {
  if (step.colour !== undefined) {
    cands.mask[step.province] = bit(step.colour)
    cands.done[step.province] = true
  }
  for (const colour of step.removed ?? []) cands.mask[step.province] &= ~bit(colour)
  settleNeighbours(map, cands)
}

const cheaper = (map: ColourMap, cands: Candidates, rank: number) =>
  touches(cands) ??
  (rank >= 1 ? same(map, cands) : undefined) ??
  (rank >= 2 ? count(map, cands) : undefined) ??
  (rank >= 3 ? squeeze(map, cands) : undefined)

/** Runs the cheaper rungs to a standstill; false when the board broke on the way. */
const propagate = (map: ColourMap, cands: Candidates) => {
  settleNeighbours(map, cands)
  for (;;) {
    if (broken(map, cands)) return false
    const step = cheaper(map, cands, 3)
    if (!step) return true
    apply(map, cands, step)
  }
}

/** Paint one candidate and follow the cheaper rungs; a colour that breaks the board is struck. */
const chain = (map: ColourMap, cands: Candidates): MapStep | undefined => {
  for (let province = 0; province < cands.mask.length; province++) {
    if (cands.done[province]) continue
    for (const colour of coloursIn(cands.mask[province])) {
      const trial = copy(cands)
      trial.mask[province] = bit(colour)
      trial.done[province] = true
      if (!propagate(map, trial)) return { rung: "chain", province, removed: [colour] }
    }
  }
  return undefined
}

export const solveMap = (board: ColourMap, cap: MapRung = "chain") => {
  const map = withDiffer(board)
  const rank = MAP_RUNGS.indexOf(cap)
  const cands = startCandidates(map)
  settleNeighbours(map, cands)
  const steps: MapStep[] = []
  for (;;) {
    if (broken(map, cands)) return { solved: false, steps }
    if (cands.done.every(Boolean)) return { solved: true, steps, colours: cands.mask.map(Math.log2) }
    const step = cheaper(map, cands, rank) ?? (rank >= 4 ? chain(map, cands) : undefined)
    if (!step) return { solved: false, steps }
    steps.push(step)
    apply(map, cands, step)
  }
}

/** Every colouring that keeps the givens and clues, counted up to `limit`: the oracle the ladder answers to. */
export const countColourings = (board: ColourMap, limit = 2) => {
  const map = withDiffer(board)
  const colour = [...map.givens]
  const used = Array.from({ length: map.colours }, (_, value) => colour.filter(at => at === value).length)
  const partners = map.givens.map((_, province) =>
    (map.same ?? []).flatMap(([a, b]) => (a === province ? [b] : b === province ? [a] : []))
  )
  const fits = (province: number, value: number) =>
    map.neighbours[province].every(at => at === province || colour[at] !== value) &&
    partners[province].every(at => colour[at] === undefined || colour[at] === value)
  if (map.givens.some((given, province) => given !== undefined && !fits(province, given))) return 0
  const order = colour.map((_, province) => province).filter(province => colour[province] === undefined)
  const overCount = () => used.some((n, value) => map.counts?.[value] !== undefined && n > map.counts[value]!)
  if (overCount()) return 0
  let found = 0
  const walk = (index: number) => {
    if (found >= limit) return
    if (index === order.length) {
      if (used.every((n, value) => map.counts?.[value] === undefined || n === map.counts[value])) found++
      return
    }
    const province = order[index]
    for (let value = 0; value < map.colours; value++) {
      if (!fits(province, value)) continue
      colour[province] = value
      used[value]++
      if (!overCount()) walk(index + 1)
      used[value]--
      colour[province] = undefined
    }
  }
  walk(0)
  return found
}

/** The second clue a master or wizard board might print. */
export type MapClue = "count" | "same" | "differ"

export type MapOptions = {
  width: number
  height: number
  provinces: number
  colours: number
  cap: MapRung
  /** Thin against the brute-force count instead of the ladder, to see how far the ladder falls short. */
  thinByOracle?: boolean
  /** A second clue type, printed in full and then thinned like the givens. */
  clue?: MapClue
  /** Redraw a board whose solve does not use every one of these rungs. */
  requires?: MapRung[]
}

/** Grows irregular provinces on a grid: every province starts on one square and takes free squares beside it. */
export const drawProvinces = (random: () => number, { width, height, provinces }: MapOptions) => {
  const owner: number[] = Array.from({ length: width * height }, () => -1)
  const besideOf = (cell: number) =>
    [cell - width, cell + width, cell % width ? cell - 1 : -1, (cell + 1) % width ? cell + 1 : -1].filter(
      at => at >= 0 && at < width * height
    )
  const cells = owner.map((_, cell) => cell)
  shuffle(cells, random)
    .slice(0, provinces)
    .forEach((cell, province) => (owner[cell] = province))
  for (let free = owner.length - provinces; free > 0;) {
    const cell = Math.floor(random() * owner.length)
    if (owner[cell] >= 0) continue
    const owned = besideOf(cell).filter(at => owner[at] >= 0)
    if (!owned.length) continue
    owner[cell] = owner[owned[Math.floor(random() * owned.length)]]
    free--
  }
  const neighbours = Array.from({ length: provinces }, () => new Set<number>())
  owner.forEach((province, cell) =>
    besideOf(cell).forEach(at => {
      if (owner[at] !== province) neighbours[province].add(owner[at])
    })
  )
  return { owner, neighbours: neighbours.map(set => [...set].sort((a, b) => a - b)) }
}

/** A random proper colouring, or undefined when the map needs more colours than it is given. */
const paint = (random: () => number, neighbours: number[][], colours: number) => {
  const colour: (number | undefined)[] = neighbours.map(() => undefined)
  const order = neighbours.map((_, province) => province).sort((a, b) => neighbours[b].length - neighbours[a].length)
  const palette = shuffle(
    Array.from({ length: colours }, (_, value) => value),
    random
  )
  const walk = (index: number): boolean => {
    if (index === order.length) return true
    const province = order[index]
    for (const value of palette) {
      if (neighbours[province].some(at => colour[at] === value)) continue
      colour[province] = value
      if (walk(index + 1)) return true
    }
    colour[province] = undefined
    return false
  }
  return walk(0) ? (colour as number[]) : undefined
}

/** Every pair of provinces that do not touch, split by whether the answer paints them alike. */
const distantPairs = (neighbours: number[][], solution: number[], alike: boolean) =>
  neighbours.flatMap((list, a) =>
    neighbours.flatMap((_, b): [number, number][] =>
      b > a && !list.includes(b) && (solution[a] === solution[b]) === alike ? [[a, b]] : []
    )
  )

/** How many clue items a board prints beside its givens. */
export const clueSize = (map: ColourMap) =>
  (map.counts?.filter(value => value !== undefined).length ?? 0) + (map.same?.length ?? 0) + (map.differ?.length ?? 0)

/** Draw, paint, print the clue in full, then blank provinces and strike clue items while the capped ladder still finishes. */
export const generateMap = (seed: number, options: MapOptions) => {
  const random = mulberry32(seed)
  for (let redraws = 0; redraws < 200; redraws++) {
    const { owner, neighbours } = drawProvinces(random, options)
    const solution = paint(random, neighbours, options.colours)
    if (!solution) continue
    const map: ColourMap = { colours: options.colours, neighbours, givens: [...solution] }
    if (options.clue === "count")
      map.counts = Array.from({ length: options.colours }, (_, value) => solution.filter(at => at === value).length)
    if (options.clue === "same") map.same = distantPairs(neighbours, solution, true)
    if (options.clue === "differ") map.differ = distantPairs(neighbours, solution, false)
    const keeps = () => (options.thinByOracle ? countColourings(map) === 1 : solveMap(map, options.cap).solved)
    for (const province of shuffle(
      solution.map((_, at) => at),
      random
    )) {
      map.givens[province] = undefined
      if (!keeps()) map.givens[province] = solution[province]
    }
    for (const colour of shuffle(
      (map.counts ?? []).map((_, at) => at),
      random
    )) {
      const kept = map.counts![colour]
      map.counts![colour] = undefined
      if (!keeps()) map.counts![colour] = kept
    }
    for (const key of ["same", "differ"] as const)
      for (const pair of shuffle([...(map[key] ?? [])], random)) {
        map[key] = map[key]!.filter(at => at !== pair)
        if (!keeps()) map[key] = [...map[key]!, pair]
      }
    const used = new Set(solveMap(map, options.cap).steps.map(step => step.rung))
    if (!(options.requires ?? []).every(rung => used.has(rung))) continue
    return { map, owner, solution, redraws }
  }
  return undefined
}
