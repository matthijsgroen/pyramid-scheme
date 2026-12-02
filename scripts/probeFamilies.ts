#!/usr/bin/env tsx
/**
 * GENERATION PROBES for proposed puzzle families: draws boards per setting, checks each against a brute-force
 * oracle for uniqueness, and counts which rungs the technique solver used. The numbers in
 * docs/game-design/puzzles/{map-colouring,coupled-durations,paths}.md come from this script.
 * Run: yarn tsx scripts/probeFamilies.ts <map|map-oracle|map-expert|map-clues|durations|paths> [boards]
 */
import {
  DURATION_RUNGS,
  countTimetables,
  generateDurations,
  noonCrossings,
  passesNoon,
  rungsUsed,
  solveDurations,
  type DurationOptions,
  type DurationRung,
} from "../src/mods/puzzle/game/probes/coupledDurations"
import {
  MAP_RUNGS,
  clueSize,
  countColourings,
  generateMap,
  solveMap,
  type MapOptions,
  type MapRung,
} from "../src/mods/puzzle/game/probes/mapColouring"
import {
  PATH_RUNGS,
  countLays,
  generatePaths,
  solvePaths,
  statements,
  type PathOptions,
  type PathRung,
  type TileKind,
} from "../src/mods/puzzle/game/probes/paths"

const [family = "all", boardsArg = "200"] = process.argv.slice(2)
const BOARDS = Number(boardsArg)
const runs = (name: string) => family === "all" || family === name

const spread = (values: number[]) => {
  if (!values.length) return "-"
  const sorted = [...values].sort((a, b) => a - b)
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  const median = sorted[Math.floor(sorted.length / 2)]
  return `${sorted[0]}–${sorted[sorted.length - 1]} (median ${median}, mean ${mean.toFixed(1)})`
}

const tally = <T extends string>(rungs: readonly T[], used: T[][]) =>
  rungs.map(rung => {
    const perBoard = used.map(steps => steps.filter(step => step === rung).length)
    return `${rung}: ${perBoard.filter(Boolean).length}/${used.length} boards, ${perBoard.reduce((a, b) => a + b, 0)} uses`
  })

const probeMap = (label: string, options: MapOptions) => {
  let unique = 0
  let redraws = 0
  let unsolved = 0
  const used: MapRung[][] = []
  const steps: number[] = []
  const givens: number[] = []
  const clues: number[] = []
  for (let seed = 1; seed <= BOARDS; seed++) {
    const board = generateMap(seed, options)
    if (!board) continue
    redraws += board.redraws
    if (countColourings(board.map) === 1) unique++
    const solve = solveMap(board.map, options.cap)
    if (!solve.solved) unsolved++
    used.push(solve.steps.map(step => step.rung))
    steps.push(solve.steps.length)
    givens.push(board.map.givens.filter(given => given !== undefined).length)
    clues.push(clueSize(board.map))
  }
  console.log(`\n## map ${label}`)
  console.log(`boards ${used.length}/${BOARDS}, unique ${unique}, redraws ${redraws}`)
  console.log(`givens ${spread(givens)} of ${options.provinces}; clue items ${spread(clues)}; steps ${spread(steps)}`)
  if (unsolved) console.log(`the ladder up to ${options.cap} leaves ${unsolved} boards unsolved`)
  for (const line of tally(MAP_RUNGS, used)) console.log(`  ${line}`)
}

const MAP_SIZES = [
  [6, 12],
  [7, 16],
  [8, 22],
] as const

if (runs("map"))
  for (const colours of [3, 4])
    for (const cap of ["touches", "squeeze", "chain"] as const)
      for (const [width, provinces] of MAP_SIZES)
        probeMap(`${colours} colours, ${width}×${width}, ${provinces} provinces, cap ${cap}`, {
          width,
          height: width,
          provinces,
          colours,
          cap,
        })

if (runs("map-oracle"))
  for (const colours of [3, 4])
    probeMap(`${colours} colours, 7×7, 16 provinces, thinned by the oracle`, {
      width: 7,
      height: 7,
      provinces: 16,
      colours,
      cap: "chain",
      thinByOracle: true,
    })

if (runs("map-expert"))
  for (const [width, provinces] of MAP_SIZES.slice(1))
    probeMap(`expert: 3 colours, ${width}×${width}, ${provinces} provinces, squeeze required`, {
      width,
      height: width,
      provinces,
      colours: 3,
      cap: "squeeze",
      requires: ["squeeze"],
    })

if (runs("map-clues"))
  for (const colours of [3, 4])
    for (const clue of ["count", "same", "differ"] as const)
      probeMap(`${colours} colours, 7×7, 16 provinces, clue ${clue}, cap chain`, {
        width: 7,
        height: 7,
        provinces: 16,
        colours,
        cap: "chain",
        clue,
      })

const probeDurations = (label: string, options: DurationOptions) => {
  let unique = 0
  let attempts = 0
  let pastNoon = 0
  const used: DurationRung[][] = []
  const steps: number[] = []
  const blanks: number[] = []
  const noon: number[] = []
  for (let seed = 1; seed <= BOARDS; seed++) {
    const drawn = generateDurations(seed, options)
    if (!drawn) continue
    attempts += drawn.attempts
    if (countTimetables(drawn.board) === 1) unique++
    if (passesNoon(drawn.times)) pastNoon++
    const solve = solveDurations(drawn.board, options.cap)
    used.push(rungsUsed(solve.steps))
    steps.push(solve.steps.length)
    blanks.push(drawn.board.given.filter(time => time === undefined).length)
    noon.push(noonCrossings(drawn.board, solve.steps, drawn.times))
  }
  console.log(`\n## durations ${label}`)
  console.log(`boards ${used.length}/${BOARDS} (${attempts} draws), unique ${unique}, past noon ${pastNoon}`)
  console.log(`blank times ${spread(blanks)}; steps ${spread(steps)}; steps across noon ${spread(noon)}`)
  for (const line of tally(DURATION_RUNGS, used)) console.log(`  ${line}`)
}

if (runs("durations")) {
  const expert = {
    minuteStep: 15,
    travellers: 2,
    legsBefore: [1, 3] as [number, number],
    legsAfter: [1, 2] as [number, number],
    totalChance: 0,
    eitherChance: 0,
  }
  probeDurations("2 travellers, quarter hours, cap total (no boundary)", { ...expert, cap: "total", totalChance: 0.5 })
  probeDurations("2 travellers, quarter hours, cap meet, meet required", { ...expert, cap: "meet", requires: ["meet"] })
  for (const beforeNoon of [false, true])
    probeDurations(`expert: cap boundary, meet + boundary required${beforeNoon ? ", before noon only" : ""}`, {
      ...expert,
      cap: "boundary",
      totalChance: 0.5,
      requires: ["meet", "boundary"],
      beforeNoon,
    })
  probeDurations("2 travellers, quarter hours, cap split, spans + two-length legs", {
    ...expert,
    cap: "split",
    totalChance: 0.5,
    eitherChance: 0.4,
  })
  probeDurations("3 travellers, five minutes, cap split, meet + split required", {
    ...expert,
    minuteStep: 5,
    travellers: 3,
    cap: "split",
    totalChance: 0.5,
    eitherChance: 0.4,
    requires: ["meet", "split"],
  })
}

const probePaths = (label: string, options: PathOptions) => {
  let unique = 0
  let attempts = 0
  let failed = 0
  let bare = 0
  let unsolved = 0
  const used: PathRung[][] = []
  const steps: number[] = []
  const hands: number[] = []
  const said: number[] = []
  const named: number[] = []
  for (let seed = 1; seed <= BOARDS; seed++) {
    const drawn = generatePaths(seed, options)
    if (!drawn) {
      failed++
      continue
    }
    attempts += drawn.attempts
    if (countLays(drawn.board) === 1) unique++
    // The challenge carries the board only when the tiles alone would lay more than one way.
    if (countLays({ ...drawn.board, groups: [], apart: [] }) === 1) bare++
    const solve = solvePaths(drawn.board, options.cap)
    if (!solve.solved) unsolved++
    used.push(solve.steps.map(step => step.rung))
    steps.push(solve.steps.length)
    hands.push(drawn.board.hand.length)
    said.push(statements(drawn.board))
    const inUse = drawn.board.groups.filter(
      (group, index) => group.length > 1 || drawn.board.apart.some(pair => pair.includes(index))
    )
    named.push(inUse.reduce((sum, group) => sum + group.length, 0))
  }
  console.log(`\n## paths ${label}`)
  console.log(`boards ${used.length}/${BOARDS} (${attempts} draws, ${failed} seeds gave up), unique ${unique}`)
  console.log(
    `unique with the challenge struck: ${bare}; left unsolved by the ladder up to ${options.cap}: ${unsolved}`
  )
  console.log(`hand ${spread(hands)}; steps ${spread(steps)}`)
  console.log(`group statements ${spread(said)}; figures named ${spread(named)}`)
  for (const line of tally(PATH_RUNGS, used)) console.log(`  ${line}`)
}

if (runs("paths")) {
  const base = { width: 4, height: 4, pillars: 0, shrine: false, roads: 0, figureShare: 0.5, hand: 8, minHand: 3 }
  const shapes: [string, Partial<PathOptions>][] = [
    ["3×4 rect + 1 pillar", { shape: "rect", height: 3, pillars: 1 }],
    ["4×4 ell + shrine + road", { shape: "ell", shrine: true, roads: 1 }],
    ["4×4 plus + shrine", { shape: "plus", shrine: true }],
    ["4×4 rect + 2 pillars + shrine", { shape: "rect", pillars: 2, shrine: true }],
  ]
  for (const cap of ["connect", "trial"] as const)
    for (const [label, shape] of shapes) probePaths(`${label}, cap ${cap}`, { ...base, shape: "rect", ...shape, cap })
  const plus = shapes[2][1]
  probePaths("4×4 plus + shrine, thinned by the oracle", {
    ...base,
    shape: "rect",
    ...plus,
    cap: "trial",
    thinByOracle: true,
  })
  const lean: TileKind[] = ["crossroads", "fork", "bridge", "hairpins"]
  probePaths(`4×4 plus + shrine, cap connect, tiles ${lean.join("/")}`, {
    ...base,
    shape: "rect",
    ...plus,
    cap: "connect",
    kinds: lean,
  })
  probePaths(`4×4 plus + shrine, thinned by the oracle, tiles ${lean.join("/")}`, {
    ...base,
    shape: "rect",
    ...plus,
    cap: "trial",
    kinds: lean,
    thinByOracle: true,
  })
  for (const kinds of [undefined, lean])
    probePaths(`4×4 plus + shrine, cap connect, figures at every rim side, tiles ${(kinds ?? ["all"]).join("/")}`, {
      ...base,
      shape: "rect",
      ...plus,
      cap: "connect",
      figureShare: 1,
      kinds,
    })
  for (const [label, shape] of shapes.slice(1, 3))
    probePaths(`expert: ${label}, cap connect, figures at every rim side, apart required`, {
      ...base,
      shape: "rect",
      ...shape,
      cap: "connect",
      figureShare: 1,
      requiresApart: true,
    })
  for (const [label, shape] of shapes)
    probePaths(`${label}, cap connect, apart required`, {
      ...base,
      shape: "rect",
      ...shape,
      cap: "connect",
      requiresApart: true,
    })
}
