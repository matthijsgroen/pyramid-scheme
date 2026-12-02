import type { FC } from "react"
import { useTranslation } from "react-i18next"

// Read below the board, never in the way of it (docs/instructions/puzzle-screens.md): what the board is first,
// what the player does last, and the given stretches only on a board that has some.
export const CanalRules: FC<{ given: boolean }> = ({ given }) => {
  const { t } = useTranslation("common")
  return (
    <ul className="list-disc space-y-1 pl-4">
      <li>{t("canal.rules.one")}</li>
      <li>{t("canal.rules.counts")}</li>
      {given && <li>{t("canal.rules.given")}</li>}
      <li>{t("canal.rules.dig")}</li>
      <li>{t("canal.rules.dry")}</li>
    </ul>
  )
}
