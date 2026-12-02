import type { FC } from "react"
import { useTranslation } from "react-i18next"

// Read below the board, never in the way of it (docs/instructions/puzzle-screens.md). A board with colour held
// fixed does not mention colour: a board only lists what it affords.
export const TriosRules: FC<{ features: 3 | 4 }> = ({ features }) => {
  const { t } = useTranslation("common")
  return (
    <ul className="list-disc space-y-1 pl-4">
      <li>{t(features === 4 ? "trios.rules.piecesColour" : "trios.rules.pieces")}</li>
      <li>{t("trios.rules.trio")}</li>
      <li>{t("trios.rules.rows")}</li>
      <li>{t("trios.rules.overlap")}</li>
      <li>{t("trios.rules.enter")}</li>
    </ul>
  )
}
