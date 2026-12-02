import { useEffect, useMemo } from "react"
import { outstandingCorridorsByLevel } from "@/game/outstandingCorridors"
import { useGameStorage } from "@/support/useGameStorage"
import { journeys as journeyData, type Journey } from "@/data/journeys"
import { generateNewSeed } from "@/game/random"
import { progressState } from "@/game/sequence"
import { withWalked, type SequenceRead } from "@/game/sequenceReads"
import { persistentInteriorSeed } from "@/game/siteSeed"
import { useJourneyTranslations, type TranslatedJourney } from "@/app/translations/useJourneyTranslations"
import { hashString } from "@/support/hashString"
import { difficultyCompare, type Difficulty } from "@/data/difficultyLevels"
import { isPlaceAddress, keyOfAddress, sectionOfAddress } from "@/app/SiteMap/cellIdentity"
import type { RepairedExploration } from "@/app/SiteMap/repairFloorExploration"
import type { MechanismSlotBackfill } from "@/app/SiteMap/backfillMechanismSlots"
import { RELAID_FLOORS_VERSION } from "@/app/SiteMap/relaidPyramids"
import type { StandingTwins } from "@/app/SiteMap/standingTwins"

/** Bumped whenever stored floor summaries have to be re-derived from the floors themselves — because
 * the way they are computed changed, or because a release wrote wrong ones. 1 clears the summaries a
 * save kept from a visit it never finished, which went on lighting emptied pyramids on the map. See
 * rederiveFloorExploration. */
export const FLOOR_EXPLORATION_VERSION = 1

/** Bumped when a mechanism room's address changes, so its stored state and explored mark are copied to
 * the new address (backfillMechanismSlots). 1 is the slot that names the mechanism, not its family. */
export const MECHANISM_SLOT_VERSION = 1

/** Bumped when a standing cell a save wrote may name another cell now, so it is forgotten (standingTwinsOf). 1 is the
 * corridor in front of a door that was filed under the name of the corridor behind it. */
export const STANDING_TWINS_VERSION = 1

/** The position a mechanism sits in when it opens nothing — see src/game/siteTypes.ts, where it lives
 * because the assembler writes it onto cells and the domain layer holds no React. Re-exported here so
 * app callers reach it beside the save that stores it. */
export { MECHANISM_AT_REST } from "@/game/siteTypes"

/** Where the player stood in one pyramid, as the save's own position fields name it. */
export type PyramidPosition = { positionKey: string | null; standingKey: string | null }

export type StoredJourneyStateV3 = {
  journeyId: string

  levelNr: number

  completionCount: number
  active: boolean
  /** Cells explored in the site interior, keyed `${levelNr}:${sectionAddress}` and inside it `${floor}/${slot}` —
   *  what a cell IS, not where the carve put it (src/app/SiteMap/cellIdentity.ts). Persists across revisits;
   *  this is what the map restores from. */
  exploredCells?: Record<string, string[]>
  /** The last authored place (src/game/cellSlot.ts) the player stood on, as a cell address
   *  (src/app/SiteMap/cellIdentity.ts). A bend or bare fork carries no slot and never overwrites this —
   *  walking one only, since entering, leaves it at null (entrance). */
  positionKey?: string | null
  /** The cell the player is currently standing on, as a cell address — a corridor bend or bare fork
   *  included, unlike `positionKey`. Absent reads as "nowhere yet", which falls through to
   *  `positionKey` (see `useAssembledFloor`'s `explorerPos`). Cleared everywhere `positionKey` is,
   *  so a new level or a reset never resumes standing on the floor it left. */
  standingKey?: string | null
  /** Where the player stood in each pyramid they backed out of to the travel map, keyed `${levelNr}`: the
   *  `positionKey` and `standingKey` a return to it resumes at (`visitLevel`). Leaving a pyramid by its way out
   *  forgets its entry, so that return starts at the entrance; absent reads as the entrance. A cell the carve no
   *  longer has falls back to the entrance where the map resolves it (`useAssembledFloor`'s `explorerPos`). */
  pyramidPositions?: Record<string, PyramidPosition>
  interiorLevelNr: number | null // set when interior is open for a level; cleared on level advance
  // Names cells by address — `${levelNr}:${sectionAddress}#${floor}/${slot}` — so a re-carve moves the
  // cell and takes the entry with it.
  purchasedStock?: string[] // `${address}!${stockIndex}` of shop slots already bought
  /** Which POSITION each mechanism on this site stands in, keyed `${levelNr}:${mechanismAddress}`.
   *
   * The position, never the consequence. A mechanism whose current position opens nothing is a real
   * position and has an entry; absence means only that nobody has touched it, and the mechanism sits
   * at whatever its floor says it starts at. Storing which doors stood open instead cannot tell those
   * two apart, so a mechanism put into a position that opens nothing would spring back to the one it
   * starts in on the next load.
   *
   * A map, where the sibling fields above pack `address=value` into one string. Those hold SETS of
   * addresses; this holds a mapping, and storing a mapping as a mapping is both less code at every
   * read and one fewer thing whose correctness rests elsewhere. What keeps a packed entry parseable
   * is USABLE_LABEL in the assembler, which today admits only letters, digits, `_` and `-`; a map
   * needs no separator between key and value, so it does not care what that regex admits tomorrow.
   *
   * Which doors that position opens is read off the floor (src/game/mechanismDoors.ts), because the
   * mapping belongs to the grid and a save that carried it would go stale against a re-carve.
   *
   * The address is the mechanism's own cell address — authored, so a re-carve moves the cell and takes
   * the entry with it. Exactly one entry per mechanism, which is what a map gives for free. */
  mechanismStates?: Record<string, string>
  /** What play keeps beside a sequence whose door hides its order (src/game/sequenceReads.ts), keyed
   * `${levelNr}:${mechanismAddress}` as its position is: the steps ever walked, and whether the order was read.
   * Absent reads as nothing walked and nothing read. */
  sequenceReads?: Record<string, SequenceRead>
  // Corridor detector (collection-and-detector-design.md, found = noticed via proximity): both keyed
  // `${levelNr}:${sectionAddress}`. `known` = hidden corridors on floors the player has viewed; `found` =
  // ones the detector stopped them at. Outstanding (known \ found) drives the L3 pyramid + L4 travel
  // "unexplored corridor" markers.
  knownHiddenCorridors?: string[]
  foundHiddenCorridors?: string[]
  // Per-floor "still stuff to find here" summary, keyed `${levelNr}:${floorIndex}`, recomputed each
  // time a floor is viewed (the grid is assembled there, so it's cheap — the travel screen has only
  // configs and must not re-assemble). `open` = ungated unvisited content the player can just walk
  // to. `keySets` = key bundles for gated content (a tomb-key ward door, a tableau's hieroglyphs, …);
  // a bundle lights this floor once ALL its keys are held. Stored (not resolved here) so the travel
  // screen re-checks against the CURRENTLY-held keys — a newly-earned key lights a pyramid the player
  // already left, no re-assembly. Keys are opaque ids (mod-owned); this names no mod.
  floorExploration?: Record<string, { open: boolean; keySets: string[][] }>
  /** Which derivation of `floorExploration` is stored, so wrong summaries are recomputed from the
   *  floors rather than waiting for a visit that the wrong summary is itself provoking. */
  floorExplorationVersion?: number
  /** Which mechanism-slot copy this save has been through, so the backfill runs once per save. */
  mechanismSlotVersion?: number
  /** Which re-laying of shipped pyramids this save has been through (RELAID_FLOORS_VERSION), so the step that
   *  forgets a place on a re-laid floor runs once per save. */
  relaidFloorsVersion?: number
  /** Which standing-cell repair this save has been through (STANDING_TWINS_VERSION), so it runs once per save. */
  standingTwinsVersion?: number
}

export type CombinedJourneyState = StoredJourneyStateV3 & {
  /** Active on a first run. A finished journey made active again is being revisited: no run is under way. */
  inProgress: boolean
  randomSeed: number
  progressPercentage: number
  journey: TranslatedJourney
}

/** Mechanism states to save: the writes, or what to write given the states saved when the write lands. */
export type MechanismWrites =
  ReadonlyMap<string, string> | ((stored: ReadonlyMap<string, string>) => ReadonlyMap<string, string>)

export type JourneyAPI = {
  activeJourneyId: string | undefined
  maxDifficulty: Difficulty
  // Both resolve once the write is persisted. Callers that immediately show the expedition must
  // await them: `useJourneys()` is not a context, so every other instance only learns the new
  // levelNr through the store's subscribe callback, which fires after the write lands. Mounting
  // PyramidExpedition before that leaves it seeded with the level the player just left.
  startJourney: (journey: Journey) => Promise<unknown>
  /** Enters pyramid `levelNr` from the travel map, where the player stood in it when they last backed out of it to
   *  the map (`pyramidPositions`), or at its entrance; where they stand now is remembered for the pyramid they left. */
  visitLevel: (journeyId: string, levelNr: number) => Promise<unknown>
  /** Makes `journeyId` the active journey with site `levelNr`'s interior open and the explorer standing at
   *  `address` (null: the entrance), starting the journey if it never was. A develop-mode jump. With
   *  `walked` the cell is written down explored, as walking onto it would, so he can move from it. */
  enterAt: (journeyId: string, levelNr: number, address: string | null, walked?: boolean) => Promise<unknown>
  nextJourneySeed: (journeyId: string) => number
  getJourney: (journeyId: string) => CombinedJourneyState | undefined
  completeJourney: () => void
  cancelJourney: () => void
  completeLevel: () => void
  /** Writes journey `journeyId` down as played to its end — every site completed, none under way — with each
   * `{ levelNr, address }` explored. Explored cells already in the save stay. */
  finishJourney: (journeyId: string, explored: readonly { levelNr: number; address: string }[]) => Promise<unknown>
  /** Every cell explored on any level of the journey, as `${levelNr}:${address}`. */
  exploredAddresses: (journeyId: string) => ReadonlySet<string>
  /** `address` is the cell read off the grid with `cellAddress` — it carries the authoring section the
   * entry is filed under. */
  markCellExplored: (address: string) => void
  /** Saves whose floor summaries predate the current derivation — see useFloorExplorationBackfill. */
  journeysNeedingFloorRederive: () => StoredJourneyStateV3[]
  setRepairedExploration: (journeyId: string, repaired: RepairedExploration) => void
  /** Saves whose mechanism rooms may still be filed under their earlier address — see useMechanismSlotBackfill. */
  journeysNeedingMechanismSlots: () => StoredJourneyStateV3[]
  setMechanismSlotBackfill: (journeyId: string, copied: MechanismSlotBackfill) => void
  /** Saves not yet through the current re-laying of shipped pyramids — see useRelaidFloorsBackfill. */
  journeysNeedingRelaidFloors: () => StoredJourneyStateV3[]
  /** Stamps the save; with `resumeAtEntrance` it also forgets where the save stands and keeps the level it is on, and
   *  it forgets the remembered position of each pyramid in `relaidLevels`. */
  setRelaidFloors: (
    journeyId: string,
    resumeAtEntrance: boolean,
    relaidLevels?: readonly number[],
    exploredCells?: Record<string, string[]>
  ) => void
  /** Saves not yet through the current standing-cell repair — see useStandingTwinsBackfill. */
  journeysNeedingStandingTwins: () => StoredJourneyStateV3[]
  /** Stamps the save, and forgets the standing cell of each one `twins` names; the place it resumes at stays. */
  setStandingTwins: (journeyId: string, twins: StandingTwins) => void
  /** This level's exploration, by section: the cell keys the map restores from. */
  getExploredCells: (journeyId: string) => Record<string, string[]>
  /** Records `address` as the live cell the player is standing on (`standingKey`), and — unless it
   *  names a bend or bare fork, a cell with no slot (src/game/cellSlot.ts) — as `positionKey`, the
   *  place a save resumes at. */
  updatePosition: (journeyId: string, address: string) => void
  /** `null` closes the interior, which happens when the player leaves it by the way out: the pyramid's remembered
   *  position is forgotten, so a return starts at the entrance. */
  setInteriorLevel: (journeyId: string, levelNr: number | null) => void
  // The two shop members name a cell by its `${sectionAddress}#${floor}/${slot}` address, which
  // the caller reads off the cell with `cellAddress`. The level is added here, as for exploration.
  markShopSlotPurchased: (address: string, stockIndex: number) => void
  getPurchasedShopSlots: (journeyId: string) => ReadonlySet<string>
  /** The mechanism at `address` now stands at `stateId`, replacing whatever position it stood at before
   * rather than joining it — see mechanismStates. */
  setMechanismState: (address: string, stateId: string) => void
  /** Several mechanisms' new states in one write, so a move and what it causes are saved together. */
  setMechanismStates: (writes: MechanismWrites) => void
  /** The position every mechanism on this level currently stands in, keyed by its cell address. */
  getMechanismStates: (journeyId: string) => ReadonlyMap<string, string>
  /** Steps a walk crossed of sequences that hide their order, by the sequence's address. */
  recordWalkedSteps: (walked: readonly { address: string; steps: readonly number[]; atDone?: boolean }[]) => void
  /** The order of the sequence at `address` was read at its door: it stays read, and the run starts again from its
   * first step, both in one write. A second read writes nothing. */
  readSequence: (address: string) => void
  /** What play keeps beside each hiding sequence on this level, keyed by its address. */
  getSequenceReads: (journeyId: string) => ReadonlyMap<string, SequenceRead>
  registerHiddenCorridors: (sectionAddresses: string[]) => void
  markCorridorFound: (sectionAddress: string) => void
  getFoundHiddenCorridors: (journeyId: string) => ReadonlySet<string>
  getOutstandingHiddenCorridorCount: (journeyId: string) => number
  /** The same corridors, counted per pyramid of the journey (by levelNr). */
  getOutstandingHiddenCorridorsByLevel: (journeyId: string) => ReadonlyMap<number, number>
  registerFloorExploration: (
    journeyId: string,
    levelNr: number,
    floorIndex: number,
    open: boolean,
    keySets: string[][]
  ) => void
  // 1-based levelNrs of this journey's pyramids that still hold unvisited content given the passed
  // held keys — ungated content, or gated content whose full key bundle the player now holds (a ward
  // door's key, a tableau's hieroglyphs, …). Empty set = nothing to go back for. Read cheaply on the
  // travel screen from the persisted floorExploration summary; names no mod (keys are opaque ids).
  getUnexploredLevels: (
    journeyId: string,
    heldKeys: ReadonlySet<string>,
    /** Only bundles asking for a key this accepts count, and ungated content never does: what a held key of that
     * kind opened since the floor was saved. */
    via?: (keyId: string) => boolean
  ) => ReadonlySet<number>
}

const knownJourneyIds = journeyData.map(j => j.id)

/** `j` with the cell at `address` written down explored on level `levelNr`, filed by its section's authoring address. */
const withExplored = (j: StoredJourneyStateV3, levelNr: number, address: string): StoredJourneyStateV3 => {
  const cellKey = keyOfAddress(address)
  const sectionKey = `${levelNr}:${sectionOfAddress(address)}`
  const keys = j.exploredCells?.[sectionKey] ?? []
  if (keys.includes(cellKey)) return j
  return { ...j, exploredCells: { ...(j.exploredCells ?? {}), [sectionKey]: [...keys, cellKey] } }
}

/** A level's entries of a level-keyed record, by the address under the level. */
const atLevelMap = (levelNr: number, entries: Record<string, string> | undefined): Map<string, string> => {
  const prefix = `${levelNr}:`
  return new Map(
    Object.entries(entries ?? {})
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => [key.slice(prefix.length), value])
  )
}

/** The save standing where the player stood in pyramid `levelNr` when they last backed out of it, or at its entrance. */
const standingIn = (j: StoredJourneyStateV3, levelNr: number) => {
  const back = j.pyramidPositions?.[levelNr]
  return { positionKey: back?.positionKey ?? null, standingKey: back?.standingKey ?? null }
}

/** The save leaving the pyramid it stands in for pyramid `levelNr`. Backed out of the interior to the map, where the
 * player stood is written down for a return; then the save stands where they stood in `levelNr`. */
const leavingFor = (j: StoredJourneyStateV3, levelNr: number) => {
  const pyramidPositions = { ...j.pyramidPositions }
  if (j.interiorLevelNr === j.levelNr) {
    const positionKey = j.positionKey ?? null
    const standingKey = j.standingKey ?? null
    if (positionKey === null && standingKey === null) delete pyramidPositions[j.levelNr]
    else pyramidPositions[j.levelNr] = { positionKey, standingKey }
  }
  const remembered = j.pyramidPositions || Object.keys(pyramidPositions).length > 0 ? { pyramidPositions } : {}
  return { ...remembered, ...standingIn({ ...j, pyramidPositions }, levelNr) }
}

/** A journey other than the one set off on: one journey is active at a time. */
const leftBehind = (j: StoredJourneyStateV3): StoredJourneyStateV3 =>
  j.active ? { ...j, active: false, interiorLevelNr: null } : j

/** The pyramid positions without `levelNr`'s. */
const forgetting = (j: StoredJourneyStateV3, levelNr: number) => {
  if (!j.pyramidPositions?.[levelNr]) return {}
  const { [levelNr]: _left, ...pyramidPositions } = j.pyramidPositions
  return { pyramidPositions }
}

// Module constants, not inline literals: a fresh literal on every render makes every consumer of
// useOfflineStorage look like a different default to anything comparing by identity.
export const INITIAL_STORAGE_VERSIONS = { journeys: 3, inventory: 1, answers: 1 }
const NO_JOURNEYS: StoredJourneyStateV3[] = []

const freshJourney = (journeyId: string): StoredJourneyStateV3 => ({
  journeyId,
  levelNr: 1,
  completionCount: 0,
  active: true,
  interiorLevelNr: null,
  // Born current: a journey started under this release has never been keyed any other way.
  mechanismSlotVersion: MECHANISM_SLOT_VERSION,
  relaidFloorsVersion: RELAID_FLOORS_VERSION,
  standingTwinsVersion: STANDING_TWINS_VERSION,
})

export const useJourneys = (): JourneyAPI => {
  const [storageVersions, setStorageVersion, versionLoaded] = useGameStorage<{
    journeys: number
    inventory: number
    answers: number
  }>("storageVersions", INITIAL_STORAGE_VERSIONS)
  const translatedJourneys = useJourneyTranslations()
  const [journeys, setJourneys] = useGameStorage<StoredJourneyStateV3[]>("journeys", NO_JOURNEYS)

  useEffect(() => {
    if (versionLoaded && storageVersions.journeys !== 3) {
      // Hard reset on version mismatch — no migration from prior versions
      setStorageVersion(prev => ({ ...prev, journeys: 3 })).then(() => {
        setJourneys([])
      })
    }
  }, [setJourneys, setStorageVersion, storageVersions.journeys, versionLoaded])

  return useMemo(
    () => createJourneysV3Api({ journeys, setJourneys, journeyData: translatedJourneys }),
    [translatedJourneys, journeys, setJourneys]
  )
}

export const createJourneysV3Api = ({
  journeys,
  journeyData,
  setJourneys,
}: {
  journeys: StoredJourneyStateV3[]
  journeyData: TranslatedJourney[]
  setJourneys: (
    value: StoredJourneyStateV3[] | ((prev: StoredJourneyStateV3[]) => StoredJourneyStateV3[])
  ) => Promise<unknown> | void
}): JourneyAPI => {
  const activeJourneyId = journeys.find(j => j.active && knownJourneyIds.includes(j.journeyId))?.journeyId

  /**
   * The level a write belongs to, read HERE — on the render that called — and never inside a
   * `setJourneys` updater.
   *
   * An updater runs a microtask after the call (`useOfflineStorage`'s setValue awaits its load promise
   * before applying), by which point `completeLevel`/`visitLevel` may have moved `levelNr` on. A key
   * built in there files the write under a level the player never opened. Everything below that keys by
   * level takes it from here instead; the one writer that outlives the level it describes — the floor
   * exploration recorder, which fires as the interior unmounts — is handed its level outright.
   */
  const levelOf = (journeyId: string | undefined) => journeys.find(j => j.journeyId === journeyId)?.levelNr ?? 1

  // Sites with an interior are persistent, revisitable places: the random seed must stay stable
  // across replays so a previously explored layout still matches on return. Tombs are one such
  // site — a single multi-floor place explored incrementally, never a reshuffled replay.
  const isPersistentInterior = (journey: Journey) => !!journey.siteConfigs?.length

  const getJourney = (journeyId: string): CombinedJourneyState | undefined => {
    const journeyState = journeys.find(j => j.journeyId === journeyId)
    if (!journeyState) return undefined
    const journeyInfo = journeyData.find((j): j is TranslatedJourney => j.id === journeyId)
    if (!journeyInfo) return undefined
    const progressPercentage = Math.min(((journeyState.levelNr ?? 1) - 1) / journeyInfo.levelCount, 1)
    // Persistent interiors (pyramids and tombs) are revisitable sites — their seed must never
    // move, or a completed run's explored cells stop matching the (now different) layout.
    const randomSeed = isPersistentInterior(journeyInfo)
      ? persistentInteriorSeed(journeyId)
      : generateNewSeed(hashString(journeyId), journeyState.completionCount + 1)
    return {
      ...journeyState,
      inProgress: journeyState.active && journeyState.completionCount === 0,
      journey: journeyInfo,
      randomSeed,
      progressPercentage,
    }
  }

  const nextJourneySeed = (journeyId: string) => {
    const info = getJourney(journeyId)
    return generateNewSeed(hashString(journeyId), (info?.completionCount ?? 0) + 1)
  }

  const startJourney = (journey: Journey) => {
    const existing = journeys.find(j => j.journeyId === journey.id)
    if (existing) {
      const alreadyCompletedRun = isPersistentInterior(journey) && existing.levelNr > journey.levelCount
      return Promise.resolve(
        setJourneys(prev =>
          prev.map(j =>
            j.journeyId === journey.id
              ? alreadyCompletedRun
                ? {
                    ...j,
                    active: true,
                    levelNr: 1,
                    ...standingIn(j, 1),
                    interiorLevelNr: null,
                  }
                : { ...j, active: true }
              : leftBehind(j)
          )
        )
      )
    }
    return Promise.resolve(setJourneys(prev => [...prev.map(leftBehind), freshJourney(journey.id)]))
  }

  const enterAt: JourneyAPI["enterAt"] = (journeyId, levelNr, address, walked) =>
    Promise.resolve(
      setJourneys(prev => {
        const placed = (j: StoredJourneyStateV3): StoredJourneyStateV3 => ({
          ...(address && walked ? withExplored(j, levelNr, address) : j),
          active: true,
          levelNr,
          interiorLevelNr: levelNr,
          // A save resumes only at an authored place, as updatePosition files one; a corridor is only stood on.
          positionKey: address && isPlaceAddress(address) ? address : null,
          standingKey: address,
        })
        const others = prev.map(j => (j.journeyId === journeyId ? placed(j) : leftBehind(j)))
        return prev.some(j => j.journeyId === journeyId) ? others : [...others, placed(freshJourney(journeyId))]
      })
    )

  const completeJourney = () => {
    if (!activeJourneyId) return
    const journey = journeyData.find(j => j.id === activeJourneyId)
    // Persistent interiors don't re-randomize on replay, so completing one again shouldn't bump
    // the count past 1 — it only ever means "first time" once the site itself is revisitable.
    const capCompletionCount = journey && isPersistentInterior(journey)
    setJourneys(prev =>
      prev.map(j =>
        j.journeyId === activeJourneyId
          ? {
              ...j,
              active: false,
              completionCount: capCompletionCount ? Math.max(j.completionCount, 1) : j.completionCount + 1,
              positionKey: null,
              standingKey: null,
              interiorLevelNr: null,
            }
          : j
      )
    )
  }

  const visitLevel = (journeyId: string, targetLevelNr: number) =>
    Promise.resolve(
      setJourneys(prev =>
        prev.map(j =>
          j.journeyId === journeyId
            ? {
                ...j,
                active: true,
                levelNr: targetLevelNr,
                ...leavingFor(j, targetLevelNr),
                interiorLevelNr: null,
              }
            : leftBehind(j)
        )
      )
    )

  const cancelJourney = () => {
    if (!activeJourneyId) return
    setJourneys(prev =>
      prev.map(j => (j.journeyId === activeJourneyId ? { ...j, active: false, interiorLevelNr: null } : j))
    )
  }

  const completeLevel = () => {
    if (!activeJourneyId) return
    setJourneys(prev =>
      prev.map(j =>
        j.journeyId === activeJourneyId
          ? {
              ...j,
              levelNr: j.levelNr + 1,
              positionKey: null,
              standingKey: null,
              interiorLevelNr: null,
            }
          : j
      )
    )
  }

  // Persistent interiors keep their count at 1, as completeJourney does.
  const finishJourney: JourneyAPI["finishJourney"] = (journeyId, explored) => {
    const levelCount = journeyData.find(j => j.id === journeyId)?.levelCount ?? 1
    const finished = (j: StoredJourneyStateV3): StoredJourneyStateV3 => ({
      ...explored.reduce((acc, { levelNr, address }) => withExplored(acc, levelNr, address), j),
      levelNr: levelCount + 1,
      completionCount: Math.max(j.completionCount, 1),
      active: false,
      interiorLevelNr: null,
      positionKey: null,
      standingKey: null,
    })
    return Promise.resolve(
      setJourneys(prev =>
        prev.some(j => j.journeyId === journeyId)
          ? prev.map(j => (j.journeyId === journeyId ? finished(j) : j))
          : [...prev, finished(freshJourney(journeyId))]
      )
    )
  }

  const exploredAddresses = (journeyId: string): ReadonlySet<string> => {
    const j = journeys.find(j => j.journeyId === journeyId)
    return new Set(
      Object.entries(j?.exploredCells ?? {}).flatMap(([section, keys]) => keys.map(key => `${section}#${key}`))
    )
  }

  const markCellExplored = (address: string) => {
    if (!activeJourneyId) return
    const levelNr = levelOf(activeJourneyId)
    setJourneys(prev => prev.map(j => (j.journeyId === activeJourneyId ? withExplored(j, levelNr, address) : j)))
  }

  // Stamped on every journey, exploration or not: the stamp is then an exact record of which saves have
  // been through this release.
  const journeysNeedingFloorRederive = () =>
    journeys.filter(j => j.floorExplorationVersion !== FLOOR_EXPLORATION_VERSION)

  // Both halves land together: the summary is read off the mended record, so storing one without the
  // other would leave the map drawing a different floor than the marker is describing.
  const setRepairedExploration = (journeyId: string, repaired: RepairedExploration) => {
    setJourneys(prev =>
      prev.map(j =>
        j.journeyId === journeyId ? { ...j, ...repaired, floorExplorationVersion: FLOOR_EXPLORATION_VERSION } : j
      )
    )
  }

  // Stamped on every journey, for the same reason: the stamp is the exact record of which saves have
  // been copied, which is what a later release reads before it drops the old keys.
  const journeysNeedingMechanismSlots = () => journeys.filter(j => j.mechanismSlotVersion !== MECHANISM_SLOT_VERSION)

  // Merged into what is stored NOW, never written over it: the other backfills of the same launch write
  // exploration from their own snapshots, and a state the player has already set under the new address
  // outranks the copy of an old one.
  const setMechanismSlotBackfill = (journeyId: string, copied: MechanismSlotBackfill) => {
    setJourneys(prev =>
      prev.map(j => {
        if (j.journeyId !== journeyId) return j
        const exploredCells = { ...(j.exploredCells ?? {}) }
        for (const [section, keys] of Object.entries(copied.exploredCells))
          exploredCells[section] = [...new Set([...(exploredCells[section] ?? []), ...keys])]
        return {
          ...j,
          exploredCells,
          mechanismStates: { ...copied.mechanismStates, ...(j.mechanismStates ?? {}) },
          mechanismSlotVersion: MECHANISM_SLOT_VERSION,
        }
      })
    )
  }

  // Stamped on every journey, standing or not, so the stamp is the exact record of which saves came through.
  const journeysNeedingRelaidFloors = () => journeys.filter(j => j.relaidFloorsVersion !== RELAID_FLOORS_VERSION)

  const setRelaidFloors = (
    journeyId: string,
    resumeAtEntrance: boolean,
    relaidLevels: readonly number[] = [],
    exploredCells?: Record<string, string[]>
  ) => {
    setJourneys(prev =>
      prev.map(j =>
        j.journeyId === journeyId
          ? {
              ...j,
              ...(resumeAtEntrance ? { positionKey: null, standingKey: null } : {}),
              ...(exploredCells ? { exploredCells } : {}),
              ...relaidLevels.reduce<Partial<StoredJourneyStateV3>>(
                (kept, levelNr) => ({ ...kept, ...forgetting({ ...j, ...kept }, levelNr) }),
                {}
              ),
              relaidFloorsVersion: RELAID_FLOORS_VERSION,
            }
          : j
      )
    )
  }

  // Stamped on every journey, standing or not, so the stamp is the exact record of which saves came through.
  const journeysNeedingStandingTwins = () => journeys.filter(j => j.standingTwinsVersion !== STANDING_TWINS_VERSION)

  const setStandingTwins = (journeyId: string, twins: StandingTwins) => {
    setJourneys(prev =>
      prev.map(j => {
        if (j.journeyId !== journeyId) return j
        const pyramidPositions = j.pyramidPositions && { ...j.pyramidPositions }
        for (const levelNr of twins.levels)
          if (pyramidPositions?.[levelNr])
            pyramidPositions[levelNr] = { ...pyramidPositions[levelNr], standingKey: null }
        return {
          ...j,
          ...(twins.current ? { standingKey: null } : {}),
          ...(pyramidPositions ? { pyramidPositions } : {}),
          standingTwinsVersion: STANDING_TWINS_VERSION,
        }
      })
    )
  }

  const getExploredCells = (journeyId: string): Record<string, string[]> => {
    const j = journeys.find(j => j.journeyId === journeyId)
    if (!j) return {}
    const prefix = `${j.levelNr}:`
    const result: Record<string, string[]> = {}
    for (const [key, cells] of Object.entries(j.exploredCells ?? {})) {
      if (key.startsWith(prefix)) result[key.slice(prefix.length)] = cells
    }
    return result
  }

  // `standingKey` is written unconditionally — it is the live cell, bends and bare forks included, that
  // `useAssembledFloor` draws the explorer at. `positionKey` (the place a save resumes at) keeps its own
  // guard: only an address naming a place (src/game/cellSlot.ts) overwrites it, since a bend or bare
  // fork has no authored name to resume at and leaves the last recorded place standing.
  const updatePosition = (journeyId: string, address: string) => {
    setJourneys(prev =>
      prev.map(j =>
        j.journeyId === journeyId
          ? {
              ...j,
              standingKey: address,
              ...(isPlaceAddress(address) ? { positionKey: address } : {}),
            }
          : j
      )
    )
  }

  // Closed (null) only when the player leaves by the way out, so a return starts at the entrance again.
  const setInteriorLevel = (journeyId: string, levelNr: number | null) => {
    setJourneys(prev =>
      prev.map(j =>
        j.journeyId === journeyId
          ? { ...j, ...(levelNr === null ? forgetting(j, j.levelNr) : {}), interiorLevelNr: levelNr }
          : j
      )
    )
  }

  const maxDifficulty = journeys.reduce<Difficulty>((difficulty, item) => {
    const j = journeyData.find(j => j.id === item.journeyId)
    if (j && difficultyCompare(j.difficulty, difficulty) > 0) return j.difficulty
    return difficulty
  }, "starter")

  // The three cell collections below are stored level-first, the way exploration is, so a multi-level
  // pyramid keeps its levels apart. Callers pass a bare address and never see the prefix: these add it
  // on write, and the readers strip it back off for the level the journey is currently in.
  const atLevel = (address: string) => `${levelOf(activeJourneyId)}:${address}`

  const forThisLevel = (journeyId: string, entries: string[] | undefined): ReadonlySet<string> => {
    const j = journeys.find(j => j.journeyId === journeyId)
    if (!j) return new Set()
    const prefix = `${j.levelNr}:`
    return new Set((entries ?? []).filter(e => e.startsWith(prefix)).map(e => e.slice(prefix.length)))
  }

  // The map-shaped equivalent of forThisLevel, for a collection keyed by address rather than packed
  // into `address=value` strings.
  const forThisLevelMap = (
    journeyId: string,
    entries: Record<string, string> | undefined
  ): ReadonlyMap<string, string> => {
    const j = journeys.find(j => j.journeyId === journeyId)
    return j ? atLevelMap(j.levelNr, entries) : new Map()
  }

  const markShopSlotPurchased = (address: string, stockIndex: number) => {
    if (!activeJourneyId) return
    // `!` and not `#`: the address already spends its `#` on the section it belongs to.
    const key = `${atLevel(address)}!${stockIndex}`
    setJourneys(prev =>
      prev.map(j => {
        if (j.journeyId !== activeJourneyId) return j
        const purchased = j.purchasedStock ?? []
        if (purchased.includes(key)) return j
        return { ...j, purchasedStock: [...purchased, key] }
      })
    )
  }

  const getPurchasedShopSlots = (journeyId: string): ReadonlySet<string> =>
    forThisLevel(journeyId, journeys.find(j => j.journeyId === journeyId)?.purchasedStock)

  const setMechanismStates = (writes: MechanismWrites) => {
    if (!activeJourneyId || (typeof writes !== "function" && writes.size === 0)) return
    setJourneys(prev =>
      prev.map(j => {
        if (j.journeyId !== activeJourneyId) return j
        // Read off the save as this write finds it, so writes made in one tick compose rather than each reading the
        // snapshot this API was built over.
        const resolved = typeof writes === "function" ? writes(atLevelMap(j.levelNr, j.mechanismStates)) : writes
        const entries = [...resolved].map(([address, stateId]) => [`${j.levelNr}:${address}`, stateId] as const)
        if (entries.every(([at, stateId]) => j.mechanismStates?.[at] === stateId)) return j
        return { ...j, mechanismStates: { ...(j.mechanismStates ?? {}), ...Object.fromEntries(entries) } }
      })
    )
  }

  const setMechanismState = (address: string, stateId: string) => setMechanismStates(new Map([[address, stateId]]))

  const getMechanismStates = (journeyId: string): ReadonlyMap<string, string> =>
    forThisLevelMap(journeyId, journeys.find(j => j.journeyId === journeyId)?.mechanismStates)

  const recordWalkedSteps = (walked: readonly { address: string; steps: readonly number[]; atDone?: boolean }[]) => {
    if (!activeJourneyId || walked.length === 0) return
    setJourneys(prev =>
      prev.map(j => {
        if (j.journeyId !== activeJourneyId) return j
        const reads = { ...(j.sequenceReads ?? {}) }
        let changed = false
        for (const { address, steps, atDone } of walked) {
          const key = `${j.levelNr}:${address}`
          const next = withWalked(reads[key], steps, atDone)
          if (next === reads[key]) continue
          reads[key] = next
          changed = true
        }
        return changed ? { ...j, sequenceReads: reads } : j
      })
    )
  }

  const readSequence = (address: string) => {
    if (!activeJourneyId) return
    setJourneys(prev =>
      prev.map(j => {
        if (j.journeyId !== activeJourneyId) return j
        const key = `${j.levelNr}:${address}`
        const entry = j.sequenceReads?.[key]
        if (entry?.read) return j
        return {
          ...j,
          sequenceReads: { ...(j.sequenceReads ?? {}), [key]: { walked: entry?.walked ?? [], read: true } },
          mechanismStates: { ...(j.mechanismStates ?? {}), [key]: progressState(0) },
        }
      })
    )
  }

  const getSequenceReads = (journeyId: string): ReadonlyMap<string, SequenceRead> => {
    const j = journeys.find(j => j.journeyId === journeyId)
    if (!j) return new Map()
    const prefix = `${j.levelNr}:`
    return new Map(
      Object.entries(j.sequenceReads ?? {})
        .filter(([key]) => key.startsWith(prefix))
        .map(([key, entry]) => [key.slice(prefix.length), entry])
    )
  }

  // Corridor detector: hidden sections become "known" the moment the player views the floor
  // holding them; keyed by levelNr like exploration so a multi-level pyramid keeps them apart.
  const registerHiddenCorridors = (sectionAddresses: string[]) => {
    if (!activeJourneyId || sectionAddresses.length === 0) return
    const levelNr = levelOf(activeJourneyId)
    setJourneys(prev =>
      prev.map(j => {
        if (j.journeyId !== activeJourneyId) return j
        const known = j.knownHiddenCorridors ?? []
        const additions = sectionAddresses.map(a => `${levelNr}:${a}`).filter(key => !known.includes(key))
        if (additions.length === 0) return j // no churn: unchanged reference lets React bail
        return { ...j, knownHiddenCorridors: [...known, ...additions] }
      })
    )
  }

  const markCorridorFound = (sectionAddress: string) => {
    if (!activeJourneyId) return
    const key = `${levelOf(activeJourneyId)}:${sectionAddress}`
    setJourneys(prev =>
      prev.map(j => {
        if (j.journeyId !== activeJourneyId) return j
        const found = j.foundHiddenCorridors ?? []
        if (found.includes(key)) return j
        return { ...j, foundHiddenCorridors: [...found, key] }
      })
    )
  }

  const getFoundHiddenCorridors = (journeyId: string): ReadonlySet<string> => {
    const j = journeys.find(j => j.journeyId === journeyId)
    if (!j) return new Set()
    const prefix = `${j.levelNr}:`
    return new Set((j.foundHiddenCorridors ?? []).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length)))
  }

  const getOutstandingHiddenCorridorCount = (journeyId: string): number => {
    const j = journeys.find(j => j.journeyId === journeyId)
    if (!j) return 0
    const found = new Set(j.foundHiddenCorridors ?? [])
    return (j.knownHiddenCorridors ?? []).filter(key => !found.has(key)).length
  }

  const getOutstandingHiddenCorridorsByLevel = (journeyId: string): ReadonlyMap<number, number> => {
    const j = journeys.find(j => j.journeyId === journeyId)
    return outstandingCorridorsByLevel(j?.knownHiddenCorridors ?? [], j?.foundHiddenCorridors ?? [])
  }

  // `?? []` / `?? false` tolerate a floorExploration entry saved by an earlier build with a
  // different shape (the field is loose persisted data — stale/foreign
  // entries are ignored, not migrated, and never crash). A pre-shape entry simply reads as "nothing
  // here" until its floor is re-entered and re-recorded.
  const sig = (o: boolean | undefined, ks: string[][] | undefined) =>
    `${o ?? false}|${(ks ?? []).map(k => k.join(",")).join(";")}`

  const registerFloorExploration = (
    journeyId: string,
    levelNr: number,
    floorIndex: number,
    open: boolean,
    keySets: string[][]
  ) => {
    // Bail if the journey isn't in `journeys` yet, same as every other mutator here — most
    // commonly because this instance's storage load hasn't landed yet (`journeys` still `[]`
    // on mount). Without this check, a `.map` over that placeholder state silently no-ops the
    // update but still fires setJourneys, overwriting the real persisted data with `[]`.
    if (!journeys.some(j => j.journeyId === journeyId)) return
    setJourneys(prev =>
      prev.map(j => {
        if (j.journeyId !== journeyId) return j
        const key = `${levelNr}:${floorIndex}`
        const prevEntry = j.floorExploration?.[key]
        // No churn: identical summary lets React bail (the effect that calls this fires every render).
        if (prevEntry && sig(prevEntry.open, prevEntry.keySets) === sig(open, keySets)) return j
        return { ...j, floorExploration: { ...j.floorExploration, [key]: { open, keySets } } }
      })
    )
  }

  const getUnexploredLevels = (
    journeyId: string,
    heldKeys: ReadonlySet<string>,
    via?: (keyId: string) => boolean
  ): ReadonlySet<number> => {
    const j = journeys.find(j => j.journeyId === journeyId)
    const levels = new Set<number>()
    if (!j?.floorExploration) return levels
    // Only levels this journey still has a node for (one per site): an entry filed under a higher
    // level is unreachable, and counting it left the journey card pulsing with nothing left to visit.
    const nodes = journeyData.find(info => info.id === journeyId)?.levelCount ?? 1
    for (const [key, entry] of Object.entries(j.floorExploration)) {
      const level = Number(key.split(":")[0])
      if (level > nodes) continue
      const lit =
        (!via && (entry.open ?? false)) ||
        (entry.keySets ?? []).some(ks => ks.every(k => heldKeys.has(k)) && (!via || ks.some(via)))
      if (lit) levels.add(level)
    }
    return levels
  }

  return {
    activeJourneyId,
    maxDifficulty,
    getJourney,
    nextJourneySeed,
    startJourney,
    visitLevel,
    enterAt,
    completeJourney,
    cancelJourney,
    completeLevel,
    finishJourney,
    exploredAddresses,
    markCellExplored,
    getExploredCells,
    updatePosition,
    setInteriorLevel,
    markShopSlotPurchased,
    getPurchasedShopSlots,
    setMechanismState,
    setMechanismStates,
    getMechanismStates,
    recordWalkedSteps,
    readSequence,
    getSequenceReads,
    registerHiddenCorridors,
    markCorridorFound,
    getFoundHiddenCorridors,
    getOutstandingHiddenCorridorCount,
    getOutstandingHiddenCorridorsByLevel,
    registerFloorExploration,
    getUnexploredLevels,
    journeysNeedingFloorRederive,
    setRepairedExploration,
    journeysNeedingMechanismSlots,
    setMechanismSlotBackfill,
    journeysNeedingRelaidFloors,
    setRelaidFloors,
    journeysNeedingStandingTwins,
    setStandingTwins,
  }
}
