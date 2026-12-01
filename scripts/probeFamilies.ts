#!/usr/bin/env tsx
/**
 * GENERATION PROBES for proposed puzzle families: draws boards per setting, checks each against a brute-force
 * oracle for uniqueness, and counts which rungs the technique solver used. The numbers in
 * docs/game-design/puzzles/{map-colouring,coupled-durations,paths}.md come from this script.
 * Run: yarn tsx scripts/probeFamilies.ts [map|durations|paths] [boards]
 */
import {
  DURATION_RUNGS,
  countTimetables,
  generateDurations,
  hourCrossings,
  solveDurations,
  type DurationOptions,
  type DurationRung,
} from "../src/mods/puzzle/game/probes/coupledDurations"
import {
  PATH_RUNGS,
  countLays,
  generatePaths,
  solvePaths,
  type Ends,
  type PathOptions,
  type PathRung,
} from "../src/mods/puzzle/game/probes/paths"
import {
  MAP_RUNGS,
  countColourings,
  generateMap,
  solveMap,
  type MapOptions,
} from "../src/mods/puzzle/game/probes/mapColouring"

const [family = "all", boardsArg = "200"] = process.argv.slice(2)
const BOARDS = Number(boardsArg)

const spread = (values: number[]) => {
  if (!values.length) return "-"
  const sorted = [...values].sort((a, b) => a - b)
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  return `${sorted[0]}–${sorted[sorted.length - 1]} (mean ${mean.toFixed(1)})`
}

const tally = <T extends string>(rungs: readonly T[], used: T[][]) =>
  rungs.map(rung => {
    const perBoard = used.map(steps => steps.filter(step => step === rung).length)
    return `${rung}: ${perBoard.filter(Boolean).length}/${used.length} boards, ${perBoard.reduce((a, b) => a + b, 0)} uses`
  })

const probeMap = (label: string, options: MapOptions) => {
  let unique = 0
  let drawn = 0
  let redraws = 0
  let unsolved = 0
  const used: (typeof MAP_RUNGS)[number][][] = []
  const steps: number[] = []
  const givens: number[] = []
  for (let seed = 1; seed <= BOARDS; seed++) {
    const board = generateMap(seed, options)
    if (!board) continue
    drawn++
    redraws += board.redraws
    if (countColourings(board.map) === 1) unique++
    const solve = solveMap(board.map, options.cap)
    if (!solve.solved) unsolved++
    used.push(solve.steps.map(step => step.rung))
    steps.push(solve.steps.length)
    givens.push(board.map.givens.filter(given => given !== undefined).length)
  }
  console.log(`\n## map ${label}`)
  console.log(`boards ${drawn}/${BOARDS}, unique ${unique}, redraws (not ${options.colours}-colourable) ${redraws}`)
  console.log(`givens ${spread(givens)} of ${options.provinces}; steps ${spread(steps)}`)
  if (unsolved) console.log(`the ladder up to ${options.cap} leaves ${unsolved} boards unsolved`)
  for (const line of tally(MAP_RUNGS, used)) console.log(`  ${line}`)
}

const probeDurations = (label: string, options: DurationOptions) => {
  let unique = 0
  let attempts = 0
  const boards: number[] = []
  const used: DurationRung[][] = []
  const steps: number[] = []
  const blanks: number[] = []
  const crossings: number[] = []
  let joined = 0
  for (let seed = 1; seed <= BOARDS; seed++) {
    const drawn = generateDurations(seed, options)
    if (!drawn) continue
    boards.push(seed)
    attempts += drawn.attempts
    if (drawn.joined) joined++
    if (countTimetables(drawn.board) === 1) unique++
    const solve = solveDurations(drawn.board, options.cap)
    used.push(solve.steps.map(step => step.rung))
    steps.push(solve.steps.length)
    blanks.push(drawn.board.given.filter(time => time === undefined).length)
    crossings.push(hourCrossings(drawn.board, solve.steps, drawn.times))
  }
  console.log(`\n## durations ${label}`)
  console.log(`boards ${boards.length}/${BOARDS} (${attempts} draws, ${joined} joined), unique ${unique}`)
  console.log(`blank times ${spread(blanks)}; steps ${spread(steps)}; hour crossings ${spread(crossings)}`)
  for (const line of tally(DURATION_RUNGS, used)) console.log(`  ${line}`)
}

if (family === "all" || family === "durations") {
  const expert = {
    minuteStep: 15,
    travellers: 2,
    legsBefore: [1, 3] as [number, number],
    legsAfter: [1, 2] as [number, number],
    totalChance: 0,
    eitherChance: 0,
  }
  for (const cap of ["backward", "meet", "total", "split"] as const) {
    const totals = cap === "total" || cap === "split" ? 0.5 : 0
    probeDurations(`2 travellers, quarter hours, cap ${cap}`, {
      ...expert,
      cap,
      totalChance: totals,
      eitherChance: cap === "split" ? 0.4 : 0,
    })
  }
  probeDurations("2 travellers, quarter hours, cap meet, meet required", {
    ...expert,
    cap: "meet",
    requires: ["meet"],
  })
  probeDurations("3 travellers, five minutes, cap split, split required", {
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
  let redundant = 0
  const used: PathRung[][] = []
  const steps: number[] = []
  const hands: number[] = []
  const challenge: number[] = []
  const apartKept: number[] = []
  for (let seed = 1; seed <= BOARDS; seed++) {
    const drawn = generatePaths(seed, options)
    if (!drawn) {
      failed++
      continue
    }
    attempts += drawn.attempts
    if (countLays(drawn.board) === 1) unique++
    // The challenge carries the board only when the tiles alone would lay more than one way.
    if (countLays({ ...drawn.board, groups: [], apart: [] }) === 1) redundant++
    const solve = solvePaths(drawn.board, options.cap)
    used.push(solve.steps.map(step => step.rung))
    steps.push(solve.steps.length)
    hands.push(drawn.board.hand.length)
    challenge.push(drawn.board.groups.length + drawn.board.apart.length)
    apartKept.push(drawn.board.apart.length)
  }
  console.log(`\n## paths ${label}`)
  console.log(`boards ${used.length}/${BOARDS} (${attempts} draws, ${failed} seeds gave up), unique ${unique}`)
  console.log(`unique with the challenge struck (challenge redundant): ${redundant}`)
  console.log(
    `hand ${spread(hands)}; challenge lines ${spread(challenge)} (apart ${spread(apartKept)}); steps ${spread(steps)}`
  )
  for (const line of tally(PATH_RUNGS, used)) console.log(`  ${line}`)
}

if (family === "all" || family.startsWith("paths")) {
  const base = { width: 4, height: 4, pillars: 0, shrine: false, roads: 0, minHand: 3 }
  const settings: [Ends, PathRung, number][] = [
    ["closed", "stock", 8],
    ["closed", "trial", 8],
    ["inner", "connect", 8],
    ["inner", "trial", 8],
    ["open", "trial", 6],
  ]
  for (const [ends, cap, hand] of settings) {
    if (family !== "paths" && family !== "all" && family !== `paths-${ends}`) continue
    const rules = { ends, cap, hand }
    probePaths(`${ends} ends, 3×4 rect + 1 pillar, hand ≤${hand}, cap ${cap}`, {
      ...base,
      ...rules,
      shape: "rect",
      width: 4,
      height: 3,
      pillars: 1,
    })
    probePaths(`${ends} ends, 4×4 ell + shrine + road, hand ≤${hand}, cap ${cap}`, {
      ...base,
      ...rules,
      shape: "ell",
      shrine: true,
      roads: 1,
    })
    probePaths(`${ends} ends, 4×4 plus + shrine, hand ≤${hand}, cap ${cap}`, {
      ...base,
      ...rules,
      shape: "plus",
      shrine: true,
    })
  }
  if (family === "all" || family === "paths" || family === "paths-apart")
    for (const ends of ["inner", "open"] as const)
      probePaths(`${ends} ends, 4×4 plus + shrine, group members struck before apart pairs`, {
        ...base,
        ends,
        cap: "trial",
        hand: ends === "open" ? 6 : 8,
        shape: "plus",
        shrine: true,
        groupsFirst: true,
      })
  if (family === "all" || family === "paths" || family === "paths-apart")
    for (const ends of ["inner", "open"] as const)
      probePaths(`${ends} ends, 4×4 plus + shrine, groups may shrink to one figure`, {
        ...base,
        ends,
        cap: "trial",
        hand: ends === "open" ? 6 : 8,
        shape: "plus",
        shrine: true,
        groupsFirst: true,
        minGroup: 1,
      })
  if (family === "all" || family === "paths" || family === "paths-apart")
    for (const cap of ["connect", "trial"] as const)
      probePaths(`inner ends, 4×4 plus + shrine, apart rung required, cap ${cap}`, {
        ...base,
        ends: "inner",
        cap,
        hand: 8,
        shape: "plus",
        shrine: true,
        groupsFirst: true,
        minGroup: 1,
        requiresApart: true,
      })
}

if (family === "map-oracle") {
  for (const colours of [3, 4])
    probeMap(`${colours} colours, 7×7, 16 provinces, thinned by the oracle`, {
      width: 7,
      height: 7,
      provinces: 16,
      colours,
      cap: "chain",
      thinByOracle: true,
    })
}

if (family === "all" || family === "map") {
  for (const colours of [3, 4])
    for (const cap of MAP_RUNGS)
      for (const [width, provinces] of [
        [6, 12],
        [7, 16],
        [8, 22],
      ])
        probeMap(`${colours} colours, ${width}×${width}, ${provinces} provinces, cap ${cap}`, {
          width,
          height: width,
          provinces,
          colours,
          cap,
        })
}
