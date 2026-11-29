import type { Difficulty } from "@/data/difficultyLevels"
import type { ForkShape } from "@/game/forkShape"

// Ctx shape matches src/game/siteAssembler.ts's ResolveKeyRequirements (minus the familyId
// dispatch param, already implied by which FamilyMeta this sits on) — kept as a local,
// self-contained type rather than importing it, so this file stays dependency-free.
/**
 * Every themed role a journey can ask for. A board of bare numbers reads as no place in particular, so it
 * belongs in every one of them: such a family carries all of these.
 */
export const EVERY_THEME = [
  "agriculture",
  "cosmos",
  "funerary",
  "judgement",
  "light",
  "scribe",
  "sky",
  "trade",
  "water",
]

/**
 * Which face a bare-number board wears for each theme: a palette (`app/numberFaces.ts`) where one is drawn,
 * the plain stone everywhere else. Shared by every number family, so one hall dresses them all alike.
 */
export const NUMBER_BOARD_FACES: Record<string, string[]> = {
  ...Object.fromEntries(EVERY_THEME.map(role => [role, ["default"]])),
  water: ["nile"],
  light: ["lamplight"],
  judgement: ["lapis"],
}

export type FamilyKeyRequirementResolverCtx = {
  journeyId: string
  floorIndex: number
  pathIndex: number
  familyOrdinal: number
  encounterArgs?: unknown
}
export type FamilyKeyRequirementResolver = (ctx: FamilyKeyRequirementResolverCtx) => string[] | undefined

/** How the map draws a room of a family that works a mechanism. The family declares it, so the map never
 * guesses a drawing from what the room is for. */
export type FamilyDrawing = {
  /** The marker the room wears at every rank: "lever" is the lever glyph, "mechanism" the family's own
   * `icon`. This is also the whole drawing wherever `art` is not painted. */
  marker: "lever" | "mechanism"
  /** Furniture drawn beside the marker where it is painted: "lever" at a rank that has its three pieces,
   * "standingTorch" the shared one, unlit or lit by the control's position. Unset: the marker alone. */
  art?: "lever" | "standingTorch"
}

// Plain data describing a registered encounter family — no React/app dependency, so
// world-gen (src/worldGen/) can read it directly via allFamilyMeta.ts alongside the app's
// own family registry (src/app/families/familyRegistry.ts), which re-exports this type.
export type FamilyMeta = {
  id: string
  ownerMod: string
  tags: string[]
  icon: string
  color: string
  /** How a room of this family is drawn on the map. Unset on a family that works no mechanism; a mechanism's
   * room whose family declares none is drawn as the "mechanism" marker. */
  drawing?: FamilyDrawing
  // Priority for the reward-weight fill-order allocator (docs/mods/ARCHITECTURE.md's placement
  // pipeline, folded into the keys-and-locks solver's placement model) — 0-100 scale, higher fills
  // first, 0 = never eligible for this pool. Treasure (100) always has loot and fills
  // first; a plain puzzle room (60) only gets what's left once treasure's guaranteed slots
  // are spoken for; a gate/trap/shop/tableau (0) either isn't a reward candidate at all or
  // is filled by its own dedicated mechanism (a shop's stock, a tableau's hieroglyph
  // fragment) — explicit DSL authoring or a system that targets it directly, never this
  // generic pool, even though a shop has real capacity (several stock slots).
  rewardPriority: number
  /**
   * A finished room of this family is walked back INTO, rather than only repositioned on like every
   * other completed cell (src/app/SiteMap/useSiteNavigation.ts).
   *
   * For a family whose room hands over one of several things it holds, one per visit: a switch leaves
   * open the one way out it routes its beam to, and without a second visit the branches it shut would
   * hold content nothing could ever reach. The cost of the choice is the walk back, not the content.
   * The board starts fresh, unless the family also claims `stateIsTheMechanism` below.
   */
  reEnterable?: boolean
  /**
   * What the room ASKS OF THE PLAYER standing in it, as the i18n key of the prompt beside the explorer
   * (src/app/SiteMap/SiteMapScreen.tsx): the switch asks for its mirrors to be turned, the stall to be
   * looked over. The player is already in the room — the prompt opens what stands there and moves nobody
   * — so the words are about working the thing, never about going in.
   *
   * A family that names none, or whose mod is switched off, gets a prompt honest for any room.
   */
  invitation?: string
  /**
   * The board of this family IS the mechanism the room works, so what the player left it on outlives the
   * solve and the room reopens on it.
   *
   * The switch standing in a fork is what this exists for: how its mirrors lie is which way out stands
   * open, so a board offered dark would deny the door the player can see standing open beside it. Every
   * other family's board is a question that has been answered, and its moves have nothing left to say.
   */
  stateIsTheMechanism?: boolean
  /**
   * Pressing this room's arrival prompt IS the whole interaction — no board is ever offered, and the
   * family's own `generate`/`Component` never run for it (src/app/SiteMap/useSiteNavigation.ts).
   *
   * A lever has nothing to solve and nothing to look at: the position it is thrown to is written the
   * moment the prompt is taken, the same way walking into the exit chamber or a staircase acts on the
   * spot rather than opening a screen first. `stateIsTheMechanism` alone does not imply this — the
   * lightbeam switch also carries no separate "solve", but its board is a real thing the player works,
   * so it keeps its screen; this is for the family that has none at all.
   */
  actsOnArrival?: boolean
  /**
   * Somebody stands in this family's room. They stand north of the stop of a designed room fit for them
   * (prefabChecks.fitsActor), beside the node anywhere else; a designed room pinned to such a node must be fit.
   */
  actor?: true
  // How many reward slots a node of this family exposes. Default 1 (an ordinary node bears one
  // reward, like a chest or a puzzle-chain position). A shop is the one family that overrides it
  // (6): its node carries a `rewards[]` stock array of this length, filled by the mods that place
  // into it (positional currency assignment), each priced by the
  // shop. Distinct from rewardPriority: priority is fill order, capacity is slot count.
  rewardCapacity?: number
  // First difficulty tier this family may be allocated at (its catalogue debut, per
  // docs/game-design/PUZZLE_FAMILIES.md / TRAP_FAMILIES.md). The gen-time encounter allocator
  // only draws a family into a role's pool for slots at or above this tier. Unset = "starter"
  // (eligible everywhere). Only meaningful for families the allocator picks by tag (puzzles,
  // traps); structural families (treasure/gate) leave it unset.
  minTier?: Difficulty
  // Alternative generators this family can be built by, offered in the playtesting bench and nowhere else
  // (docs/instructions/puzzle-screens.md: the puzzle lab). Unset = one generator, and no picker. A family
  // lists a name here while a second construction is being measured against the shipped one — lightbeam's
  // authored generator is the case it exists for — and the name reaches `generate` as FamilyContext.variant.
  // It is deliberately not part of world-gen: a variant is something a developer plays, not something a room
  // is authored to.
  variants?: string[]
  // Skins this family can wear (docs/instructions/puzzle-screens.md: the family renders states, the skin
  // pixels) — the `theme` values it recognises on FamilyContext. Unset = only its default skin. Playtesting
  // reads this to offer the themes a family actually has; an unlisted theme still falls back to the default
  // skin.
  themes?: string[]
  /**
   * Which of this family's own faces serve which ROLE — the shared role vocabulary on the left, this
   * family's own face ids on the right (docs/instructions/puzzle-screens.md: the role is the identity).
   *
   * **Out here rather than in the family's own skin file, which is where these maps used to live.** A
   * private map cannot be read by world-gen, and world-gen is what has to weigh a preferred role, warn
   * about a role no family dresses, and say which face a room will wear before it is opened.
   *
   * **A SET, because some places are wider than others**: a market moves oil, wine and grain, so canisters
   * names three under `trade` and a room wears one of them, picked from its own board's shape.
   *
   * **Every tag except `puzzle` needs an entry**, and `"default"` is a real answer — it says this family
   * already reads as that place without being asked. Star battle's default is stars on a dark ground, so
   * it declares `sky: ["default"]` rather than nothing: the claim that it can carry a night journey has to
   * be in the data, or a report reading the data will deny it.
   */
  faces?: Record<string, string[]>
  // This family's own completion precondition (e.g. a tableau's hieroglyph requirement) —
  // most families provide none. The one place a family declares "I gate on holding
  // something," right alongside its other facts, not a separate registry to remember.
  resolveKeyRequirements?: FamilyKeyRequirementResolver
  // How this family builds a board, and how it judges one (`docs/instructions/puzzle-screens.md`: seed
  // lists). Unset means the family generates live on every open, which is what every family did before there
  // were lists.
  seedable?: SeedableFamily
  /**
   * What a realisation of the `sequence` control tells core about its tiles and its door. Unset: the tiles wear
   * mark glyphs and the door shows the order (the pressure plate).
   *
   * `glyphs` are the signs the steps wear, one per step, in place of mark glyphs; the floor's marks then leave
   * them out. `hidesOrder` withholds the door until the player has read the order elsewhere (the procession
   * door's board), which the door record carries as `hidesOrder` and `orderReader` (this family's id).
   * `resembles` are mark glyphs that read as one of `glyphs` at marker size, left out of the marks as well.
   * `board` is the seedable family whose board the door carries, asked at the floor's tier with `variant(steps)`:
   * the world owes one list entry per door (src/game/seeds/enumerateConfigs.ts).
   */
  sequence?: {
    glyphs: readonly number[]
    hidesOrder: true
    resembles?: readonly number[]
    board?: { family: string; variant: (steps: number) => string }
  }
}

// --- Offline seed lists (`docs/instructions/puzzle-screens.md`: seed lists) ---------------------------------

// The slice of an encounter's context that reaches a generator. Deliberately narrower than the app's
// FamilyContext, and the narrowness is the point: `theme` picks a skin and never reaches generation, so
// leaving it out makes "the bucket key ignores whatever generation ignores" a fact of the type rather
// than a convention someone has to remember. Kept local and self-contained for the same reason
// FamilyKeyRequirementResolverCtx is.
export type FamilyGenerationCtx = {
  difficulty?: Difficulty
  variant?: string
  /** Which entry of the resolved bucket's seed list to build (src/game/seeds/boardIndex.ts). Reaches
   * generatePuzzle, never `resolveOptions`'s result — the bucket key is the options, so which board a
   * room draws cannot change which list it draws from. */
  boardIndex?: number
  /** The shape of the fork this room is, where it is one (src/game/forkShape.ts) — a generator that
   * lays a board out per way out needs to know how many there are and how they sit.
   *
   * The SHAPE, never the room's own `exits`: those carry a per-room gate key each, and a bucket key
   * built over them would be one bucket per room. There are three shapes, so there are three buckets.
   * What the board is drawn ON belongs to the Component, which reads the exits off FamilyContext. */
  forkShape?: ForkShape
}

// What solving an admitted board taught the offline pass. Reported by the CLI so a designer tuning a
// tier can see what its boards actually demand; deliberately not shipped in the artifact, since nothing
// at play time reads it.
export type Grade = {
  /** How many forced steps the ladder needed to settle the board. */
  steps: number
  /** The strongest technique the board actually demanded. */
  deepest?: string
}

declare const OPTIONS: unique symbol
/**
 * A family's own options type, seen from outside. FamilyMeta is not generic and lives in a
 * heterogeneous list, so the concrete type cannot survive to here — but keeping it opaque still stops
 * one family's options reaching another family's generator, which is the mistake a loop over all
 * families is positioned to make.
 */
export type FamilyOptions = { readonly [OPTIONS]: true }

/**
 * How a family opts into pre-generated seeds. Core enumerates, verifies and emits; a family only
 * declares these three, and learns nothing about lists, build steps or artifacts.
 */
export type SeedableFamily = {
  /** ctx -> the options object generate() is handed. Pure, no RNG: its hash is the bucket key. */
  resolveOptions: (ctx: FamilyGenerationCtx) => FamilyOptions
  /** `attempts` is a property of the call, not of the board — see the note in `seedable` below. */
  generate: (seed: number, options: FamilyOptions, attempts?: number) => unknown
  /** The generator's own acceptance gate. null means this board would have been rejected. */
  grade: (puzzle: unknown, options: FamilyOptions) => Grade | null
}

/**
 * Declares a family seedable, checked against its real options and puzzle types. The one cast that
 * erases them lives here rather than at each declaration site.
 *
 * `grade` must be the predicate the generator itself accepts a board on, not a second implementation
 * of it. Several families keep a nearest-miss board when no attempt hits the tier's required rungs, so
 * "did it throw" does not test acceptance — and a grade that drifted from the real gate would admit
 * seeds the generator would have rejected.
 *
 * `attempts` is a separate parameter rather than a field on the options, because the options are what
 * the bucket key hashes: the offline pass and play time ask for one attempt, the puzzle lab asks for
 * the full loop, and none of that may change which bucket a board belongs to.
 */
export const seedable = <O extends object, P>(family: {
  resolveOptions: (ctx: FamilyGenerationCtx) => O
  generate: (seed: number, options: O, attempts?: number) => P
  grade: (puzzle: P, options: O) => Grade | null
}): SeedableFamily => family as unknown as SeedableFamily
