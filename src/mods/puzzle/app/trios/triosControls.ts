import { useTranslation } from "react-i18next"
import type { ControlStep } from "@/ui/molecules/ControlsBlock"
import { arrows, key, pad } from "@/ui/atoms/glyphs"

/** The keys and pad buttons for the controls block: an amulet, then picking it up or putting it back. */
export const useTriosControls = (): ControlStep[] => {
  const { t } = useTranslation("common")
  return [
    { keys: [arrows], pad: [pad("dpad")], label: t("trios.controls.move") },
    { keys: [key("Enter")], pad: [pad("a")], label: t("trios.controls.pick") },
  ]
}
