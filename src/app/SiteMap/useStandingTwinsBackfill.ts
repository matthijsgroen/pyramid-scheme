import { useEffect, useRef } from "react"
import type { JourneyAPI } from "@/app/state/useJourneys"
import type { AssembleFor } from "./cellIdentity"
import { assemblerFor } from "./assemblerFor"
import { standingTwinsOf } from "./standingTwins"

/**
 * Forgets a standing cell a save wrote under a name two cells shared (`standingTwinsOf`), once per save, on the first
 * launch that has this code (`standingTwinsVersion`). Only the floors a save stands on are assembled, after mount.
 */
export const useStandingTwinsBackfill = (
  journeys: Pick<JourneyAPI, "journeysNeedingStandingTwins" | "setStandingTwins">,
  assembleFor: (journeyId: string) => AssembleFor = assemblerFor
) => {
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    const outstanding = journeys.journeysNeedingStandingTwins()
    if (!outstanding.length) return
    done.current = true
    for (const stored of outstanding)
      journeys.setStandingTwins(stored.journeyId, standingTwinsOf(stored, assembleFor(stored.journeyId)))
  }, [journeys, assembleFor])
}
