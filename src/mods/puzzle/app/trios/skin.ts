/**
 * What an amulet board looks like. The family emits logical state only — a card's four feature values, picked,
 * hinted, a row filled, lit or refusing — and this decides the pixels (`docs/instructions/puzzle-screens.md`).
 * One skin until a site asks for another.
 *
 * **The three inks differ in lightness as much as in hue**, because colour is a feature and a colour-blind
 * player must still tell them apart (PUZZLE_FAMILIES.md, Trios: never red against green): lapis is dark,
 * terracotta the middle, gold light. On the dark card face that is three clearly separate greys.
 */
export const TRIOS_SKIN = {
  /** Lapis blue, terracotta, gold — indexed by the card's colour value, darkest first. */
  inks: ["oklch(0.56 0.17 262)", "oklch(0.68 0.16 40)", "oklch(0.87 0.15 90)"],
  /** A card on the table, raised from the stone it lies on. */
  card: "bg-[oklch(0.27_0.012_60)] border border-stone-600 shadow-[inset_1px_1px_0_rgba(255,255,255,0.08),0_2px_0_rgba(0,0,0,0.45)]",
  /**
   * A card tapped toward a trio: lit, lifted and outlined, so the eye finds the ones waiting for a third. It stays
   * on the table until three lit cards are a trio; only then does a row take them.
   */
  picked:
    "-translate-y-1 border-stone-100 ring-2 ring-stone-100 brightness-150 drop-shadow-[0_0_10px_rgba(255,244,214,0.55)]",
  /** The card a hint is about. Amber is the hint's colour and nothing else's. */
  hinted: "ring-3 ring-amber-400",
  /** The tray the rows sit in, and an empty slot in a row. */
  tray: "bg-stone-900/70 border border-stone-700",
  slot: "border border-dashed border-stone-600",
  /** A row that already held the trio just picked again: it catches the light. */
  again: "animate-trio-again",
  /** Three lit cards that are not a trio: they shake their heads on the table, then go dark. */
  refused: "animate-refuse",
  /** A boxed row during the completion run. */
  celebrate: "animate-flare ring-2 ring-amber-300",
} as const
