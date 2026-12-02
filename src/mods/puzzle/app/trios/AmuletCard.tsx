import { useId, type FC } from "react"
import { featureOf, type Card } from "@/mods/puzzle/game/trios/trios"
import { TRIOS_SKIN } from "./skin"

const WIDTH = 120
const HEIGHT = 72
const SPACING = 38

/** Pyramid, sun disc, stone block — plain geometry, each in a box about 30 wide around its own centre. */
const Shape: FC<{ shape: number; x: number; fill: string }> = ({ shape, x, fill }) => {
  const common = { fill, stroke: "currentColor", strokeWidth: 3, strokeLinejoin: "round" as const }
  if (shape === 0)
    return (
      <polygon
        points={`${x - 16},${HEIGHT / 2 + 14} ${x + 16},${HEIGHT / 2 + 14} ${x},${HEIGHT / 2 - 15}`}
        {...common}
      />
    )
  if (shape === 1) return <circle cx={x} cy={HEIGHT / 2} r={15} {...common} />
  return <rect x={x - 14} y={HEIGHT / 2 - 14} width={28} height={28} {...common} />
}

/**
 * One amulet: one to three shapes side by side, in one ink, open, striped or solid. The stripes run level so
 * they never read as the hint's diagonal hatching (puzzle-screens.md: a treatment means one thing).
 */
export const AmuletCard: FC<{ card: Card }> = ({ card }) => {
  // An id safe inside `url(#…)`: React's own carries characters a fill reference does not take.
  const stripes = `trio-stripes-${useId().replace(/[^\w-]/g, "")}`
  const count = featureOf(card, "count") + 1
  const shape = featureOf(card, "shape")
  const fill = featureOf(card, "fill")
  const ink = TRIOS_SKIN.inks[featureOf(card, "colour")]
  const paint = fill === 0 ? "none" : fill === 1 ? `url(#${stripes})` : "currentColor"
  const first = WIDTH / 2 - ((count - 1) * SPACING) / 2
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="block h-auto w-full"
      style={{ color: ink }}
      aria-hidden
      focusable="false"
    >
      <defs>
        <pattern id={stripes} width={4} height={5} patternUnits="userSpaceOnUse">
          <rect width={4} height={2.2} fill="currentColor" />
        </pattern>
      </defs>
      {Array.from({ length: count }, (_, index) => (
        <Shape key={index} shape={shape} x={first + index * SPACING} fill={paint} />
      ))}
    </svg>
  )
}
