import type {
  FloorGrid,
  GridCell,
  Direction,
  CellState,
  TombKeyReward,
  CorridorCell,
  ObstacleKind,
  RoomCell,
} from "./siteTypes"
import { prefabRoomAt, prefabRoomCells, roomDoors, roomPlaceOf } from "./roomShape"
import { OBSTACLE_KEY_PREFIX } from "./cellSlot"

const MOVES: Record<Direction, [number, number]> = { n: [-1, 0], s: [1, 0], e: [0, 1], w: [0, -1] }
const opposite: Record<Direction, Direction> = { n: "s", s: "n", e: "w", w: "e" }

export const getCell = (grid: FloorGrid, r: number, c: number): GridCell | undefined => grid.cells[r]?.[c]

/**
 * A WAY OUT A SWITCH SHUT: a wall the player can see, not a door they walk up to.
 *
 * It wears a gate's bars and holds nothing to enter — no family renders it, and no key anything mints
 * ever satisfies it. The board standing in the fork is the only thing that opens one, and it opens it
 * by giving the cell back the corridor it was cut from. So the player may see it and read that the way
 * is shut; they may not stand on it, pass it, or have anything beyond it revealed.
 *
 * Every other gate — a ward, an authored floor-key door — carries the family that renders it, and stays
 * soft-gated: walked up to, tapped, and told what it wants.
 */
export const isSealedWayOut = (cell: GridCell | undefined): boolean =>
  cell?.type === "room" &&
  cell.family === undefined &&
  cell.requiredKeyId !== undefined &&
  (cell.tags?.includes("gate") ?? false)

export const getOwnedKeys = (grid: FloorGrid): ReadonlySet<string> => {
  const keys = new Set<string>()
  for (const row of grid.cells)
    for (const cell of row)
      if (cell.type === "room" && cell.state === "completed" && cell.reward?.type === "tombKey")
        keys.add((cell.reward as TombKeyReward).keyId)
  return keys
}

/** Whether a cell is part of an obstacle's span rather than ground. Such a cell names no direction and
 * no neighbour names it, so no walk ever enters it; the marker is how the art and the lock find it. */
export const isObstacleCell = (
  cell: GridCell | undefined
): cell is CorridorCell & { obstacle: NonNullable<CorridorCell["obstacle"]> } =>
  cell?.type === "corridor" && cell.obstacle !== undefined

/** Every drop on the floor as one thing, read back off the cells that carry the `obstacle` marker: the
 * launch the player stands on, the obstacle's cells in order from the launch, the landing they arrive
 * on, and the direction the drop runs. The launch is the cell before the first obstacle cell and the
 * landing the cell after the last, each a standable dead end off its own node.
 *
 * The grid is the only place a drop is written down, so this is the one place that reads it back whole.
 * Nothing here decides what can be walked: a walk follows `dirs` alone, and the obstacle names none. */
export const oneWayRuns = (
  grid: FloorGrid
): {
  launch: [number, number]
  cells: [number, number][]
  landing: [number, number]
  dir: Direction
  kind: ObstacleKind
}[] => {
  const runs: ReturnType<typeof oneWayRuns> = []
  const continues = (r: number, c: number, dir: Direction): boolean => {
    const cell = getCell(grid, r, c)
    return isObstacleCell(cell) && cell.obstacle.dir === dir
  }
  for (let r = 0; r < grid.rows; r++)
    for (let c = 0; c < grid.cols; c++) {
      const first = getCell(grid, r, c)
      if (!isObstacleCell(first)) continue
      const { dir, kind } = first.obstacle
      const [dr, dc] = MOVES[dir]
      if (continues(r - dr, c - dc, dir)) continue
      const cells: [number, number][] = []
      for (let at = 0; continues(r + dr * at, c + dc * at, dir); at++) cells.push([r + dr * at, c + dc * at])
      const [lr, lc] = cells[cells.length - 1]
      runs.push({ launch: [r - dr, c - dc], cells, landing: [lr + dr, lc + dc], dir, kind })
    }
  return runs
}

/** The drop whose launch is this cell, if any: what a walker standing on a launch takes across. */
export const dropLaunchedAt = (
  grid: FloorGrid,
  row: number,
  col: number
): ReturnType<typeof oneWayRuns>[number] | undefined =>
  oneWayRuns(grid).find(run => run.launch[0] === row && run.launch[1] === col)

/** The one answer to "which cells are a drop's ends": every launch and landing of the floor, keyed by
 * cell, each with the direction a walker enters it from its own node. Read off `oneWayRuns`, never off a
 * cell's shape: a one-direction stub is not a launch in general. */
export const dropEndsOf = (grid: FloorGrid): ReadonlyMap<string, Direction> => {
  const ends = new Map<string, Direction>()
  for (const run of oneWayRuns(grid)) {
    ends.set(`${run.launch[0]},${run.launch[1]}`, run.dir)
    ends.set(`${run.landing[0]},${run.landing[1]}`, opposite[run.dir])
  }
  return ends
}

/** Brings every obstacle out of the fog once its launch or its landing is seen: the whole zipline is
 * visible from either foot, and nothing past it. The far end stays dark, so a player at the launch sees
 * the line and not what it lands on. Read off `grid`, the shape carved into it never changing mid-walk,
 * but written into `cells`, this call's own running state. */
const revealObstacles = (cells: GridCell[][], grid: FloorGrid): void => {
  for (const run of oneWayRuns(grid)) {
    const seen = [run.launch, run.landing].some(([r, c]) => {
      const cell = cells[r]?.[c]
      return cell !== undefined && cell.type !== "empty" && cell.state !== "fogged"
    })
    if (!seen) continue
    for (const [r, c] of run.cells) {
      const cell = cells[r][c]
      if (cell.type === "corridor" && cell.state === "fogged") cells[r][c] = { ...cell, state: "visible" }
    }
  }
}

/** A mechanism is worked, never finished: a lever, a torch, a plate, a pipe's hole, a sequence tile, a narrow passage. */
const isMechanism = (cell: RoomCell): boolean =>
  cell.mechanism !== undefined ||
  cell.plate !== undefined ||
  cell.pipeHole !== undefined ||
  cell.sequenceTile !== undefined ||
  cell.passage !== undefined

/**
 * A ROOM'S ANCHOR HOLDS IT SHUT while what stands there is an encounter not yet done: a board unsolved, a scene
 * unheard, a wall unread, a chest unopened. Done is the cell's own `completed`, the one state every encounter writes
 * when it is finished. Until then the room is one stop: walked into by the door the player came through, and left the
 * same way, its other doors and what lies past them still in the dark. A mechanism holds nothing shut.
 */
export const anchorHoldsRoomShut = (cell: GridCell | undefined): boolean =>
  cell?.type === "room" &&
  cell.roomType === "encounter" &&
  cell.family !== undefined &&
  cell.state !== "completed" &&
  !isMechanism(cell)

export const completeCell = (grid: FloorGrid, row: number, col: number): FloorGrid => {
  // 1. Shallow-copy cells (immutable update)
  const newCells: GridCell[][] = grid.cells.map(r => [...r])

  // 2. Mark (row,col) as completed
  const targetCell = newCells[row][col]
  if (targetCell.type === "room") {
    newCells[row][col] = { ...targetCell, state: "completed" }
  } else if (targetCell.type === "corridor") {
    newCells[row][col] = { ...targetCell, state: "completed" }
  }
  const updatedGrid = { ...grid, cells: newCells }

  // 3. BFS through corridors and rooms from (row,col)
  const cell = newCells[row][col]
  if (cell.type === "empty") {
    revealObstacles(newCells, grid)
    return updatedGrid
  }

  type QItem = { r: number; c: number; fromDir: Direction | null }
  const visited = new Set<string>([`${row},${col}`])
  const queue: QItem[] = []
  // A designed room is seen whole the moment any of its floor is: every cell of it, and each of its doors looked
  // past from inside, so standing anywhere in a room shows every way out of it — unless its anchor holds it shut
  // (`anchorHoldsRoomShut`), where the only way out shown is the door it was looked from.
  const lookedRooms = new Set<string>()
  const doorsLookedPast = new Set<string>()
  // `door|node`: a door of a room its anchor holds shut, other than the one looked from, never seen from inside it.
  const shutDoors = new Set<string>()
  const lookRoom = (r: number, c: number) => {
    const node = prefabRoomCells(grid).get(`${r},${c}`)
    if (node === undefined || lookedRooms.has(node)) return
    lookedRooms.add(node)
    const [nr, nc] = node.split(",").map(Number)
    const { top, left, rows, cols } = prefabRoomAt(grid, nr, nc)!.rect
    for (let rr = top; rr < top + rows; rr++)
      for (let cc = left; cc < left + cols; cc++) queue.push({ r: rr, c: cc, fromDir: "n" })
    const shut = anchorHoldsRoomShut(newCells[nr][nc])
    for (const { at, side } of roomDoors(grid, nr, nc)) {
      const key = `${at[0]},${at[1]}`
      if (shut) {
        if (key !== `${row},${col}`) shutDoors.add(`${key}|${node}`)
        continue
      }
      doorsLookedPast.add(key)
      if (key !== `${row},${col}`) visited.delete(key)
      queue.push({ r: at[0], c: at[1], fromDir: side })
    }
  }
  lookRoom(row, col)

  // Seed queue with all dirs from completed cell
  const cellDirs = cell.type === "room" || cell.type === "corridor" ? cell.dirs : new Set<Direction>()
  for (const dir of cellDirs) {
    const [dr, dc] = MOVES[dir]
    queue.push({ r: row + dr, c: col + dc, fromDir: dir })
  }

  while (queue.length > 0) {
    const { r, c, fromDir } = queue.shift()!
    const key = `${r},${c}`
    if (visited.has(key)) continue
    if (fromDir !== null && shutDoors.size > 0) {
      const from = prefabRoomCells(grid).get(`${r - MOVES[fromDir][0]},${c - MOVES[fromDir][1]}`)
      if (from !== undefined && shutDoors.has(`${key}|${from}`)) continue
    }
    visited.add(key)

    const neighbor = newCells[r]?.[c]
    if (!neighbor || neighbor.type === "empty") continue
    lookRoom(r, c)

    if (neighbor.type === "corridor") {
      // Straight-through: corridor continues in the same direction we arrived from, no branches.
      // Anything else (corner, T-junction, dead end) is a blind spot the player must click to reveal.
      // A straight names the way back as well as the way onward.
      // A designed room's door in use is where a way meets the room, and its node stands for the room: both are
      // stops. The room's own floor is seen through, every way, as one stop's ground, and a door seen from it stays
      // a stop the look carries on past.
      const place = roomPlaceOf(grid, r, c)
      const isStraight =
        fromDir !== null &&
        place !== "door" &&
        place !== "node" &&
        (place === "inner" ||
          (neighbor.dirs.size === 2 && neighbor.dirs.has(fromDir) && neighbor.dirs.has(opposite[fromDir])))
      const looksOut = isStraight || (place === "door" && fromDir !== null && doorsLookedPast.has(key))
      if (isStraight && neighbor.state === "fogged") newCells[r][c] = { ...neighbor, state: "visible" }
      if (looksOut) {
        const oppDir = opposite[fromDir!]
        for (const d of neighbor.dirs) {
          if (d === oppDir) continue
          const [dr, dc] = MOVES[d]
          const nr = r + dr,
            nc = c + dc
          if (!visited.has(`${nr},${nc}`)) {
            queue.push({ r: nr, c: nc, fromDir: d })
          }
        }
      }
      // Corner/junction, or a stop: mark reachable so player can click to look around it
      if (!isStraight && neighbor.state === "fogged") newCells[r][c] = { ...neighbor, state: "reachable" }
    } else if (neighbor.type === "room") {
      // A room comes out of the fog so the player can see it, and the walk stops there: reachability
      // past it only happens once it is completed, which "don't traverse through rooms" below
      // enforces. That is as true of a shut way out, which is seen and never completed, as it is of a
      // gate a family renders, where the family shows "you don't have the key yet" and refuses to
      // solve — those stay approachable and clickable like any other room.
      if (neighbor.state === "fogged" || neighbor.state === "visible") {
        newCells[r][c] = { ...neighbor, state: "reachable" }
      }
      // Don't traverse through rooms
    }
  }

  revealObstacles(newCells, grid)
  return { ...grid, cells: newCells }
}

/** The one step rule of every walk: a walker may move onto `neighbor` unless it is solid stone, ground
 * still in the dark, or a way a switch shut (a wall: drawn, and standable on by nobody). `findPath` (by
 * what route) and `walkableFrom` (which cells) both ask it, so they cannot disagree about what is ground. */
export const mayStepOnto = (neighbor: GridCell | undefined): neighbor is GridCell =>
  neighbor !== undefined && neighbor.type !== "empty" && neighbor.state !== "fogged" && !isSealedWayOut(neighbor)

/** For every cell, the cell you came FROM walking out of the floor's entrance. Every gate in the world is a CUT —
 * nothing behind one is reachable another way — so the cell past a gate is the one approached THROUGH it: that is
 * the side its bars face (`SiteMapView`) and the side a shut one holds (`crossesShutDoor`). */
export const approachCells = (grid: FloorGrid): Map<string, readonly [number, number]> => {
  const from = new Map<string, readonly [number, number]>()
  const seen = new Set([`${grid.entrancePos[0]},${grid.entrancePos[1]}`])
  const queue: Array<readonly [number, number]> = [grid.entrancePos]
  for (let i = 0; i < queue.length; i++) {
    const [r, c] = queue[i]
    const cell = grid.cells[r]?.[c]
    if (!cell || cell.type === "empty") continue
    for (const dir of cell.dirs) {
      const [dr, dc] = MOVES[dir]
      const next = [r + dr, c + dc] as const
      const key = `${next[0]},${next[1]}`
      if (seen.has(key)) continue
      seen.add(key)
      from.set(key, [r, c])
      queue.push(next)
    }
  }
  return from
}

/** A lock's door, standing shut: its owners decide it, and open it is a corridor again (`openWaysOut`), so a cell
 * that is still this room is shut. Never passed by a walk, nor by the fog restore's guess past it (`applyExplored`). */
export const isShutLockDoor = (cell: GridCell | undefined): cell is RoomCell & { requiredKeyId: string } =>
  cell?.type === "room" &&
  (cell.tags?.includes("gate") ?? false) &&
  (cell.requiredKeyId?.startsWith(OBSTACLE_KEY_PREFIX) ?? false)

const shutSeamsOf = new WeakMap<FloorGrid, ReadonlySet<string>>()
/** The seams a shut lock door holds, as "r,c>r,c" both ways: between the door and the cell approached through it. */
const shutSeams = (grid: FloorGrid): ReadonlySet<string> => {
  const known = shutSeamsOf.get(grid)
  if (known) return known
  const seams = new Set<string>()
  let approach: Map<string, readonly [number, number]> | undefined
  for (let r = 0; r < grid.rows; r++)
    for (let c = 0; c < grid.cols; c++) {
      const cell = grid.cells[r][c]
      if (!isShutLockDoor(cell)) continue
      approach ??= approachCells(grid)
      for (const dir of cell.dirs) {
        const [nr, nc] = [r + MOVES[dir][0], c + MOVES[dir][1]]
        const through = approach.get(`${nr},${nc}`)
        if (through?.[0] !== r || through?.[1] !== c) continue
        seams.add(`${r},${c}>${nr},${nc}`).add(`${nr},${nc}>${r},${c}`)
      }
    }
  shutSeamsOf.set(grid, seams)
  return seams
}

/** Whether the step from (r,c) to (nr,nc) crosses the bars of a shut lock door, either way. The far side may
 * have been walked while the door stood open, so the fog alone does not hold it. */
const crossesShutDoor = (grid: FloorGrid, r: number, c: number, nr: number, nc: number): boolean =>
  shutSeams(grid).has(`${r},${c}>${nr},${nc}`)

export const findPath = (
  grid: FloorGrid,
  from: readonly [number, number],
  to: readonly [number, number]
): Array<readonly [number, number]> => {
  const [fr, fc] = from
  const [tr, tc] = to
  if (fr === tr && fc === tc) return [[fr, fc]]

  const key = (r: number, c: number) => `${r},${c}`
  const parent = new Map<string, string | null>([[key(fr, fc), null]])
  const queue: Array<readonly [number, number]> = [[fr, fc]]

  outer: while (queue.length > 0) {
    const [r, c] = queue.shift()!
    const cell = grid.cells[r]?.[c]
    if (!cell || cell.type === "empty") continue
    for (const d of cell.dirs) {
      const [dr, dc] = MOVES[d]
      const nr = r + dr,
        nc = c + dc
      const nk = key(nr, nc)
      if (parent.has(nk)) continue
      const neighbor = grid.cells[nr]?.[nc]
      // Now that real loops exist, the graph-shortest route isn't always the one the
      // player has actually walked — it can cut through a corridor never revealed yet.
      // Restricting to non-fogged cells keeps the animated path on ground the player has
      // genuinely seen, even if that means a longer route than the absolute shortest one.
      // A shut way out is a wall, so no route ends on it and none runs through it.
      if (!mayStepOnto(neighbor) || crossesShutDoor(grid, r, c, nr, nc)) continue
      parent.set(nk, key(r, c))
      if (nr === tr && nc === tc) break outer
      queue.push([nr, nc])
    }
  }

  // No route: an EMPTY path. It used to return `[from, to]`, a two-point straight line, and every
  // caller believed it — the explorer glided across solid stone to a cell it had no way of reaching,
  // which is what a tap on a cell with no walkable route looked like.
  if (!parent.has(key(tr, tc))) return []

  const path: Array<readonly [number, number]> = []
  let cur: string | null = key(tr, tc)
  while (cur !== null) {
    const [r, c] = cur.split(",").map(Number)
    path.unshift([r, c])
    cur = parent.get(cur) ?? null
  }
  return path
}

/** Every cell the player can WALK to from `from`: real edges only, never through ground still in
 * the dark — the same rule findPath walks, which is the point. A marker offered on a cell outside this
 * set is an affordance the map cannot honour, and the corridor holding it should read as the dead end
 * it is.
 *
 * An obstacle's cells are never in this set: nothing names them, so only the launch and the landing, each
 * on its own side, are ever walked to. Crossing is the action's, never the walk's. */
export const walkableFrom = (grid: FloorGrid, from: readonly [number, number]): ReadonlySet<string> => {
  const [fr, fc] = from
  const seen = new Set<string>([`${fr},${fc}`])
  const queue: Array<readonly [number, number]> = [[fr, fc]]

  while (queue.length > 0) {
    const [r, c] = queue.shift()!
    const cell = grid.cells[r]?.[c]
    if (!cell || cell.type === "empty") continue
    for (const d of cell.dirs) {
      const [dr, dc] = MOVES[d]
      const nr = r + dr,
        nc = c + dc
      const key = `${nr},${nc}`
      if (seen.has(key)) continue
      const neighbor = grid.cells[nr]?.[nc]
      if (!mayStepOnto(neighbor) || crossesShutDoor(grid, r, c, nr, nc)) continue
      seen.add(key)
      queue.push([nr, nc])
    }
  }

  return seen
}

/** Walking distance from `from` to every cell it reaches, keyed "r,c". Structure only (dirs and bounds):
 * a carve-time measure of the layout, so ground still in the dark counts. */
export const distancesFrom = (grid: FloorGrid, from: readonly [number, number]): ReadonlyMap<string, number> => {
  const dist = new Map<string, number>([[`${from[0]},${from[1]}`, 0]])
  const queue: Array<readonly [number, number]> = [from]
  for (let i = 0; i < queue.length; i++) {
    const [r, c] = queue[i]
    const cell = grid.cells[r]?.[c]
    if (!cell || cell.type === "empty") continue
    for (const d of cell.dirs) {
      const nr = r + MOVES[d][0],
        nc = c + MOVES[d][1]
      const key = `${nr},${nc}`
      const neighbor = grid.cells[nr]?.[nc]
      if (dist.has(key) || !neighbor || neighbor.type === "empty") continue
      dist.set(key, dist.get(`${r},${c}`)! + 1)
      queue.push([nr, nc])
    }
  }
  return dist
}

export const revealAll = (grid: FloorGrid): FloorGrid => {
  const newCells = grid.cells.map(row =>
    row.map(cell => {
      if (cell.type === "empty") return cell
      return { ...cell, state: "reachable" as CellState }
    })
  )
  return { ...grid, cells: newCells }
}

export const renderAscii = (grid: FloorGrid): string => {
  const rows: string[] = []
  for (let r = 0; r < grid.rows; r++) {
    let line = ""
    for (let c = 0; c < grid.cols; c++) {
      const cell = grid.cells[r][c]
      if (cell.type === "empty") {
        line += " "
        continue
      }
      if (cell.type === "corridor") {
        const d = cell.dirs
        const h = d.has("e") && d.has("w")
        const v = d.has("n") && d.has("s")
        const all4 = h && v
        if (cell.state === "fogged") {
          line += "░"
          continue
        }
        if (all4) {
          line += "┼"
          continue
        }
        if (d.has("n") && d.has("s") && d.has("e")) {
          line += "├"
          continue
        }
        if (d.has("n") && d.has("s") && d.has("w")) {
          line += "┤"
          continue
        }
        if (d.has("n") && d.has("e") && d.has("w")) {
          line += "┴"
          continue
        }
        if (d.has("s") && d.has("e") && d.has("w")) {
          line += "┬"
          continue
        }
        if (h) {
          line += "─"
          continue
        }
        if (v) {
          line += "│"
          continue
        }
        if (d.has("e") && d.has("s")) {
          line += "┌"
          continue
        }
        if (d.has("w") && d.has("s")) {
          line += "┐"
          continue
        }
        if (d.has("n") && d.has("e")) {
          line += "└"
          continue
        }
        if (d.has("n") && d.has("w")) {
          line += "┘"
          continue
        }
        // A cell with one way out may only be left in the direction it names, whether that is a dead
        // end or the far side of a drop, and the arrow says which direction. Without this it draws as
        // an anonymous dot and a spec reading the map cannot tell either from an open corridor.
        if (d.size === 1) {
          const [only] = d
          line += only === "n" ? "↑" : only === "s" ? "↓" : only === "e" ? "→" : "←"
          continue
        }
        line += "·"
        continue
      }
      // room
      const isEntrance = r === grid.entrancePos[0] && c === grid.entrancePos[1]
      if (cell.state === "fogged") {
        line += "?"
        continue
      }
      if (cell.state === "completed") {
        line += isEntrance ? "E" : "."
        continue
      }
      const upper = cell.state === "reachable"
      const tagLetters: Record<string, string> = { gate: "g", puzzle: "p", trap: "r", treasure: "t", shop: "$" }
      const base =
        cell.roomType === "fork"
          ? "f"
          : cell.roomType === "chamber"
            ? "c"
            : cell.roomType === "portal"
              ? isEntrance
                ? "e"
                : cell.stairId
                  ? "s"
                  : "x"
              : (cell.tags?.map(t => tagLetters[t]).find(Boolean) ?? "?")
      line += upper ? base.toUpperCase() : base
    }
    rows.push(line)
  }
  return rows.join("\n")
}
