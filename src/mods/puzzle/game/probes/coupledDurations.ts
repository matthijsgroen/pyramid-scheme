import { mulberry32, shuffle } from "@/game/random"

// Generation probe for coupled durations (docs/game-design/puzzles/coupled-durations.md): no UI, no
// registration. Times are minutes since midnight; a board is a small graph of places where travellers' legs
// meet. It answers whether thinned boards stay unique and whether `meet` is a rung boards actually need.

export const DURATION_RUNGS = ["forward", "backward", "gap", "meet", "total", "boundary", "split"] as const
export type DurationRung = (typeof DURATION_RUNGS)[number]

const rankOf = (rung: DurationRung) => DURATION_RUNGS.indexOf(rung)
const BOUNDARY = rankOf("boundary")
const hourOf = (minutes: number) => Math.floor(minutes / 60)

/**
 * A step's own rung, plus `boundary` when its sum counts across the hour (10:45 + 30 = 11:15). Counting across
 * the hour is a rung of its own, below which a board keeps every such time printed.
 */
export const rungsUsed = (steps: readonly DurationStep[]): DurationRung[] =>
  steps.flatMap(step => (step.crosses ? [step.rung, "boundary" as const] : [step.rung]))

const allowed = (step: DurationStep, rank: number) => rankOf(step.rung) <= rank && (!step.crosses || rank >= BOUNDARY)

export type Leg = {
  from: number
  to: number
  /** The traveller whose road this leg is; -1 for a stretch two travellers walk together. */
  traveller: number
  /** Written on the leg; absent when the leg is blank. */
  minutes?: number
  /** Two lengths written on the leg, one of them true. */
  either?: [number, number]
}

/** A traveller's whole trip, printed as one span. */
export type Total = { traveller: number; from: number; to: number; minutes: number }

export type DurationBoard = {
  /** Clock times printed at each stop; blank stops are the answer. */
  given: (number | undefined)[]
  legs: Leg[]
  totals: Total[]
}

export type DurationStep = {
  rung: DurationRung
  stop?: number
  leg?: number
  minutes: number
  /** The traveller whose road carried the time here. */
  by?: number
  /** The sum or difference counts across the hour. */
  crosses?: boolean
}

/** The daylight window a board lives in, so no time wraps the face. */
export const DAY = { from: 6 * 60, to: 18 * 60 }

type State = { time: (number | undefined)[]; length: (number | undefined)[]; setBy: (number | undefined)[] }

const lengthOf = (leg: Leg) => leg.minutes

/** Stops where legs of two different travellers touch. */
export const meetingStops = (board: DurationBoard) =>
  board.given.map((_, stop) => {
    const travellers = new Set(board.legs.filter(leg => leg.from === stop || leg.to === stop).map(leg => leg.traveller))
    return travellers.size > 1
  })

/** The legs a total spans, walked from its start along one traveller's road. */
const spanOf = (board: DurationBoard, total: Total) => {
  const path: number[] = []
  for (let at = total.from; at !== total.to;) {
    const next = board.legs.findIndex(
      leg => leg.from === at && (leg.traveller === total.traveller || leg.traveller < 0)
    )
    if (next < 0) return []
    path.push(next)
    at = board.legs[next].to
  }
  return path
}

const startState = (board: DurationBoard): State => ({
  time: [...board.given],
  length: board.legs.map(lengthOf),
  setBy: board.given.map(() => undefined),
})

const inDay = (minutes: number) => minutes >= DAY.from && minutes <= DAY.to

/** A known time carried along a leg, labelled `meet` when it crosses from one traveller's road to another's. */
const carry = (board: DurationBoard, state: State, meeting: boolean[], rank: number): DurationStep | undefined => {
  const steps = carries(board, state, meeting).filter(step => allowed(step, rank))
  return steps.sort((a, b) => rankOf(a.rung) - rankOf(b.rung))[0]
}

const carries = (board: DurationBoard, state: State, meeting: boolean[]) =>
  board.legs.flatMap((leg, index): DurationStep[] => {
    const minutes = state.length[index]
    if (minutes === undefined) return []
    const forward = state.time[leg.from] !== undefined && state.time[leg.to] === undefined
    const backward = state.time[leg.to] !== undefined && state.time[leg.from] === undefined
    if (!forward && !backward) return []
    const source = forward ? leg.from : leg.to
    const stop = forward ? leg.to : leg.from
    // A time that reached a meeting along one road and leaves it along another traveller's own road.
    const crossed =
      meeting[source] &&
      leg.traveller >= 0 &&
      state.setBy[source] !== undefined &&
      state.setBy[source] !== leg.traveller
    const time = forward ? state.time[source]! + minutes : state.time[source]! - minutes
    const rung = crossed ? "meet" : forward ? "forward" : "backward"
    const crosses = hourOf(time) !== hourOf(state.time[source]!)
    return [{ rung, stop, leg: index, minutes: time, by: leg.traveller, crosses }]
  })

/** Two known times bracket a leg, so its length is their difference — or picks one of its two lengths. */
const gap = (board: DurationBoard, state: State, rank: number): DurationStep | undefined =>
  board.legs
    .flatMap((leg, index): DurationStep[] => {
      const from = state.time[leg.from]
      const to = state.time[leg.to]
      if (state.length[index] !== undefined || from === undefined || to === undefined) return []
      return [{ rung: "gap", leg: index, minutes: to - from, crosses: hourOf(from) !== hourOf(to) }]
    })
    .find(step => allowed(step, rank))

/** A printed span less the legs already known: the remainder is the last leg, or the far end of the trip. */
const total = (board: DurationBoard, state: State, rank: number): DurationStep | undefined =>
  board.totals
    .flatMap((span): DurationStep[] => {
      const legs = spanOf(board, span)
      const open = legs.filter(index => state.length[index] === undefined)
      const known = legs.reduce((sum, index) => sum + (state.length[index] ?? 0), 0)
      const from = state.time[span.from]
      const to = state.time[span.to]
      const by = span.traveller
      if (from !== undefined && to === undefined) {
        const minutes = from + span.minutes
        return [{ rung: "total", stop: span.to, minutes, by, crosses: hourOf(minutes) !== hourOf(from) }]
      }
      if (to !== undefined && from === undefined) {
        const minutes = to - span.minutes
        return [{ rung: "total", stop: span.from, minutes, by, crosses: hourOf(minutes) !== hourOf(to) }]
      }
      return open.length === 1 ? [{ rung: "total", leg: open[0], minutes: span.minutes - known }] : []
    })
    .find(step => allowed(step, rank))

const apply = (state: State, step: DurationStep) => {
  if (step.stop !== undefined) {
    state.time[step.stop] = step.minutes
    state.setBy[step.stop] = step.by
  } else if (step.leg !== undefined) state.length[step.leg] = step.minutes
}

/** A leg whose two times disagree with its length, a span that does not add up, or a time off the day. */
const broken = (board: DurationBoard, state: State) =>
  state.time.some(time => time !== undefined && !inDay(time)) ||
  board.legs.some((leg, index) => {
    const length = state.length[index]
    if (length !== undefined && length <= 0) return true
    if (leg.either && length !== undefined && !leg.either.includes(length)) return true
    const from = state.time[leg.from]
    const to = state.time[leg.to]
    return length !== undefined && from !== undefined && to !== undefined && to - from !== length
  }) ||
  board.totals.some(span => {
    const from = state.time[span.from]
    const to = state.time[span.to]
    const legs = spanOf(board, span)
    if (from !== undefined && to !== undefined && to - from !== span.minutes) return true
    return (
      legs.every(index => state.length[index] !== undefined) &&
      legs.reduce((sum, index) => sum + state.length[index]!, 0) !== span.minutes
    )
  })

const cheaper = (board: DurationBoard, state: State, meeting: boolean[], rank: number) => {
  const step = carry(board, state, meeting, rank)
  if (step?.rung !== "meet")
    return (
      step ?? (rank >= 2 ? gap(board, state, rank) : undefined) ?? (rank >= 4 ? total(board, state, rank) : undefined)
    )
  return (rank >= 2 ? gap(board, state, rank) : undefined) ?? step
}

/** Carry both lengths of a two-length leg until one breaks the board; the survivor is the leg's length. */
const split = (board: DurationBoard, state: State, meeting: boolean[], rank: number): DurationStep | undefined => {
  for (const [index, leg] of board.legs.entries()) {
    if (!leg.either || state.length[index] !== undefined) continue
    const alive = leg.either.filter(minutes => {
      const trial: State = { time: [...state.time], length: [...state.length], setBy: [...state.setBy] }
      trial.length[index] = minutes
      for (;;) {
        if (broken(board, trial)) return false
        const step = cheaper(board, trial, meeting, Math.min(rank, BOUNDARY))
        if (!step) return true
        apply(trial, step)
      }
    })
    if (alive.length === 1) return { rung: "split", leg: index, minutes: alive[0] }
  }
  return undefined
}

export const solveDurations = (board: DurationBoard, cap: DurationRung = "split") => {
  const rank = DURATION_RUNGS.indexOf(cap)
  const meeting = meetingStops(board)
  const state = startState(board)
  const steps: DurationStep[] = []
  for (;;) {
    if (broken(board, state)) return { solved: false, steps, state }
    if (state.time.every(time => time !== undefined)) return { solved: true, steps, state }
    const step =
      cheaper(board, state, meeting, rank) ?? (rank > BOUNDARY ? split(board, state, meeting, rank) : undefined)
    if (!step) return { solved: false, steps, state }
    steps.push(step)
    apply(state, step)
  }
}

/**
 * How many timetables keep every clue, up to `limit`, found without the ladder: every pick of the two-length
 * legs is solved as a linear system, and one that leaves a time free counts as many answers.
 */
export const countTimetables = (board: DurationBoard, limit = 2) => {
  const stops = board.given.length
  const choices = board.legs.flatMap((leg, index) => (leg.either ? [index] : []))
  let found = 0
  for (let pick = 0; pick < 1 << choices.length && found < limit; pick++) {
    const lengths = board.legs.map((leg, index) =>
      leg.either ? leg.either[(pick >> choices.indexOf(index)) & 1] : leg.minutes
    )
    const blank = lengths.flatMap((length, index) => (length === undefined ? [index] : []))
    const width = stops + blank.length
    const rows: number[][] = []
    const row = (cells: [number, number][], value: number) => {
      const line = Array.from({ length: width + 1 }, () => 0)
      for (const [at, factor] of cells) line[at] += factor
      line[width] = value
      rows.push(line)
    }
    board.given.forEach((time, stop) => time !== undefined && row([[stop, 1]], time))
    board.legs.forEach((leg, index) => {
      const length = lengths[index]
      const cells: [number, number][] = [
        [leg.to, 1],
        [leg.from, -1],
      ]
      if (length === undefined) row([...cells, [stops + blank.indexOf(index), -1]], 0)
      else row(cells, length)
    })
    board.totals.forEach(span =>
      row(
        [
          [span.to, 1],
          [span.from, -1],
        ],
        span.minutes
      )
    )
    const solution = eliminate(rows, width)
    if (solution === "none") continue
    if (solution === "many") return limit
    if (!solution.slice(0, stops).every(inDay) || !solution.slice(stops).every(length => length > 0)) continue
    found++
  }
  return found
}

/** Gauss–Jordan over the clue equations: the one solution, or whether there is none or many. */
const eliminate = (rows: number[][], width: number): number[] | "none" | "many" => {
  let rank = 0
  for (let column = 0; column < width && rank < rows.length; column++) {
    const pivot = rows.findIndex((line, at) => at >= rank && Math.abs(line[column]) > 1e-9)
    if (pivot < 0) continue
    ;[rows[rank], rows[pivot]] = [rows[pivot], rows[rank]]
    const lead = rows[rank][column]
    rows[rank] = rows[rank].map(value => value / lead)
    for (const [at, line] of rows.entries()) {
      if (at === rank || Math.abs(line[column]) < 1e-9) continue
      const factor = line[column]
      rows[at] = line.map((value, index) => value - factor * rows[rank][index])
    }
    rank++
  }
  if (rows.slice(rank).some(line => Math.abs(line[width]) > 1e-6)) return "none"
  if (rank < width) return "many"
  return Array.from({ length: width }, (_, column) =>
    Math.round(rows.find(line => Math.abs(line[column] - 1) < 1e-9)![width])
  )
}

export type DurationOptions = {
  /** Every length and start time is a multiple of this. */
  minuteStep: number
  travellers: number
  /** Legs each traveller walks alone before the meeting. */
  legsBefore: [number, number]
  /** Legs walked together after the meeting (the joined shape) or alone after it (the crossing shape). */
  legsAfter: [number, number]
  cap: DurationRung
  /** Chance per traveller that the trip's span is printed. */
  totalChance: number
  /** Chance per written leg that it is offered as one of two lengths. */
  eitherChance: number
  /** Rungs the solve must use; a board without them is redrawn. */
  requires?: DurationRung[]
  /** Redraw a schedule with any time after 12:00. */
  beforeNoon?: boolean
}

const between = (random: () => number, [low, high]: [number, number]) => low + Math.floor(random() * (high - low + 1))

/**
 * Travellers each walk to one meeting stop and then either walk on together (joined) or each go their own way
 * (crossing). Times are drawn first, then clues are struck in random order while the capped ladder finishes.
 */
export const generateDurations = (seed: number, options: DurationOptions) => {
  const random = mulberry32(seed)
  const step = options.minuteStep
  const pickLength = () => step * between(random, [Math.ceil(15 / step), Math.floor(75 / step)])
  for (let attempt = 0; attempt < 200; attempt++) {
    const legs: Leg[] = []
    const times: number[] = []
    const stop = (time: number) => times.push(time) - 1
    const joined = random() < 0.5
    const roads = Array.from({ length: options.travellers }, () =>
      Array.from({ length: between(random, options.legsBefore) }, pickLength)
    )
    const longest = Math.max(...roads.map(road => road.reduce((sum, length) => sum + length, 0)))
    const meetAt = step * Math.ceil((7 * 60 + 15 + longest + random() * 90) / step)
    const meeting = stop(meetAt)
    const starts: number[] = []
    roads.forEach((road, traveller) => {
      let at = meeting
      let time = meetAt
      for (const length of [...road].reverse()) {
        time -= length
        const from = stop(time)
        legs.push({ from, to: at, traveller, minutes: length })
        at = from
      }
      starts.push(at)
    })
    const ends: number[] = []
    const walkOn = (traveller: number) => {
      let at = meeting
      for (let leg = between(random, options.legsAfter); leg > 0; leg--) {
        const length = pickLength()
        const to = stop(times[at] + length)
        legs.push({ from: at, to, traveller, minutes: length })
        at = to
      }
      ends.push(at)
    }
    if (joined) walkOn(-1)
    else roads.forEach((_, traveller) => walkOn(traveller))
    if (!times.every(inDay)) continue
    if (options.beforeNoon && times.some(time => time > NOON)) continue

    const board: DurationBoard = { given: [...times], legs, totals: [] }
    starts.forEach((start, traveller) => {
      if (random() >= options.totalChance) return
      const end = ends[joined ? 0 : traveller]
      board.totals.push({ traveller, from: start, to: end, minutes: times[end] - times[start] })
    })
    for (const leg of legs)
      if (random() < options.eitherChance) {
        const decoy = leg.minutes! + step * (random() < 0.5 ? -1 : 1) * between(random, [1, 2])
        if (decoy <= 0) continue
        leg.either = random() < 0.5 ? [leg.minutes!, decoy] : [decoy, leg.minutes!]
        leg.minutes = undefined
      }
    // Times are the answer, so they go first; a leg is blanked only after no time can be.
    const strike = [
      ...shuffle(
        times.map((_, at) => ({ kind: "time" as const, at })),
        random
      ),
      ...shuffle(
        legs.map((_, at) => ({ kind: "leg" as const, at })),
        random
      ),
    ]
    for (const clue of strike) {
      if (clue.kind === "time") {
        board.given[clue.at] = undefined
        if (!solveDurations(board, options.cap).solved) board.given[clue.at] = times[clue.at]
      } else {
        const leg = board.legs[clue.at]
        const kept = { minutes: leg.minutes, either: leg.either }
        leg.minutes = undefined
        leg.either = undefined
        if (!solveDurations(board, options.cap).solved) Object.assign(leg, kept)
      }
    }
    const used = new Set(rungsUsed(solveDurations(board, options.cap).steps))
    if (!(options.requires ?? []).every(rung => used.has(rung))) continue
    return { board, times, joined, attempts: attempt + 1 }
  }
  return undefined
}

const NOON = 12 * 60

/** Whether a board's day runs past 12 o'clock, where a twelve-hour face reads 12 and then 1. */
export const passesNoon = (times: readonly number[]) => times.some(time => time > NOON)

/** Steps whose time lands on the other side of noon from the time it came from. */
export const noonCrossings = (board: DurationBoard, steps: readonly DurationStep[], times: readonly number[]) =>
  steps.filter(step => {
    if (step.stop === undefined || step.leg === undefined) return false
    const leg = board.legs[step.leg]
    const source = step.stop === leg.to ? leg.from : leg.to
    return times[step.stop] > NOON !== times[source] > NOON
  }).length
