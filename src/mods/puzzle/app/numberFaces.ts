import { faceFor, withAmbience } from "./faceFor"
/**
 * The places a board of bare numbers can stand in, as colour alone.
 *
 * A number board reads as no place in particular, so it carries every theme (`EVERY_THEME`) and needs no
 * painted art to dress for one: the ground, the squares and the ink are enough. One palette per place,
 * shared by every number family, so a sudoku and a futoshiki in the same hall look like the same hall.
 *
 * Every palette is DARK, like the stone default: the marks each family lays over it (a pencilled note,
 * a conflict, the hint's ring) are picked for a dark ground and stay readable on all of them.
 */
export type NumberPalette = {
  /** The ground the grid is ruled on, a square to write in, and one the puzzle already wrote. */
  board: string
  cell: string
  given: string
  /** The edge of a square to write in, and of a given one. */
  edge: string
  givenEdge: string
  /** The ink of a written value, and of a given one. */
  ink: string
  givenInk: string
  /** A pencilled option. */
  note: string
  /** A square set aside (a number crossed out). */
  strike: string
  /** A mark between two squares (a sign, a total), and the same mark while the hint argues from it. */
  sign: string
  litSign: string
  /** The heavy rules and the light seams, as CSS colours. */
  wall: string
  seam: string
  /** The hint's hatching, the ring it argues from, and the square the player has picked. */
  hatch: string
  evidence: string
  focus: string
  /** The pad's keys: a value, the pencil, and a value that cannot go anywhere. */
  pad: { key: string; pencilKey: string; disabledKey: string; furniture: string }
}

export const NUMBER_FACES = {
  /** **Plain stone**: the dark chamber wall every grid family stands on before it is dressed. */
  stone: {
    strike: "border-stone-700 bg-stone-900 text-stone-400",
    board: "bg-stone-950",
    cell: "bg-stone-800",
    given: "bg-stone-700",
    edge: "border-stone-600",
    givenEdge: "border-stone-500",
    ink: "text-stone-100",
    givenInk: "text-amber-200",
    note: "text-sky-300",
    sign: "text-stone-300",
    litSign: "text-amber-300",
    wall: "rgb(214 211 209 / 0.85)",
    seam: "rgb(120 113 108 / 0.55)",
    hatch: "rgba(252,211,77,0.45)",
    evidence: "ring-amber-300",
    focus: "ring-sky-300",
    pad: {
      key: "border-stone-500 bg-stone-700 text-stone-100",
      pencilKey: "border-sky-600 bg-sky-950/60 text-sky-200",
      disabledKey: "border-stone-700 bg-stone-900 text-stone-600",
      furniture: "border-stone-600 bg-stone-800 hover:bg-stone-700",
    },
  },
  /** **The Nile at dusk**: deep green water, faience squares, the givens in lotus gold. */
  nile: {
    strike: "border-teal-900 bg-[#0b2a2e] text-teal-300/70",
    edge: "border-teal-800",
    givenEdge: "border-teal-600",
    sign: "text-teal-200",
    litSign: "text-[#f4d98b]",
    board: "bg-[#0b2a2e]",
    cell: "bg-[#12403f]",
    given: "bg-[#1a5552]",
    ink: "text-teal-50",
    givenInk: "text-[#f4d98b]",
    note: "text-cyan-300",
    wall: "rgb(153 246 228 / 0.8)",
    seam: "rgb(45 120 115 / 0.6)",
    hatch: "rgba(244,217,139,0.4)",
    evidence: "ring-amber-200/70",
    focus: "ring-amber-200",
    pad: {
      key: "border-teal-600 bg-[#12403f] text-teal-50",
      pencilKey: "border-cyan-500 bg-cyan-950/60 text-cyan-200",
      disabledKey: "border-teal-900 bg-[#0b2a2e] text-teal-800",
      furniture: "border-teal-700 bg-[#12403f] hover:bg-[#1a5552]",
    },
  },
  /** **Lamplight**: soot-dark stone warmed by a flame, the givens burning amber. */
  lamplight: {
    strike: "border-[#2a1d10] bg-[#120d08] text-amber-200/60",
    edge: "border-[#4a3418]",
    givenEdge: "border-amber-800",
    sign: "text-amber-200/80",
    litSign: "text-amber-300",
    board: "bg-[#120d08]",
    cell: "bg-[#2a1d10]",
    given: "bg-[#3b2913]",
    ink: "text-amber-50",
    givenInk: "text-amber-300",
    note: "text-orange-300",
    wall: "rgb(251 191 36 / 0.75)",
    seam: "rgb(146 98 40 / 0.55)",
    hatch: "rgba(255,237,180,0.4)",
    evidence: "ring-orange-200/70",
    focus: "ring-orange-200",
    pad: {
      key: "border-amber-700 bg-[#2a1d10] text-amber-50",
      pencilKey: "border-orange-500 bg-orange-950/60 text-orange-200",
      disabledKey: "border-stone-800 bg-[#120d08] text-stone-700",
      furniture: "border-amber-800 bg-[#2a1d10] hover:bg-[#3b2913]",
    },
  },
  /** **Lapis and gold**: the hall where the heart is weighed, gold leaf on blue stone. */
  lapis: {
    strike: "border-[#1b2a5c] bg-[#0d1533] text-indigo-300/70",
    edge: "border-[#2c3f7c]",
    givenEdge: "border-[#4a5c9a]",
    sign: "text-indigo-200",
    litSign: "text-[#e8c35a]",
    board: "bg-[#0d1533]",
    cell: "bg-[#1b2a5c]",
    given: "bg-[#24376f]",
    ink: "text-indigo-50",
    givenInk: "text-[#e8c35a]",
    note: "text-sky-300",
    wall: "rgb(232 195 90 / 0.85)",
    seam: "rgb(70 90 160 / 0.6)",
    hatch: "rgba(232,195,90,0.4)",
    evidence: "ring-[#e8c35a]/70",
    focus: "ring-[#e8c35a]",
    pad: {
      key: "border-[#4a5c9a] bg-[#1b2a5c] text-indigo-50",
      pencilKey: "border-sky-500 bg-sky-950/60 text-sky-200",
      disabledKey: "border-[#1b2a5c] bg-[#0d1533] text-indigo-900",
      furniture: "border-[#2c3f7c] bg-[#1b2a5c] hover:bg-[#24376f]",
    },
  },
} satisfies Record<string, NumberPalette>

export type NumberFace = keyof typeof NUMBER_FACES

/** The face names a number family knows: `default` is the plain stone. */
const KNOWN = ["default", ...Object.keys(NUMBER_FACES).filter(name => name !== "stone")]

/** Which palette this room's number board wears, resolved the way every family resolves its face (`faceFor.ts`). */
export const numberFaceFor = (
  faces: Record<string, string[]> | undefined,
  role: string | string[] | undefined,
  theme: string | undefined,
  room?: string
): NumberPalette =>
  withAmbience(NUMBER_FACES[faceFor(faces, role, theme, KNOWN, 0, room) as NumberFace] ?? NUMBER_FACES.stone, theme)
