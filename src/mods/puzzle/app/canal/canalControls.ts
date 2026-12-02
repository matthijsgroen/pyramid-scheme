import { useTranslation } from "react-i18next"
import type { ControlStep } from "@/ui/molecules/ControlsBlock"
import { arrows, key, pad } from "@/ui/atoms/glyphs"

/** The keys and pad buttons for the controls block: a square, the channel picked up there, then dug on. */
export const useCanalControls = (): ControlStep[] => {
  const { t } = useTranslation("common")
  return [
    { keys: [arrows], pad: [pad("dpad")], label: t("canal.controls.move") },
    { keys: [key("Enter")], pad: [pad("a")], label: t("canal.controls.grab") },
    { keys: [arrows], pad: [pad("dpad")], label: t("canal.controls.dig") },
    { keys: [key("Esc")], pad: [pad("b")], label: t("canal.controls.drop") },
    { keys: [key("N")], pad: [pad("y")], label: t("canal.controls.dry") },
  ]
}
