import type { LineStatus } from "@/mods/puzzle/game/canal/canalState"

/**
 * How the canal's logical state is drawn (docs/instructions/puzzle-screens.md: the family renders states, the
 * skin renders pixels). The board emits ground, channel (dug or given), the river and the field, and a count that
 * is open, met or over; the skin decides what each looks like.
 */
export type CanalSkin = {
  /** A square of ground. */
  ground: string
  /** The bank around the board. */
  bank: string
  /** A stretch the player dug. */
  water: string
  /** A stretch the board opened with: lined with stone, so it reads as there before the player came. */
  givenBed: string
  given: string
  /** Water running the finished channel. */
  flowing: string
  /** The X on a square the player marked dry. */
  dry: string
  /** The river's and the field's openings. */
  inlet: string
  outlet: string
  count: Record<LineStatus, string>
  /** A count the current hint reads. */
  litCount: string
  /** The hint's own marking, and nothing else on this board is hatched (puzzle-screens.md: one marking, one meaning). */
  hatch: string
  /** A ring round a square the hint argues from. */
  evidence: string
}

/**
 * The irrigation canal, which is what the mechanic IS (canal.md, theming): the river in, a field out. The haul
 * road and the tomb corridor wait until a role asks for them.
 */
const CANAL: CanalSkin = {
  ground: "fill-amber-900/70 stroke-amber-950",
  bank: "fill-stone-800",
  water: "stroke-sky-400",
  givenBed: "stroke-stone-400",
  given: "stroke-sky-600",
  flowing: "stroke-cyan-200",
  dry: "stroke-amber-200/80",
  inlet: "fill-sky-400 stroke-sky-800",
  outlet: "fill-lime-500 stroke-lime-700",
  count: { open: "fill-amber-100", met: "fill-amber-100/35", over: "fill-red-400" },
  litCount: "fill-amber-300",
  hatch: "stroke-amber-300",
  evidence: "stroke-sky-200",
}

export const skinFor = (): CanalSkin => CANAL
