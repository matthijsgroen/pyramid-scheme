import { useLayoutEffect, useMemo, useRef, type FC } from "react"
import { useTranslation } from "react-i18next"
import type { Difficulty } from "@/data/difficultyLevels"
import { PuzzleFamilyShell } from "@/mods/core/app/PuzzleFamilyShell"
import { usePuzzleState } from "@/mods/core/app/puzzleState"
import { useCelebration } from "@/mods/core/app/useCelebration"
import { useFrozenHint } from "@/mods/core/app/useFrozenHint"
import { hintIdleDelay, type InputEffect } from "@/mods/core/app/useHintAvailability"
import { edgeBetween } from "@/mods/puzzle/game/canal/canal"
import {
  canUndoCanal,
  channelEdges,
  channelFromInlet,
  createCanalState,
  isCanalSolved,
  lineStatuses,
  stepCanal,
  toggleDry,
  undoCanal,
} from "@/mods/puzzle/game/canal/canalState"
import type { CanalPuzzle as CanalPuzzleData } from "@/mods/puzzle/game/canal/generateCanal"
import { CanalBoard } from "./CanalBoard"
import { CanalRules } from "./CanalRules"
import { buildCanalHint, type CanalHint } from "./canalHint"
import { useCanalControls } from "./canalControls"
import { skinFor } from "./skins"

type Props = {
  puzzle: CanalPuzzleData
  difficulty?: Difficulty
  onSolved: () => void
  onCancel: () => void
}

export const CanalPuzzle: FC<Props> = ({ puzzle, difficulty, onSolved, onCancel }) => {
  const { t } = useTranslation("common")
  const controls = useCanalControls()
  const skin = skinFor()
  const [state, setState] = usePuzzleState(createCanalState, puzzle)
  const channel = useMemo(() => channelEdges(puzzle, state), [puzzle, state])
  const statuses = useMemo(() => lineStatuses(puzzle, state), [puzzle, state])
  const dry = useMemo(() => new Set(state.dry), [state.dry])

  // Derived on every change: whether there is a hint at all is what shows the button. What the player is shown
  // is the one from the moment they asked, held until a move ends it.
  const available = useMemo(() => buildCanalHint(puzzle, state), [puzzle, state])
  const { hint, freeze, drop } = useFrozenHint(() => available)

  // Water runs the finished channel from the river to the field before the shell is told (puzzle-screens.md: a
  // completion animation belongs before "solved"), so no drag may land while it runs.
  const finished = isCanalSolved(puzzle, state)
  const path = useMemo(() => channelFromInlet(puzzle, state), [puzzle, state])
  const celebration = useCelebration(finished, path.length)
  const lit = celebration.progress > 0 ? Math.round(celebration.progress * path.length) : undefined

  const say = (shown: CanalHint) =>
    [
      t(`canal.hint.${shown.key}`, shown.params),
      shown.move && t(`canal.hint.move.${shown.move.kind}`, { count: shown.move.count }),
    ]
      .filter(Boolean)
      .join("\n")

  // The channel as the last step left it. One quick drag can dig several squares between two renders, and each
  // step has to start from the one before it rather than from the board as last drawn.
  const working = useRef(state)
  useLayoutEffect(() => {
    working.current = state
  }, [state])

  const goes = (from: number, to: number) => {
    const edge = edgeBetween(puzzle.size, from, to)
    const now = working.current
    return edge !== undefined && (puzzle.given.includes(edge) || stepCanal(now, puzzle, from, to) !== now)
  }

  const step = (from: number, to: number, reportInput: (effect: InputEffect) => void) => {
    if (finished) return
    const before = working.current
    const next = stepCanal(before, puzzle, from, to)
    const edge = edgeBetween(puzzle.size, from, to)
    // Digging one of the stretches the hint asks for, with more of them left, carries the hint out rather than
    // ending it; walking along a given stretch changes nothing at all.
    const following =
      edge !== undefined &&
      hint?.hatched.has(edge) === true &&
      next.dug.includes(edge) &&
      [...hint.hatched].some(other => !next.dug.includes(other))
    reportInput(next === before ? "look" : following ? "follows" : "move")
    if (next === before) return
    working.current = next
    setState(next)
  }

  const tap = (cell: number, reportInput: (effect: InputEffect) => void) => {
    if (finished) return
    const before = working.current
    const next = toggleDry(before, puzzle, cell)
    // Marking one of the squares the hint asks for, with more of them left, carries the hint out.
    const following =
      hint?.hatchedCells.has(cell) === true &&
      next.dry.includes(cell) &&
      [...hint.hatchedCells].some(other => !next.dry.includes(other))
    reportInput(next === before ? "look" : following ? "follows" : "move")
    if (next === before) return
    working.current = next
    setState(next)
  }

  return (
    <PuzzleFamilyShell
      onSolved={onSolved}
      onCancel={onCancel}
      solved={celebration.done}
      finished={finished}
      onReset={() => setState(createCanalState())}
      undo={{ onPress: () => setState(undoCanal), enabled: canUndoCanal(state) && !finished }}
      hint={(available ?? hint) && (() => hint && say(hint))}
      onHintRevealed={freeze}
      onHintHidden={drop}
      idleMs={hintIdleDelay(difficulty)}
      title={t("canal.name")}
      goal={t("canal.goal")}
      rules={<CanalRules given={puzzle.given.length > 0} />}
      controls={controls}
    >
      {({ reportInput, hintVisible, boardInput }) => (
        <CanalBoard
          puzzle={puzzle}
          skin={skin}
          channel={channel}
          statuses={statuses}
          dry={dry}
          hatched={hintVisible ? hint?.hatched : undefined}
          hatchedCells={hintVisible ? hint?.hatchedCells : undefined}
          marked={hintVisible ? hint?.marked : undefined}
          litLines={hintVisible ? hint?.lines : undefined}
          lit={lit}
          path={path}
          goes={(from, to) => !finished && goes(from, to)}
          onStep={(from, to) => step(from, to, reportInput)}
          onTap={cell => tap(cell, reportInput)}
          onTouch={() => reportInput("look")}
          boardInput={boardInput}
        />
      )}
    </PuzzleFamilyShell>
  )
}
