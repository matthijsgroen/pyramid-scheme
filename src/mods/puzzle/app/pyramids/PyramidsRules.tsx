import type { FC } from "react"
import { useTranslation } from "react-i18next"

// Read below the board, never in the way of it (docs/instructions/puzzle-screens.md).
export const PyramidsRules: FC = () => {
  const { t } = useTranslation("common")
  return (
    <ul className="list-disc space-y-1 pl-4">
      <li>{t("pyramids.rules.heights")}</li>
      <li>{t("pyramids.rules.sight")}</li>
      <li>{t("pyramids.rules.enter")}</li>
    </ul>
  )
}
