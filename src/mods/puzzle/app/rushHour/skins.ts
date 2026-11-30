import { RUSH_HOUR_META } from "@/mods/puzzle/game/rushHour/meta"
import marketGround from "@/assets/rushHour/market/ground.webp"
import marketPiece2 from "@/assets/rushHour/market/piece2.webp"
import marketPiece3 from "@/assets/rushHour/market/piece3.webp"
import marketPlayer from "@/assets/rushHour/market/player.webp"
import marketWall from "@/assets/rushHour/market/wall.webp"
import quayGround from "@/assets/rushHour/quay/ground.webp"
import quayPiece2 from "@/assets/rushHour/quay/piece2.webp"
import quayPiece3 from "@/assets/rushHour/quay/piece3.webp"
import quayPlayer from "@/assets/rushHour/quay/player.webp"
import quayWall from "@/assets/rushHour/quay/wall.webp"
import { faceFor, withAmbience } from "../faceFor"

/**
 * What this mechanic's place looks like, and how a room works out which place it is.
 *
 * **Three faces: nowhere, a market lane and a quay.** `default` is deliberately no place at all — blocks in
 * lanes, told apart by their shape and their size. `market` is the same board painted as sledges jammed in an
 * Egyptian market street, which is what lets the family carry the `trade` tag (`meta.ts`); `quay` paints it
 * as barges moored along a stone quay on the Nile, for `water`.
 *
 * **A face either paints itself or it does not.** A painted face fills `art`, and the board stretches each
 * image over the box it had already sized; a face that leaves `art` undefined keeps the plain fills below
 * and nothing else changes. So a third face is a table entry and a block of sentences, not a change to the
 * board (`docs/game-design/art-pipeline.md`: rush hour pieces).
 */
export type RushHourSkin = {
  /** Which place this is, as its own name — the goal, the rules and every hint sentence are keyed on it. */
  name: string
  /** The ground the lanes are cut into, and the line between two cells. */
  ground: string
  seam: string
  /**
   * A wash laid over a painted ground, as CSS gradients.
   *
   * **The street and the cargo standing on it are made of the same brown**, and a board where everything
   * shares one hue reads as a single flat slab however good the sprites are. The wash relights the ground —
   * sun on the sand at the head of the lane falling to shade at its foot — so the sledges have something to
   * stand on rather than something to blend into. Painted faces only: a plain face has no ground to wash.
   */
  groundWash?: string
  /** A piece that is in the way, and the player's own. Shapes, not just fills — see the board. */
  piece: string
  pieceEdge: string
  player: string
  playerEdge: string
  /** The way out, on the east edge of the player's own lane. */
  exit: string
  /**
   * A walled cell, and the stripes across it.
   *
   * **It has to read as a DIFFERENT KIND of thing from a piece, not as a darker one.** Dark-on-dark was the
   * first attempt and it failed in play: the eye takes a black cell on a stone ground for empty floor, and a
   * board where you cannot see what pinned you is unreadable. So the cell is hatched — the one treatment on
   * this board that no piece wears, and one that survives being small.
   */
  wall: string
  wallHatch: string
  /** What a hint argues from and the piece it is ABOUT. */
  evidence: string
  focus: string
  /** What the player's piece wears as it leaves (`puzzle-screens.md`: the board finishes before "solved"). */
  celebrate: string
  /**
   * The painted face, if this one has been drawn.
   *
   * **Each image is stretched over the box the board already computed**, which is what keeps the art
   * honest: a piece's length is decided by the grid and the picture obeys it, so a hull can never claim a
   * cell it does not own (`rush-hour.md`: length is the grid's to decide). A vertical piece is the horizontal
   * image turned 90°, which only works because the art carries no lighting direction.
   */
  art?: { ground: string; piece2: string; piece3: string; player: string; wall: string }
  /** The ground is water: a piece moving off a cell leaves a ring on it (`useWake.ts`). */
  wake?: boolean
}

const SKINS: Record<string, RushHourSkin> = {
  /**
   * **Blocks in a stone frame** — the plainest possible face, and the one the mechanic reads as before it
   * is dressed as anywhere. Everything that carries meaning is geometry: a piece's LENGTH is how many
   * cells it owns, its long axis is the lane it may slide along, and the player's own piece is the one
   * with a nose pointing at the way out.
   *
   * **The player's piece is a shape before it is a colour.** It is the one piece on the board whose
   * identity a player must never doubt, and colour alone would fail a player who reads no hue
   * (`puzzle-screens.md`: the skin renders pixels) — so it carries a pointed end no other piece has, and the
   * amber is the second signal rather than the first.
   */
  default: {
    name: "default",
    ground: "bg-stone-900",
    seam: "rgb(120 113 108 / 0.25)",
    piece: "bg-stone-600",
    pieceEdge: "border-stone-500",
    player: "bg-amber-500",
    playerEdge: "border-amber-300",
    exit: "bg-amber-400/70",
    wall: "bg-stone-950 ring-1 ring-stone-500/60 ring-inset",
    wallHatch: "rgba(214,211,209,0.38)",
    evidence: "ring-sky-300/60",
    focus: "ring-amber-300",
    celebrate: "animate-flare",
  },

  /**
   * **The market lane** — the same blockade as a street of loaded sledges, and the face that lets this
   * family claim `trade`.
   *
   * **The painted pieces say the same things the plain ones did, and say them the same way.** Length is
   * still the rule and still comes from the grid; the player's own is still the one piece with a pointed
   * end, now a prow rather than a clipped corner. What the art adds is the second signal on top of the
   * first — warm cedar against the grey working sledges — never a signal of its own.
   *
   * The walled cell keeps its hatch over the painted slab, because a stone block that reads as cargo is
   * the exact failure the hatch exists to prevent (see `wall` above).
   */
  market: {
    name: "market",
    ground: "bg-stone-900",
    seam: "rgb(120 113 108 / 0.25)",
    // Sun on the sand at the head of the lane, cooling to a violet shade at its foot: the shade is the half
    // that does the work, because a cool ground is what the warm cargo has to be warm AGAINST.
    groundWash:
      "linear-gradient(170deg, rgb(238 214 168 / 0.62) 0%, rgb(198 165 118 / 0.42) 40%, rgb(64 58 84 / 0.46) 100%)",
    // **The shadow is what puts a sledge ON the street rather than printed on it**, and it is cast from the
    // sprite's own alpha, so it follows the hull and the runners rather than the cell box.
    piece: "bg-transparent brightness-95 saturate-75 drop-shadow-[0_3px_3px_rgb(24_16_8_/_0.6)]",
    pieceEdge: "border-stone-500/70",
    // **The player's own is the warm one.** The working sledges are cooled and dulled a shade and its cedar
    // is pushed the other way, so the piece that matters is the only warm thing in the lane — still the
    // second signal, behind the prow (see `default` above).
    player: "bg-transparent saturate-125 brightness-110 drop-shadow-[0_4px_5px_rgb(24_16_8_/_0.65)]",
    playerEdge: "border-amber-300",
    exit: "bg-amber-400/70",
    wall: "bg-stone-950 ring-1 ring-stone-500/60 ring-inset",
    wallHatch: "rgba(214,211,209,0.22)",
    evidence: "ring-sky-300/60",
    focus: "ring-amber-300",
    celebrate: "animate-flare",
    art: {
      ground: marketGround,
      piece2: marketPiece2,
      piece3: marketPiece3,
      player: marketPlayer,
      wall: marketWall,
    },
  },

  /**
   * **The quay** — the blockade as reed barges moored along a stone quay, and the face that dresses the
   * family for `water`.
   *
   * The same two signals as the market: the player's own is the one boat with a pointed prow, and the only
   * warm cedar among straw-coloured barges. The walled cell is a granite bollard, stone among reed and wood,
   * and keeps its hatch for the reason `wall` gives. The ground is water, so a boat that moves leaves rings
   * where it was (`wake`).
   */
  quay: {
    name: "quay",
    ground: "bg-[#28322a]",
    seam: "rgb(168 190 160 / 0.18)",
    // Daylight on the water at the head of the lane, deepening at its foot, so the straw hulls float on
    // something darker than themselves.
    groundWash: "linear-gradient(170deg, rgb(190 205 170 / 0.22) 0%, rgb(20 30 26 / 0.4) 100%)",
    // A soft shadow under a floating hull: wider and lighter than a sledge's on sand.
    piece: "bg-transparent brightness-95 saturate-75 drop-shadow-[0_4px_6px_rgb(8_16_12_/_0.55)]",
    pieceEdge: "border-stone-500/70",
    player: "bg-transparent saturate-125 brightness-110 drop-shadow-[0_5px_7px_rgb(8_16_12_/_0.6)]",
    playerEdge: "border-amber-300",
    exit: "bg-amber-400/70",
    wall: "bg-stone-950 ring-1 ring-stone-500/60 ring-inset",
    wallHatch: "rgba(214,211,209,0.2)",
    evidence: "ring-sky-300/60",
    focus: "ring-amber-300",
    celebrate: "animate-flare",
    art: {
      ground: quayGround,
      piece2: quayPiece2,
      piece3: quayPiece3,
      player: quayPlayer,
      wall: quayWall,
    },
    wake: true,
  },
}

/** Which place this room is, resolved the way every family resolves it (`app/faceFor.ts`). */
export const skinFor = (
  role: string | string[] | undefined,
  theme: string | undefined,
  board = 0,
  room?: string
): RushHourSkin =>
  withAmbience(
    SKINS[faceFor(RUSH_HOUR_META.faces, role, theme, Object.keys(SKINS), board, room)] ?? SKINS.default,
    theme
  )
