import type { StoredJourneyStateV3 } from "@/app/state/useJourneys"
import { findByAddress, floorOfAddress, isPlaceAddress, type AssembleFor } from "./cellIdentity"

/** Which of a save's standing cells to forget: the one it stands on now, and those it remembers per pyramid. */
export type StandingTwins = { current: boolean; levels: number[] }

/**
 * THE STANDING CELLS A SAVE WROTE UNDER A NAME TWO CELLS SHARED. Before a cell's ordinal twin got a name of its own
 * (`cellAddress`), walking up to a shut door could write the corridor in front of it under the name of the corridor
 * behind it, and the save then stood behind the bars. Such a name now means the first of the two, which may not be
 * where the player was; the save resumes at its last place (`positionKey`), the one it walked there from.
 */
export const standingTwinsOf = (
  stored: Pick<StoredJourneyStateV3, "levelNr" | "standingKey" | "pyramidPositions">,
  assembleFor: AssembleFor
): StandingTwins => {
  const hasTwin = (levelNr: number, address: string | null | undefined): boolean => {
    if (!address || isPlaceAddress(address)) return false
    const floor = floorOfAddress(address)
    const grid = assembleFor(levelNr, floor)
    return !!grid && findByAddress(grid, floor, `${address}+1`) !== null
  }
  return {
    current: hasTwin(stored.levelNr, stored.standingKey),
    levels: Object.entries(stored.pyramidPositions ?? {})
      .filter(([levelNr, { standingKey }]) => hasTwin(Number(levelNr), standingKey))
      .map(([levelNr]) => Number(levelNr)),
  }
}
