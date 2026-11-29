// @vitest-environment jsdom
import { act, render, fireEvent, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { approachCells } from "@/game/gridNavigation"
import { SiteMapView, cornerRockRun, cornerRocksFor, nodeSpritesFor, wallItemsFor } from "./SiteMapView"
import { allFloorRects, buildRoomClaims, cellStone, tileRegionsFor } from "./roomClaims"
import { grassMatsFor } from "./floorScatter"
import { footprintPath } from "./tileRegions"
import { LOOTED_OPACITY, NODE_OVER_ART_OPACITY, nodeArtOffset } from "./nodeArt"
import { ExplorerFigure } from "./ExplorerDot"
import type { Rect, StateGroups } from "./tileRegions"
import {
  ARCH_H,
  ARCH_RISE,
  CELL,
  FACE_H,
  PROP_H,
  SIDE_W,
  WALL_FACE_H,
  WALL_H,
  cellCenter,
  cellLeft,
  cellTop,
} from "./mapScale"
import { ALL_STATES } from "./tileRegions"
import { MAX_ZOOM, MIN_ZOOM } from "./useMapZoom"
import { tierPalette } from "./tileMaterials"
import type { Difficulty } from "@/data/difficultyLevels"
import type {
  CellState,
  DecorationKind,
  FloorConfig,
  Direction,
  FloorGrid,
  GridCell,
  MechanismRecord,
  RoomCell,
  Tileset,
} from "@/game/siteTypes"
import { DECORATION_FOOTPRINTS } from "@/game/siteTypes"
import { assembleFloor } from "@/game/siteAssembler"
import { registerFamily } from "@/app/families/familyRegistry"
import "@/mods/registerModApps"
import { floorWithHandle } from "@/game/testSupport/handleFixtures"
import { cellAddress } from "@/game/cellAddress"
import {
  AXES,
  DROP_AT,
  PREFAB_CHEST,
  PREFAB_FORK,
  PREFAB_PORCH,
  dropGrid,
  floorFrom,
  prefabChestFloor,
  prefabForkFloor,
  prefabPorchFloor,
  obstacleIndexes,
} from "./floorFixtures.testing"
import { revealAll } from "@/game/gridNavigation"
import { cellAt } from "@/game/roomFootprint"
import { scatterFor } from "./floorScatter"
import { roomStop } from "./roomWalk"
import { OCCLUDER_FADE } from "./htmlLayers"
import { CHAMBER_SCALE, GROWTH_POOLS, growthTile } from "./moodSettings"
import { chestTileUrl, sharedTileUrl } from "./tileAssets"
import { STANDING_RELIEF, lampStrength } from "./lighting"
import { BeamLight } from "./MapBeams"

// Cell positions come from mapScale's own geometry (the pitch is stretched to give every wall a
// place of its own), so a change there can't silently break every position assumption in this file.

// ── Reading the map ───────────────────────────────────────────────────────────
// The map is HTML (docs/instructions/map-rendering.md): a sprite is a box with the art as its
// background, and a run of stone or a pool of light is a box cut to a path. So a test asks for elements
// carrying a background image and reads the url and the box off the style, rather than asking for
// `<image>` and its attributes.

/** Every sprite drawn anywhere under `root`, in DOM order — which is also depth order. */
const spritesIn = (root: HTMLElement | Element) =>
  Array.from(root.querySelectorAll<HTMLElement>("[style*='background-image']"))

const urlOf = (el: HTMLElement) => /url\(["']?(.*?)["']?\)/.exec(el.style.backgroundImage)?.[1] ?? ""

/** Where a sprite's art actually lands, in MAP units.
 *
 * A clipped sprite is laid out over its CLIP's box, never over the whole map — a map-sized layer has to be
 * rasterised at the map's size, which is what killed the renderer on a phone — so its art is placed inside
 * that box by `background-position` and the box's own offset puts it back in map space. */
/** A tile size every tile reports while set, so a test can hang a made-up tall tile. */
const sizeOverride = vi.hoisted(() => ({ current: undefined as readonly [number, number] | undefined }))
vi.mock("./tileAssets", async importOriginal => {
  const real = await importOriginal<typeof import("./tileAssets")>()
  return { ...real, tileSize: (url: string) => sizeOverride.current ?? real.tileSize(url) }
})

const boxOf = (el: HTMLElement) => {
  if (el.style.clipPath) {
    const [bx, by] = [parseFloat(el.style.left), parseFloat(el.style.top)]
    const [x, y] = el.style.backgroundPosition.split(" ").map(parseFloat)
    const [w, h] = el.style.backgroundSize.split(" ").map(parseFloat)
    return { x: x + bx, y: y + by, w, h }
  }
  return {
    x: parseFloat(el.style.left),
    y: parseFloat(el.style.top),
    w: parseFloat(el.style.width),
    h: parseFloat(el.style.height),
  }
}

/** The path a layer is cut to, put back into MAP coordinates — the clip itself is written in the
 * element's own frame, which is what keeps the element the size of its shape.
 *
 * A FEATHERED layer paints through a child (`ClipLayer`): a blur has to be applied to an already-cut
 * shape, and on one element the filter would run before the clip. The box, and so the frame the path is
 * written in, is still this element's. */
const clipOf = (el: HTMLElement | null | undefined) => {
  const painted = el?.style.clipPath ? el : el?.firstElementChild
  const d = /path\("(.*)"\)/.exec((painted as HTMLElement | null | undefined)?.style.clipPath ?? "")?.[1] ?? ""
  if (!d || !el) return d
  const dx = parseFloat(el.style.left) || 0
  const dy = parseFloat(el.style.top) || 0
  return d.replace(/M(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `M${Number(x) + dx} ${Number(y) + dy}`)
}

/** Sprites drawn from a tile whose name contains `part`.
 *
 * GROUND IS EXCLUDED. A mat of grass is `overgrown-grass.png`, so it matches a search for "overgrown"
 * while being a different layer entirely — it lies under the growth rather than being some of it, and a
 * test counting tufts in a cell was counting the mat they stand on. `data-ground` is what tells them
 * apart (`GroundCover`). */
const spriteMatching = (root: HTMLElement, part: string) =>
  spritesIn(root).filter(el => urlOf(el).includes(part) && !el.hasAttribute("data-ground"))

// ── Grid factory ──────────────────────────────────────────────────────────────

const empty: GridCell = { type: "empty" }

const corridor = (state: CellState, isCorner = true): GridCell => ({
  type: "corridor",
  // Two non-opposing dirs = corner; opposing dirs = straight passthrough
  dirs: isCorner ? new Set(["n", "e"]) : new Set(["n", "s"]),
  state,
})

const room = (state: CellState): GridCell => ({
  type: "room",
  roomType: "encounter",
  family: "sumplete",
  dirs: new Set(["s"]),
  state,
})

const fork = (state: CellState, dirs: Direction[] = []): GridCell => ({
  type: "room",
  roomType: "fork",
  dirs: new Set(dirs),
  state,
})

const leafTreasure = (state: CellState, dirs: Direction[]): GridCell => ({
  type: "room",
  roomType: "encounter",
  family: "treasure-chest",
  dirs: new Set(dirs),
  state,
})

const straightCorridor = (state: CellState, dirs: Direction[]): GridCell => ({
  type: "corridor",
  dirs: new Set(dirs),
  state,
})

// A portal room. With a stairId it renders as a stairhead (a staircase); without, entrance/exit by
// position.
const portal = (state: CellState, stairId?: string): GridCell => ({
  type: "room",
  roomType: "portal",
  stairId,
  dirs: new Set<Direction>(["s"]),
  state,
})

// A portal room whose only way out runs east — the side approach, which takes the flight that walks
// across X rather than the one that comes toward the viewer.
const portalEast = (state: CellState, stairId?: string): GridCell => ({
  type: "room",
  roomType: "portal",
  stairId,
  dirs: new Set<Direction>(["e"]),
  state,
})

// The same, the other hand: a stairhead reached from the WEST, which mirrors the side flight.
const portalWest = (state: CellState, stairId?: string): GridCell => ({
  type: "room",
  roomType: "portal",
  stairId,
  dirs: new Set<Direction>(["w"]),
  state,
})

describe("a node's furniture and the clip it is cut to", () => {
  const treasureCell = (dirs: Direction[]): GridCell => ({
    type: "room",
    roomType: "encounter",
    family: "treasure-chest",
    tags: ["treasure"],
    dirs: new Set<Direction>(dirs),
    state: "completed",
  })

  it("carries the chest of the floor's rank into a cave, which has none of its own", () => {
    const grid: FloorGrid = {
      ...makeGrid([
        [empty, empty, empty],
        [empty, treasureCell(["w"]), empty],
        [empty, empty, empty],
      ]),
      difficulty: "junior",
      tileset: "cave",
    }
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} />)
    expect(urlOf(spriteMatching(container, "chestProp")[0])).toContain("junior")
  })

  describe("a chest follows the stone it stands on", () => {
    const gate: GridCell = {
      type: "room",
      roomType: "encounter",
      tags: ["gate"],
      dirs: new Set<Direction>(["w", "e"]),
      state: "reachable",
    }
    const wardFloor = (chestAt: "entrance" | "far", over: Partial<RoomCell>): FloorGrid => {
      const chest = { ...treasureCell(chestAt === "entrance" ? ["e"] : ["w"]), ...over } as GridCell
      const plain = straightCorridor("completed", chestAt === "entrance" ? ["w"] : ["e"])
      return {
        ...makeGrid(chestAt === "entrance" ? [[chest, gate, plain]] : [[plain, gate, chest]]),
        difficulty: "junior",
      }
    }
    const chestUrl = (grid: FloorGrid) => {
      const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} />)
      return urlOf(spriteMatching(container, "chestProp")[0])
    }

    it("is the section's own tier on the entrance side of a ward when the cell names no tileset", () => {
      const grid = wardFloor("entrance", { difficulty: "starter" })
      expect(cellStone(grid, grid.cells[0][0] as RoomCell, 0, 0)).toBe("starter")
      expect(chestUrl(grid)).toContain("starter/chestProp")
    })

    it("keeps the floor's stone for a ward gate on the entrance side", () => {
      const grid = wardFloor("entrance", { difficulty: "starter" })
      expect(cellStone(grid, { ...gate, difficulty: "starter" } as RoomCell, 0, 1)).toBe("junior")
    })

    it("is the floor's rank in a cell of the floor's own tier", () => {
      expect(chestUrl(wardFloor("entrance", { difficulty: "junior" }))).toContain("junior/chestProp")
    })

    it("is the cell's own tileset on the entrance side when the DSL names one", () => {
      const grid = wardFloor("entrance", { difficulty: "expert", tileset: "starter" })
      expect(cellStone(grid, grid.cells[0][0] as RoomCell, 0, 0)).toBe("starter")
      expect(chestUrl(grid)).toContain("starter/chestProp")
    })

    it("is the section's own beyond the ward", () => {
      expect(chestUrl(wardFloor("far", { difficulty: "starter" }))).toContain("starter/chestProp")
    })
  })

  describe("a ward key's chest", () => {
    // Master, because no chest of its own is painted there: the ward key's chest and the plain one resolve apart.
    const wardGrid = (state: CellState): FloorGrid => ({
      ...makeGrid([
        [empty, empty, empty],
        [empty, { ...treasureCell(["w"]), state, reward: { type: "tombKey", keyId: "made_up" } } as GridCell, empty],
        [empty, empty, empty],
      ]),
      difficulty: "master",
    })
    const chestUrlIn = (container: HTMLElement) =>
      spritesIn(container)
        .map(urlOf)
        .find(url => /chest/i.test(url))

    it("draws the ward key's own chest, shut, beside an untaken ward key", () => {
      const { container } = render(<SiteMapView grid={wardGrid("reachable")} onCellClick={() => {}} />)
      expect(chestUrlIn(container)).toBe(chestTileUrl("master", "master", "wardChest", false))
    })

    it("draws it open once the key is taken", () => {
      const { container } = render(<SiteMapView grid={wardGrid("completed")} onCellClick={() => {}} />)
      expect(chestUrlIn(container)).toBe(chestTileUrl("master", "master", "wardChest", true))
    })
  })

  it("grows the clip into the paving beside it, so a chest is not cut by its own offset", () => {
    // A chest is STEPPED AWAY FROM ITS DOORWAYS — 0.3 of a cell across, 0.2 down — and a node sprite is
    // a cell wide, so the offset always hangs past the room's own cells. Clipped to those alone it lost
    // 30% of itself to the side of its own cell: it spanned 156.8 to 212.8 against a clip of 140 to 196.
    const grid = makeGrid([
      [empty, empty, empty],
      [corridorBetween(true), treasureCell(["w"]), corridorBetween(true)],
      [empty, empty, empty],
    ])
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} />)
    const chest = spriteMatching(container, "chestProp")[0]
    expect(chest).toBeTruthy()
    const d = clipOf(chest)
    // The corridor to the east is floor, so the clip reaches into it and the chest is whole.
    expect(d).toContain(String(cellLeft(2)))
  })

  it("stops at the masonry: every rect of the clip is ground the room actually has", () => {
    // Translating the clip with the art was the first fix and it broke this half — where the step
    // pointed at VOID the clip went with it, and the chest was drawn out over the dark beyond the wall.
    // Growing into NEIGHBOURS instead is only safe if a neighbour has to be real ground to qualify, and
    // a CLAIMED cell counts: a chamber's own floor is `type: "empty"` in the grid, the claim being a
    // render-time fact, which is the trap floorScatter and MapGrowth both record.
    const cells = [
      [empty, empty, empty],
      [empty, treasureCell(["w"]), empty],
      [empty, empty, empty],
    ]
    const grid = makeGrid(cells)
    const claims = buildRoomClaims(grid)
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} />)
    const d = clipOf(spriteMatching(container, "chestProp")[0])
    expect(d).not.toBe("")

    const ground = new Set<number>()
    for (let r = 0; r < grid.rows; r++)
      for (let c = 0; c < grid.cols; c++)
        if (cells[r][c].type !== "empty" || claims.claimedBy.has(`${r},${c}`)) {
          ground.add(cellLeft(c))
          // The seam east of a ground cell is bridged when its neighbour is ground too.
          ground.add(cellLeft(c) + CELL)
        }
    for (const [, x] of d.matchAll(/M(-?\d+(?:\.\d+)?) /g)) expect(ground.has(Number(x))).toBe(true)
  })

  it("stops at the wall to a neighbouring room's floor, though that floor is real ground", () => {
    const junction: GridCell = { type: "room", roomType: "fork", dirs: new Set<Direction>(["s"]), state: "completed" }
    const down: GridCell = { type: "corridor", dirs: new Set<Direction>(["n"]), state: "completed" }
    const grid = makeGrid([
      [empty, empty, empty, empty],
      // Doors east and south step the chest north-west, toward the junction's claim with no door between.
      [junction, empty, treasureCell(["e", "s"]), corridorBetween(true)],
      [down, empty, down, empty],
    ])
    expect(buildRoomClaims(grid).claimedBy.get("1,1")).toBe("1,0")
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} />)
    const d = clipOf(container.querySelector<HTMLElement>("[data-node-sprite='chest:1,2']"))
    expect(d).toContain(`M${cellLeft(2)} `)
    expect(d).not.toContain(`M${cellLeft(1)} `)
  })
})

describe("what a condition grows on", () => {
  // A CORRIDOR IS MOST OF A FLOOR. The expedition's third pyramid has 620 corridor cells to 44 room
  // ones, so growth that keeps to the rooms is growth nobody sees — and "only in the rooms" is what it
  // looked like from the map twice, once from a flat per-floor count and once from a transform that
  // mirrored half of it across the viewport. Neither was the picking, and this is what says so.
  const growOn = (cells: GridCell[][]) => {
    const grid = { ...makeGrid(cells), condition: { kind: "overgrown" as const, amount: 1 } }
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} />)
    const sprites = spriteMatching(container, "overgrown")
    return cells[0].map((_, col) => {
      const { cx } = cellCenter(0, col)
      return sprites.filter(el => {
        const box = boxOf(el)
        return Math.abs(box.x + box.w / 2 - cx) < CELL / 2
      }).length
    })
  }

  it("grows on a corridor cell as readily as on a room cell", () => {
    const run = growOn([
      [corridor("completed", false), corridor("completed", false), room("completed"), corridor("completed", false)],
      [empty, empty, empty, empty],
    ])
    // Every column carries some: at amount 1 the density is one per cell, and a corridor is a cell.
    expect(run.every(n => n > 0)).toBe(true)
  })

  it("scatters a tuft across its cell instead of stacking it against the wall", () => {
    // THE BUG THIS IS FOR, and it is the one that looked like "growth only happens in rooms". A tuft was
    // biased UP its cell, toward the band it was meant to be coming out of, so with a size of up to 22
    // and 11 of jitter it occupied cy-33 to cy-11 — the cell's top edge being cy-28. On a room that is
    // invisible, because the room's own plants fill the middle. On a CORRIDOR, which is 620 cells of a
    // floor against 44, it left the paving bare with a line of green along the wall above it.
    const grid = {
      ...makeGrid([
        [corridor("completed", false), corridor("completed", false)],
        [empty, empty],
      ]),
      condition: { kind: "overgrown" as const, amount: 1 },
    }
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} />)
    const tufts = spriteMatching(container, "overgrown.png")
    expect(tufts.length).toBeGreaterThan(0)
    for (const t of tufts) {
      const { y, h } = boxOf(t)
      // Never over the band: a tuft is in a joint, and the joint is on the floor.
      expect(y).toBeGreaterThanOrEqual(cellTop(0))
      expect(y + h).toBeLessThanOrEqual(cellTop(0) + CELL)
    }
  })

  it("draws nothing on a cell the player has not reached", () => {
    const run = growOn([
      [corridor("completed", false), corridor("fogged", false)],
      [empty, empty],
    ])
    expect(run[0]).toBeGreaterThan(0)
    expect(run[1]).toBe(0)
  })
})

describe("the ground an overgrown floor grows out of", () => {
  /** The PLACEMENT, not the drawing: `overgrown-grass` is not painted yet, and where the mats go is a
   * fact about the floor rather than about whether the tile has landed. */
  const matsOn = (amount: number) => {
    const wide = Array.from({ length: 12 }, () => corridor("completed", false))
    const grid = makeGrid([wide, wide.map(() => empty)])
    return grassMatsFor(grid, amount).length
  }

  it("lays no grass on a floor nothing has grown into", () => {
    // Sand is weather and falls on any floor; grass is the condition's own ground and falls on no other.
    expect(matsOn(0)).toBe(0)
  })

  it("lays more of it the further gone the floor is", () => {
    expect(matsOn(1)).toBeGreaterThan(matsOn(0.2))
    expect(matsOn(0.2)).toBeGreaterThan(0)
  })

  it("draws ground under the things that grow on it, never over them", () => {
    // Asserted with SAND, which is painted: both grounds are the same component, and what is being
    // claimed is the order of the layers rather than which tile fills one.
    const wide = Array.from({ length: 24 }, () => corridor("completed", false))
    const grid = {
      ...makeGrid([wide, wide.map(() => empty)]),
      condition: { kind: "overgrown" as const, amount: 1 },
    }
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} revealAllCells />)
    const order = Array.from(container.querySelectorAll("*"))
    const ground = [...container.querySelectorAll("[data-ground]")].map(el => order.indexOf(el))
    const growth = spriteMatching(container, "overgrown").map(el => order.indexOf(el))
    expect(ground.length).toBeGreaterThan(0)
    expect(growth.length).toBeGreaterThan(0)
    expect(Math.max(...ground)).toBeLessThan(Math.min(...growth))
  })
})

describe("the pool a slot of growth is drawn from", () => {
  /** A run of corridor wide enough that every member of a pool gets a turn. */
  const overgrownFloor = () => {
    const wide = Array.from({ length: 24 }, () => corridor("completed", false))
    const grid = {
      ...makeGrid([wide, wide.map(() => empty)]),
      condition: { kind: "overgrown" as const, amount: 1 },
    }
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} />)
    return spriteMatching(container, "overgrown").map(urlOf)
  }

  /** The tiles that actually exist for a slot, with every unpainted member resolved to the first. */
  const painted = (members: readonly (string | null)[]) =>
    new Set(members.map(member => sharedTileUrl(growthTile("overgrown", member)) ?? sharedTileUrl("overgrown")))

  it("draws a member nobody has painted as the slot's own sprite, never as a missing file", () => {
    // Six of the seven pool members land through `yarn repaint` after this ships, so the common case is a
    // slot that is mostly its own drawing repeated. What must never happen is a url for a tile that is
    // not there.
    const every = new Set([...painted(GROWTH_POOLS.floor), ...painted(GROWTH_POOLS.wall)])
    const drawn = overgrownFloor()
    expect(drawn.length).toBeGreaterThan(0)
    expect(drawn.every(url => every.has(url))).toBe(true)
  })

  it("gives every painted member of a slot a turn, so a floor is a mix and not one weed repeated", () => {
    const drawn = new Set(overgrownFloor())
    for (const url of painted(GROWTH_POOLS.floor)) expect(drawn).toContain(url)
  })

  it("never turns a plant far enough to light it from underneath", () => {
    // These tiles are painted LIT, from the front and slightly above. A full circle of rotation was fine
    // while the slot held one near-symmetric wisp and is not fine now: a spray of flowers turned half a
    // circle hangs its heads and is lit from below. A mirror is still free — front light has no flank.
    const wide = Array.from({ length: 24 }, () => corridor("completed", false))
    const grid = {
      ...makeGrid([wide, wide.map(() => empty)]),
      condition: { kind: "overgrown" as const, amount: 1 },
    }
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} revealAllCells />)
    const turns = spriteMatching(container, "overgrown")
      .map(el => /rotate\(([-\d.]+)deg\)/.exec(el.style.transform)?.[1])
      .filter((deg): deg is string => deg !== undefined)
      .map(Number)
    expect(turns.length).toBeGreaterThan(0)
    for (const deg of turns) expect(Math.abs(deg)).toBeLessThanOrEqual(45)
  })

  it("draws the same members in the same cells every render", () => {
    expect(overgrownFloor()).toEqual(overgrownFloor())
  })

  it("hangs a root only where there is wall above it, never over a chamber's own floor", () => {
    // EMPTY IS NOT SOLID. A chamber's claimed cells are `type: "empty"` in the grid, so the void test
    // alone calls the open middle of a room a wall and hangs a root through it — which draws as a dead
    // twig lying on the paving.
    const room = {
      ...makeGrid([
        [empty, corridor("completed", false), empty],
        [empty, chamber("completed"), empty],
        [empty, empty, empty],
      ]),
      condition: { kind: "overgrown" as const, amount: 1 },
    }
    const { container } = render(<SiteMapView grid={room} onCellClick={() => {}} revealAllCells />)
    const claims = buildRoomClaims(room)
    const roots = spriteMatching(container, "overgrown-wall").map(boxOf)
    for (const box of roots) {
      const row = Math.round((box.y + box.h) / CELL)
      const col = Math.round(box.x / CELL)
      expect(claims.claimedBy.has(`${row - 1},${col}`)).toBe(false)
    }
  })

  it("never stands a TREE where the player walks, though a shrub may", () => {
    // You can step over a bush and not over a trunk. A fifth of a real floor's claimed cells are
    // walkable, and a shrub on one of those is a room grown through; a palm on one is a tree in the
    // corridor.
    const room = {
      ...makeGrid([
        [empty, corridor("completed", false), empty],
        [empty, chamber("completed"), empty],
        [empty, empty, empty],
      ]),
      condition: { kind: "overgrown" as const, amount: 1 },
    }
    const { container } = render(<SiteMapView grid={room} onCellClick={() => {}} revealAllCells />)
    const walkable = new Set<string>()
    room.cells.forEach((row, r) => row.forEach((cell, c) => cell.type !== "empty" && walkable.add(`${r},${c}`)))
    // Every palm's own cell, read back off where it was drawn.
    for (const box of spriteMatching(container, "overgrown-palm").map(boxOf)) {
      const row = Math.round((box.y + box.h - CELL / 2) / CELL)
      const col = Math.round(box.x / CELL)
      expect(walkable.has(`${row},${col}`)).toBe(false)
    }
  })

  it("draws a palm bigger than the bush beside it, because a pool member is a different plant", () => {
    // One size range for the whole pool drew palms and bushes alike at 30-46 units, so half the palms on
    // a floor were smaller than the shrub next to them.
    expect(CHAMBER_SCALE.palm).toBeGreaterThan(CHAMBER_SCALE.plant)
    expect(CHAMBER_SCALE.ferns).toBeLessThan(CHAMBER_SCALE.plant)
  })

  it("hands growth back the contrast the night takes out of it, as every other standing thing gets", () => {
    // Per sprite and not on the layer: a filter rasterises its subtree as one layer, and the growth layer
    // is the size of the map.
    const wide = Array.from({ length: 6 }, () => corridor("completed", false))
    const grid = {
      ...makeGrid([wide, wide.map(() => empty)]),
      condition: { kind: "overgrown" as const, amount: 1 },
    }
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} />)
    const sprites = spriteMatching(container, "overgrown")
    expect(sprites.length).toBeGreaterThan(0)
    expect(sprites.every(el => el.style.filter === STANDING_RELIEF.starter)).toBe(true)
  })
})

const makeGrid = (cells: GridCell[][]): FloorGrid => ({
  cells,
  rows: cells.length,
  cols: cells[0].length,
  entrancePos: [0, 0],
  exitPos: [0, 0],
  siteId: "test",
  staircases: {},
})

/** The cell between two chambers: a way through when linked, a dead end beside them when not. */
const corridorBetween = (linked: boolean): GridCell => ({
  type: "corridor",
  dirs: new Set<Direction>(linked ? ["w", "e"] : []),
  state: "completed",
})

const gateRoom = (dirs: Direction[], state: CellState = "reachable"): GridCell => ({
  type: "room",
  roomType: "encounter",
  family: "key-gate",
  tags: ["gate"],
  dirs: new Set(dirs),
  state,
})

const clickableIn = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>("[data-marker-cell]")).filter(el => el.style?.cursor === "pointer")

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("SiteMapView — corridor clickability", () => {
  it("fires onCellClick for a reachable corridor corner", () => {
    const onClick = vi.fn()
    const { container } = render(
      <SiteMapView grid={makeGrid([[corridor("reachable", true), empty]])} onCellClick={onClick} />
    )
    const targets = clickableIn(container)
    expect(targets.length).toBeGreaterThan(0)
    fireEvent.click(targets[0])
    expect(onClick).toHaveBeenCalledWith(0, 0)
  })

  it("fires onCellClick for a completed corridor corner — navigation to visited nodes", () => {
    const onClick = vi.fn()
    const { container } = render(
      <SiteMapView grid={makeGrid([[corridor("completed", true), empty]])} onCellClick={onClick} />
    )
    const targets = clickableIn(container)
    expect(targets.length).toBeGreaterThan(0)
    fireEvent.click(targets[0])
    expect(onClick).toHaveBeenCalledWith(0, 0)
  })

  it("does not expose clickable target for a straight (non-corner) corridor", () => {
    const onClick = vi.fn()
    const { container } = render(
      <SiteMapView grid={makeGrid([[corridor("reachable", false), empty]])} onCellClick={onClick} />
    )
    expect(clickableIn(container)).toHaveLength(0)
  })

  it("does not expose clickable target for a fogged corridor corner", () => {
    const onClick = vi.fn()
    const { container } = render(
      <SiteMapView grid={makeGrid([[corridor("fogged", true), empty]])} onCellClick={onClick} />
    )
    expect(clickableIn(container)).toHaveLength(0)
  })
})

describe("SiteMapView — room clickability", () => {
  it("fires onCellClick for a reachable room", () => {
    const onClick = vi.fn()
    const { container } = render(<SiteMapView grid={makeGrid([[room("reachable"), empty]])} onCellClick={onClick} />)
    const targets = clickableIn(container)
    expect(targets.length).toBeGreaterThan(0)
    fireEvent.click(targets[0])
    expect(onClick).toHaveBeenCalledWith(0, 0)
  })

  it("fires onCellClick for a completed room — navigation back to solved nodes", () => {
    const onClick = vi.fn()
    const { container } = render(<SiteMapView grid={makeGrid([[room("completed"), empty]])} onCellClick={onClick} />)
    const targets = clickableIn(container)
    expect(targets.length).toBeGreaterThan(0)
    fireEvent.click(targets[0])
    expect(onClick).toHaveBeenCalledWith(0, 0)
  })

  it("does not expose clickable target for a fogged room", () => {
    const onClick = vi.fn()
    const { container } = render(<SiteMapView grid={makeGrid([[room("fogged"), empty]])} onCellClick={onClick} />)
    expect(clickableIn(container)).toHaveLength(0)
  })

  it("does not render a fogged room at all", () => {
    const { container } = render(<SiteMapView grid={makeGrid([[room("fogged"), empty]])} />)
    expect(container.querySelectorAll("[data-marker-cell]")).toHaveLength(0)
  })
})

describe("SiteMapView — one-way drop", () => {
  // from-node, launch, the obstacle's cells, landing, to-node, all in sight: the drop as the carve lays it.
  const { grid: bare, at } = dropGrid(AXES[0], "room", "room", "visible")
  const grid: FloorGrid = { ...bare, difficulty: "expert" }
  const every = Array.from({ length: DROP_AT.toNode + 1 }, (_, i) => at(i))
  const obstacle = obstacleIndexes.map(at)
  const cellKey = ([r, c]: readonly [number, number]) => `${r},${c}`

  const findCell = (container: HTMLElement, [r, c]: readonly [number, number]) =>
    container.querySelector<HTMLElement>(`[data-marker-at="${r},${c}"]`) ?? undefined

  it("attaches a tap to no cell of the obstacle, wherever the explorer stands", () => {
    for (const standing of every) {
      const { container, unmount } = render(<SiteMapView grid={grid} onCellClick={() => {}} explorerPos={standing} />)
      for (const cell of obstacle) expect(findCell(container, cell)?.style.cursor).not.toBe("pointer")
      unmount()
    }
  })

  it("draws something on every cell it attaches a tap to, wherever the explorer stands", () => {
    for (const standing of every) {
      const { container, unmount } = render(<SiteMapView grid={grid} onCellClick={() => {}} explorerPos={standing} />)
      const taps = Array.from(container.querySelectorAll<HTMLElement>("[data-marker-cell]")).filter(
        el => el.style.cursor === "pointer"
      )
      for (const tap of taps) expect(tap.querySelector("svg")?.childElementCount ?? 0).toBeGreaterThan(0)
      unmount()
    }
  })

  it.each([DROP_AT.launch, DROP_AT.landing])(
    "draws the explorer after the drop's art, in front of it, at index %i",
    index => {
      const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} explorerPos={at(index)} />)
      const drop = container.querySelector(`[data-node-sprite="drop:${cellKey(obstacle[obstacle.length - 1])}"]`)!
      const explorer = container.querySelector("[data-explorer]")!
      expect(drop).not.toBeNull()
      expect(explorer).not.toBeNull()
      expect(drop.compareDocumentPosition(explorer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  )

  it("offers the player a tap on the launch and on the landing from their own node", () => {
    // The ends are dead ends the player reaches by walking, so they are tappable once seen as reachable.
    const reached: FloorGrid = { ...dropGrid(AXES[0], "room", "room", "reachable").grid, difficulty: "expert" }
    const { container: fromSide } = render(
      <SiteMapView grid={reached} onCellClick={() => {}} explorerPos={at(DROP_AT.fromNode)} />
    )
    expect(findCell(fromSide, at(DROP_AT.launch))?.style.cursor).toBe("pointer")
    const { container: toSide } = render(
      <SiteMapView grid={reached} onCellClick={() => {}} explorerPos={at(DROP_AT.toNode)} />
    )
    expect(findCell(toSide, at(DROP_AT.landing))?.style.cursor).toBe("pointer")
  })
})

// Walls are cells, not edges (see tileRegions.ts), so "is there a wall here" is a question about
// which region a CELL landed in — asserted on the region data rather than sniffed out of rendered SVG.
const regionsOf = (grid: FloorGrid) => tileRegionsFor(grid, buildRoomClaims(grid))

const coversSquare = (rects: readonly Rect[], row: number, col: number) =>
  rects.some(([x, y, w, h]) => x === cellLeft(col) && y === cellTop(row) && w === CELL && h === CELL)

// What the map draws in the thin gap on a cell's west side — floor where the way is open, wall where
// it is not, and nothing at all where it is the mouth of a passage still in the dark.
const westGapOf = (grid: FloorGrid, row: number, col: number): "floor" | "wall" | "nothing" => {
  const isGap = ([x, y, w, h]: Rect) => x === cellLeft(col) - SIDE_W && y === cellTop(row) && w === SIDE_W && h === CELL
  if (allRects(grid, g => [g.floorRoom, g.floorCorridor]).some(isGap)) return "floor"
  if (allRects(grid, g => [g.wallMass, g.wallFace]).some(isGap)) return "wall"
  return "nothing"
}

// Regions are grouped per tier now (a gated pocket is built of its own stone), and these assertions
// are about geometry rather than material, so they look across every tier the floor holds.
const allRects = (grid: FloorGrid, pick: (g: StateGroups) => Record<string, Rect[]>[]): Rect[] =>
  [...regionsOf(grid).values()].flatMap(groups => pick(groups).flatMap(part => Object.values(part).flat()))

const isWall = (grid: FloorGrid, row: number, col: number) =>
  coversSquare(
    allRects(grid, g => [g.wallMass, g.wallFace]),
    row,
    col
  )

// The state group a drawn cell landed in. A claimed cell borrows its owner's state, so this is how
// the map says which room owns a contested void cell.
const floorStateOf = (grid: FloorGrid, row: number, col: number) => {
  for (const tierGroups of regionsOf(grid).values()) {
    for (const part of [tierGroups.floorRoom, tierGroups.floorCorridor]) {
      for (const [state, rects] of Object.entries(part)) {
        if (coversSquare(rects, row, col)) return state
      }
    }
  }
  return null
}

describe("SiteMapView — junction merging", () => {
  // Grid layout: fork | void | fork, 1 row.
  it("opens the wall between two forks that each claim a side of the void between them", () => {
    // Neither fork has a real graph edge to the other; each claims its own adjacent void
    // cell, and the shared boundary should render with no wall on either side.
    const grid = makeGrid([[fork("visible"), empty, fork("visible")]])
    expect(isWall(grid, 0, 1)).toBe(false)
    expect(floorStateOf(grid, 0, 1)).toBe("visible")
  })

  it("does not merge non-junction rooms sharing a claimed void the same way", () => {
    // puzzle rooms don't claim void at all, so the shared cell renders as nothing and
    // each room keeps its own wall facing the gap.
    const grid = makeGrid([[room("visible"), empty, room("visible")]])
    expect(isWall(grid, 0, 1)).toBe(true)
    expect(floorStateOf(grid, 0, 1)).toBe(null)
  })
})

describe("SiteMapView — diagonal claim stability across a hidden-passage reveal", () => {
  // (0,2) treasure -- (1,2) corridor -- (2,2) fork -- (2,1) corridor
  // (1,1) is a diagonal void cell that both the fork (offset -1,-1, flanks (1,2) and (2,1),
  // both real graph edges) and the treasure (offset 1,-1, flanks (1,2) real + (0,1) only
  // claimed-as-void) can claim. The fork's two real-edge flanks should always outrank the
  // treasure's one real + one incidental flank, regardless of scan order — this is the
  // exact shape that caused a hidden treasure's reveal to steal a wall-open cell out from
  // under an unrelated fork elsewhere on the map.
  const buildGrid = (treasureCell: GridCell): FloorGrid =>
    makeGrid([
      [empty, empty, treasureCell],
      [empty, empty, straightCorridor("reachable", ["n", "s"])],
      [empty, straightCorridor("reachable", ["e"]), fork("reachable", ["n", "w"])],
    ])

  it("keeps the fork's claim on the shared diagonal cell once the hidden treasure is revealed", () => {
    // Distinct states put the fork and the treasure in distinct floor groups, so whichever one owns
    // cell (1,1) is named by the group that cell lands in.
    const hidden = buildGrid(empty)
    const revealed = buildGrid(leafTreasure("visible", ["s"]))

    const forkState = floorStateOf(hidden, 2, 2)
    expect(floorStateOf(hidden, 1, 1)).toBe(forkState)
    expect(floorStateOf(revealed, 1, 1)).toBe(forkState)
  })

  it("breaks an exact flank-strength tie in favor of the fork, regardless of either room's state", () => {
    // fork(2,0), dirs {n} -- (1,0) corridor -- (1,1) contested void -- (0,1) corridor -- treasure(0,2), dirs {w}
    // Here BOTH claimants have exactly one real-edge flank (fork's north, treasure's west)
    // plus one same-pass claimed-void flank (fork's east neighbor (2,1), treasure's south
    // neighbor (1,2)) — a genuine tie in flank strength. A first fix broke this tie by
    // progression state (completed > reachable), but that reintroduced the same instability
    // one level up: once the treasure was ALSO completed (its chest opened), both claimants
    // tied on state too and ownership flipped again. Room type doesn't change mid-session,
    // so ranking by that — fork over leaf room — must hold no matter what state either is in.
    //
    // Fork winning means (1,1) joins the fork's footprint and takes the fork's state with it. Only
    // the differing-states case can say so: when both owners are in the SAME state the two
    // outcomes are pixel-for-pixel identical, so there is nothing left to assert.
    const buildGrid = (treasureState: CellState, forkState: CellState): FloorGrid =>
      makeGrid([
        [empty, straightCorridor(treasureState, ["e"]), leafTreasure(treasureState, ["w"])],
        [straightCorridor(treasureState, ["n", "s"]), empty, empty],
        [fork(forkState, ["n"]), empty, empty],
      ])

    const grid = buildGrid("reachable", "completed")
    expect(floorStateOf(grid, 1, 1)).toBe("completed")
  })
})

describe("SiteMapView — portals never render as completed", () => {
  // A staircase/entrance/exit is a transition, not a task — the entrance is always marked explored
  // and used staircases complete, but they must not show the ✓ badge that implies a solved room.
  it("does not badge a completed stairhead (staircase) with the ✓", () => {
    // stairhead at (0,1); entrancePos is (0,0), so this is unambiguously a stairhead, not the entrance.
    const { container } = render(<SiteMapView grid={makeGrid([[room("reachable"), portal("completed", "s:main")]])} />)
    expect(container.textContent).not.toContain("✓")
  })

  it("still badges a completed regular room with the ✓ (control)", () => {
    const { container } = render(<SiteMapView grid={makeGrid([[room("completed"), empty]])} />)
    expect(container.textContent).toContain("✓")
  })
})

describe("SiteMapView — explorer snaps on floor switch", () => {
  Element.prototype.scrollTo = vi.fn()

  // The explorer's box carries the position, whether it drew as a character sprite or as the fallback
  // dot — so this asserts where the explorer IS without caring which of the two it got.
  const explorerAt = (container: HTMLElement) => container.querySelector("[data-explorer]")

  it("places the explorer at the new floor's entrance immediately instead of animating a walk", () => {
    const floor0 = makeGrid([[room("completed"), room("reachable")]])
    const { container, rerender } = render(<SiteMapView grid={floor0} explorerPos={[0, 1]} currentFloor={0} />)

    // Floor switch: new grid + new currentFloor key → the dot remounts and snaps to (0,0),
    // rather than gliding from the previous floor's (0,1).
    const floor1 = makeGrid([[room("reachable"), room("reachable")]])
    rerender(<SiteMapView grid={floor1} explorerPos={[0, 0]} currentFloor={1} />)

    const { cx, cy } = cellCenter(0, 0)
    expect(explorerAt(container)?.getAttribute("data-at")).toBe(`${cx},${cy}`)
  })
})

describe("SiteMapView — long corridor click target", () => {
  // jsdom doesn't implement scrollTo; SiteMapView calls it to center on explorerPos.
  Element.prototype.scrollTo = vi.fn()

  // ExplorerDot animates a move over real requestAnimationFrame callbacks. Left alone, a
  // rerender that changes explorerPos schedules one that's still pending when this test
  // file's environment tears down, and it fires afterward against a torn-down jsdom —
  // an unhandled exception that fails the whole run despite every test having passed.
  // Advancing a fake clock each call converges the animation synchronously instead.
  let mockRafTime = 0
  vi.spyOn(window, "requestAnimationFrame").mockImplementation(cb => {
    mockRafTime += 50
    cb(mockRafTime)
    return 0
  })

  // A marker is found by the cell it belongs to, wherever it is drawn: an arrow beside the explorer is not on its cell.
  const findCell = (container: HTMLElement, r: number, c: number) =>
    container.querySelector<HTMLElement>(`[data-marker-at="${r},${c}"]`) ?? undefined

  it("puts a clickable target at the near end of a long visible corridor, routed to the far corner", () => {
    // fork(0,0) -- visible -- visible -- reachable corner(0,3). Only the corner has a real
    // click target normally; a long run like this could scroll it off screen entirely.
    const onClick = vi.fn()
    const grid = makeGrid([
      [
        fork("completed", ["e"]),
        straightCorridor("visible", ["e", "w"]),
        straightCorridor("visible", ["e", "w"]),
        straightCorridor("reachable", ["n", "e"]),
      ],
    ])
    const { container } = render(<SiteMapView grid={grid} onCellClick={onClick} explorerPos={[0, 0]} />)
    const nearCell = findCell(container, 0, 1)
    expect(nearCell?.style.cursor).toBe("pointer")
    fireEvent.click(nearCell!)
    expect(onClick).toHaveBeenCalledWith(0, 3)
  })

  it("does not reroute a corridor that's already its own corner", () => {
    const onClick = vi.fn()
    const grid = makeGrid([[fork("completed", ["e"]), corridor("reachable", true)]])
    const { container } = render(<SiteMapView grid={grid} onCellClick={onClick} explorerPos={[0, 0]} />)
    fireEvent.click(findCell(container, 0, 1)!)
    expect(onClick).toHaveBeenCalledWith(0, 1)
  })

  it("renders the near-end marker as a direction arrow, not a plain dot", () => {
    const grid = makeGrid([
      [fork("completed", ["e"]), straightCorridor("visible", ["e", "w"]), straightCorridor("reachable", ["n", "e"])],
    ])
    const { container } = render(<SiteMapView grid={grid} explorerPos={[0, 0]} />)
    const nearCell = findCell(container, 0, 1)
    expect(nearCell?.querySelector("polygon")).toBeTruthy()
    // No dot — only the invisible disc that catches the tap, which every marker carries.
    const circles = Array.from(nearCell?.querySelectorAll("circle") ?? [])
    expect(circles.every(c => c.getAttribute("fill") === "transparent")).toBe(true)
  })

  it("hides the run-target marker the instant the explorer starts traveling elsewhere", () => {
    // The marker tracks the dot's *visual* (settled) position, not the raw explorerPos
    // prop — so as soon as a move is in flight, the old junction's markers disappear
    // immediately instead of lingering until the glide finishes.
    const grid = makeGrid([
      [fork("completed", ["e"]), straightCorridor("visible", ["e", "w"]), straightCorridor("reachable", ["n", "e"])],
    ])
    const { container, rerender } = render(<SiteMapView grid={grid} explorerPos={[0, 0]} />)
    expect(findCell(container, 0, 1)?.querySelector("polygon")).toBeTruthy()

    rerender(<SiteMapView grid={grid} explorerPos={[0, 2]} />)
    // Gone, and the box may be gone with it: a cell with nothing to draw and nothing to tap is not drawn.
    expect(findCell(container, 0, 1)?.querySelector("polygon")).toBeFalsy()
  })
})

describe("SiteMapView — zoom", () => {
  Element.prototype.scrollTo = vi.fn()

  // The zoom is applied to the DOM directly (see useMapZoom): the map scales by transform, and the
  // sizer box around it carries the scaled footprint that the scroll area measures.
  const mapScale = (container: HTMLElement) => {
    const transform = container.querySelector<HTMLElement>("[data-map]")!.style.transform
    return Number(/scale\(([\d.]+)\)/.exec(transform)?.[1])
  }
  const sizerSize = (container: HTMLElement) => {
    const sizer = container.querySelector("[data-map]")!.parentElement!
    return { width: parseFloat(sizer.style.width), height: parseFloat(sizer.style.height) }
  }
  const scrollArea = (container: HTMLElement) => container.querySelector("[data-map-scroll]") as HTMLElement

  const wheel = (container: HTMLElement, deltaY: number, times = 1) => {
    for (let i = 0; i < times; i++) {
      fireEvent.wheel(scrollArea(container), { deltaY, ctrlKey: true, clientX: 0, clientY: 0 })
    }
  }

  const twoByTwo = () =>
    makeGrid([
      [room("reachable"), room("reachable")],
      [room("reachable"), room("reachable")],
    ])

  it("scales the map up on a ctrl + wheel zoom-in, and grows its footprint to match", () => {
    const { container } = render(<SiteMapView grid={twoByTwo()} />)
    const before = sizerSize(container)
    expect(mapScale(container)).toBe(1)

    wheel(container, -100)

    const scale = mapScale(container)
    expect(scale).toBeGreaterThan(1)
    expect(sizerSize(container).width).toBeCloseTo(before.width * scale)
    expect(sizerSize(container).height).toBeCloseTo(before.height * scale)
  })

  it("leaves a plain wheel to scroll the map instead of zooming it", () => {
    const { container } = render(<SiteMapView grid={twoByTwo()} />)

    fireEvent.wheel(scrollArea(container), { deltaY: -100, clientX: 0, clientY: 0 })

    expect(mapScale(container)).toBe(1)
  })

  it("stops zooming at the limits, so the map can't be lost off either end", () => {
    const { container } = render(<SiteMapView grid={twoByTwo()} />)

    wheel(container, -400, 20)
    expect(mapScale(container)).toBeCloseTo(MAX_ZOOM)

    wheel(container, 400, 40)
    expect(mapScale(container)).toBeCloseTo(MIN_ZOOM)
  })

  it("keeps the zoom across a re-render, which would otherwise reset the footprint it wrote", () => {
    const { container, rerender } = render(<SiteMapView grid={twoByTwo()} />)
    wheel(container, -100)
    const zoomed = { scale: mapScale(container), sizer: sizerSize(container) }

    rerender(<SiteMapView grid={twoByTwo()} explorerPos={[0, 0]} />)

    expect(mapScale(container)).toBe(zoomed.scale)
    expect(sizerSize(container)).toEqual(zoomed.sizer)
  })
})

describe("SiteMapView — pinch zoom", () => {
  Element.prototype.scrollTo = vi.fn()

  const mapScale = (container: HTMLElement) =>
    Number(/scale\(([\d.]+)\)/.exec(container.querySelector<HTMLElement>("[data-map]")!.style.transform)?.[1])
  const scrollArea = (container: HTMLElement) => container.querySelector("[data-map-scroll]") as HTMLElement
  const fingers = (spread: number) => [
    { clientX: 100 - spread, clientY: 100 },
    { clientX: 100 + spread, clientY: 100 },
  ]

  it("grows the map as two fingers spread apart", () => {
    const { container } = render(<SiteMapView grid={makeGrid([[room("reachable"), room("reachable")]])} />)

    fireEvent.touchStart(scrollArea(container), { touches: fingers(50) })
    fireEvent.touchMove(scrollArea(container), { touches: fingers(100) })

    expect(mapScale(container)).toBeCloseTo(2)
  })

  it("ignores a one-finger drag, which still scrolls the map", () => {
    const { container } = render(<SiteMapView grid={makeGrid([[room("reachable"), room("reachable")]])} />)

    fireEvent.touchStart(scrollArea(container), { touches: [{ clientX: 100, clientY: 100 }] })
    fireEvent.touchMove(scrollArea(container), { touches: [{ clientX: 140, clientY: 100 }] })

    expect(mapScale(container)).toBe(1)
  })

  it("moves nothing but the map's own transform, so the browser's scroll is not fought for the pan", () => {
    // THE BUG THIS IS FOR: the pinch used to resize the sizer and write `scrollLeft` on every move. That
    // is a layout of the whole floor and a scroll clamp per frame — and on iOS the browser has usually
    // already taken the gesture for its own scrolling by the time the second finger lands, so the two
    // dragged the map in opposite directions. The pan is the browser's two-finger scroll now; the pinch
    // only scales.
    const { container } = render(<SiteMapView grid={makeGrid([[room("reachable"), room("reachable")]])} />)
    const area = scrollArea(container)
    const sizer = container.querySelector("[data-map]")!.parentElement as HTMLElement
    const footprintBefore = sizer.style.width

    const travelled = (spread: number, mid: number) => [
      { clientX: mid - spread, clientY: 100 },
      { clientX: mid + spread, clientY: 100 },
    ]
    fireEvent.touchStart(area, { touches: travelled(50, 100) })
    fireEvent.touchMove(area, { touches: travelled(75, 140) })

    expect(mapScale(container)).toBeCloseTo(1.5)
    expect(area.scrollLeft).toBe(0)
    expect(sizer.style.width).toBe(footprintBefore)
  })

  it("grows the map around the point the fingers closed on, not around its own corner", () => {
    const { container } = render(<SiteMapView grid={makeGrid([[room("reachable"), room("reachable")]])} />)
    const map = container.querySelector<HTMLElement>("[data-map]")!

    // jsdom lays nothing out, so the map sits at the origin: the midpoint of the fingers, x=100, is the
    // map's own x=100 at 1x.
    fireEvent.touchStart(scrollArea(container), { touches: fingers(50) })
    fireEvent.touchMove(scrollArea(container), { touches: fingers(100) })

    // At 2x that point would land at x=200 — the shift puts it back where the fingers are holding it.
    const shift = Number(/translate\((-?[\d.]+)px/.exec(map.style.transform)?.[1])
    expect(shift + 100 * 2).toBeCloseTo(100)
  })

  it("holds the commit until the browser stops scrolling, then gives the footprint the new zoom", () => {
    // THE BUG THIS IS FOR: committing the moment the fingers lifted measured the map through a scroll
    // offset iOS had not yet handed to this thread — where the floor sat BEFORE the two-finger pan —
    // and then scrolled to put that back. The zoom itself was right the whole way; letting go moved
    // the map somewhere unrelated to the gesture.
    vi.useFakeTimers()
    try {
      const { container } = render(<SiteMapView grid={makeGrid([[room("reachable"), room("reachable")]])} />)
      const area = scrollArea(container)
      const sizer = container.querySelector("[data-map]")!.parentElement as HTMLElement
      const widthBefore = parseFloat(sizer.style.width)

      fireEvent.touchStart(area, { touches: fingers(50) })
      fireEvent.touchMove(area, { touches: fingers(100) })
      fireEvent.touchEnd(area, { touches: [] })

      // The scale the fingers showed is on screen, but nothing has been measured yet.
      expect(mapScale(container)).toBeCloseTo(2)
      expect(parseFloat(sizer.style.width)).toBe(widthBefore)

      // The pan is still running, and every scroll it does pushes the commit out again.
      vi.advanceTimersByTime(100)
      fireEvent.scroll(area)
      vi.advanceTimersByTime(100)
      expect(parseFloat(sizer.style.width)).toBe(widthBefore)

      // It comes to rest.
      vi.advanceTimersByTime(200)
      expect(mapScale(container)).toBeCloseTo(2)
      expect(parseFloat(sizer.style.width)).toBeCloseTo(widthBefore * 2)
      expect(container.querySelector<HTMLElement>("[data-map]")!.style.transform).not.toContain("translate")
    } finally {
      vi.useRealTimers()
    }
  })

  it("commits a waiting pinch as soon as a finger lands, since that stops the scroll dead", () => {
    vi.useFakeTimers()
    try {
      const { container } = render(<SiteMapView grid={makeGrid([[room("reachable"), room("reachable")]])} />)
      const area = scrollArea(container)
      const sizer = container.querySelector("[data-map]")!.parentElement as HTMLElement
      const widthBefore = parseFloat(sizer.style.width)

      fireEvent.touchStart(area, { touches: fingers(50) })
      fireEvent.touchMove(area, { touches: fingers(100) })
      fireEvent.touchEnd(area, { touches: [] })
      // No waiting it out: the next gesture starts, and would otherwise build on the old scale.
      fireEvent.touchStart(area, { touches: [{ clientX: 100, clientY: 100 }] })

      expect(parseFloat(sizer.style.width)).toBeCloseTo(widthBefore * 2)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe("SiteMapView — zoom reset", () => {
  Element.prototype.scrollTo = vi.fn()

  const mapScale = (container: HTMLElement) =>
    Number(/scale\(([\d.]+)\)/.exec(container.querySelector<HTMLElement>("[data-map]")!.style.transform)?.[1])
  const scrollArea = (container: HTMLElement) => container.querySelector("[data-map-scroll]") as HTMLElement

  it("returns to the default zoom on a double-click, however far the map was zoomed", () => {
    const { container } = render(<SiteMapView grid={makeGrid([[room("reachable"), room("reachable")]])} />)

    fireEvent.wheel(scrollArea(container), { deltaY: -300, ctrlKey: true, clientX: 0, clientY: 0 })
    expect(mapScale(container)).toBeGreaterThan(1)

    fireEvent.dblClick(scrollArea(container), { clientX: 0, clientY: 0 })

    expect(mapScale(container)).toBe(1)
  })
})

describe("SiteMapView — the explored-state wash", () => {
  Element.prototype.scrollTo = vi.fn()

  const passage = (dirs: Direction[], state: CellState): GridCell => ({ type: "corridor", dirs: new Set(dirs), state })
  // One passage walked through three states, west to east: its walls run past all three.
  const mixedStates = () =>
    makeGrid([[passage(["e"], "visible"), passage(["w", "e"], "completed"), passage(["w"], "reachable")]])
  const subpaths = (d: string | null) => (d ?? "").match(/M[^M]*/g) ?? []
  const washes = (container: HTMLElement) =>
    Array.from(container.querySelectorAll<SVGPathElement>("path")).filter(
      p => p.getAttribute("fill") === "#000000" && [0.12, 0.2].includes(Number(p.getAttribute("opacity")))
    )

  it("darkens the floor of a cell the explorer has only seen or already finished", () => {
    const { container } = render(<SiteMapView grid={mixedStates()} explorerPos={[0, 2]} />)

    expect(washes(container).length).toBeGreaterThan(0)
  })

  it("leaves the wall faces and the rock beside that floor in one even tone", () => {
    const { container } = render(<SiteMapView grid={mixedStates()} explorerPos={[0, 2]} />)
    const stone = Array.from(container.querySelectorAll<SVGPathElement>("path")).filter(
      p => p.hasAttribute("data-face") || p.getAttribute("fill") === tierPalette.starter.wallBase
    )
    const washed = new Set(washes(container).flatMap(p => subpaths(p.getAttribute("d"))))

    expect(stone.length).toBeGreaterThan(0)
    expect(stone.flatMap(p => subpaths(p.getAttribute("d"))).filter(rect => washed.has(rect))).toEqual([])
  })
})

describe("SiteMapView — the shade the lamp is read against", () => {
  Element.prototype.scrollTo = vi.fn()

  const shades = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>("[data-floor-shade]"))
  /** A colour as the DOM gives it back, which spaces its parts out however it likes. */
  const colour = (value: string) => value.replace(/\s+/g, "")
  const twoRooms = () => makeGrid([[room("reachable"), room("reachable")]])
  /** Where an element sits in the map's draw order — DOM order IS depth order here. */
  const depthOf = (container: HTMLElement, el: Element) => Array.from(container.querySelectorAll("*")).indexOf(el)

  it("lays the tier's own dark over the floor, so a lit place has something to be bright against", () => {
    const { container } = render(<SiteMapView grid={twoRooms()} />)

    expect(shades(container).length).toBeGreaterThan(0)
    expect(colour(shades(container)[0].style.background)).toBe(colour(tierPalette.starter.shade))
  })

  it("takes its colour from the tier, so the dark outside the torchlight is that rank's own night", () => {
    const { container } = render(<SiteMapView grid={{ ...twoRooms(), difficulty: "expert" }} />)

    expect(colour(shades(container)[0].style.background)).toBe(colour(tierPalette.expert.shade))
    expect(tierPalette.expert.shade).not.toBe(tierPalette.starter.shade)
  })

  it("darkens a rank's wall face by that rank's own chosen night, in its own near-black", () => {
    const { container } = render(<SiteMapView grid={{ ...twoRooms(), difficulty: "expert" }} />)
    const face = container.querySelector<SVGPathElement>("[data-face]")!
    const faceNight = container.querySelector<SVGPathElement>("[data-face-night]")!

    expect(faceNight.getAttribute("d")).toBe(face.getAttribute("d"))
    expect(faceNight.getAttribute("fill")).toBe(tierPalette.expert.outline)
    expect(Number(faceNight.getAttribute("opacity"))).toBe(tierPalette.expert.faceNight)
    // Under the night itself: it deepens the face's own stone rather than lying over the whole picture.
    expect(depthOf(container, faceNight)).toBeLessThan(depthOf(container, shades(container)[0]))
  })
  it("leaves the click markers out of the full pass, which is what they are read by", () => {
    // Washing the markers with the floor costs them most of their contrast against it. The full pass
    // goes under them; only the second, lighter pass — the one that seats the standing furniture in the
    // same dark — is over the top.
    const { container } = render(<SiteMapView grid={twoRooms()} />)
    const marker = container.querySelector("[data-marker-cell]")!
    const [full, second] = shades(container)

    expect(second).toBeDefined()
    expect(depthOf(container, full)).toBeLessThan(depthOf(container, marker))
    expect(depthOf(container, second)).toBeGreaterThan(depthOf(container, marker))
    expect(Number(second.style.opacity)).toBeLessThan(1)
  })

  it("burns each rank's lamp at that rank's own share, so a lit room is not bleached by it", () => {
    const litStrength = (difficulty: Difficulty) => {
      const { container } = render(<SiteMapView grid={{ ...twoRooms(), difficulty }} explorerPos={[0, 0]} />)
      const lit = container.querySelector<HTMLElement>("[data-torch='lit']")!
      return Number(lit.style.getPropertyValue("--map-lit-strength"))
    }

    expect(litStrength("starter")).toBeCloseTo(lampStrength() * tierPalette.starter.lamp, 5)
    expect(litStrength("expert")).toBeCloseTo(lampStrength() * tierPalette.expert.lamp, 5)
  })

  it("lifts a shaft's room by the rank's own share too, so daylight does not bleach a lit rank", () => {
    const grid = twoRooms()
    const claims = buildRoomClaims(grid)
    const strengthAt = (share: number) => {
      const { container } = render(
        <BeamLight grid={grid} claims={claims} shafts={["0,1"]} torchPlace={new Set()} share={share} />
      )
      const lit = container.querySelector<HTMLElement>("[data-beam='lit']")!
      return Number(lit.style.getPropertyValue("--map-lit-strength"))
    }

    expect(strengthAt(0.3)).toBeCloseTo(strengthAt(1) * 0.3, 5)
  })

  it("draws the lit place over the shade, or the lamp would be washed out by it", () => {
    const { container } = render(<SiteMapView grid={twoRooms()} explorerPos={[0, 0]} />)
    const lit = container.querySelector("[data-torch='lit']")!
    const [full] = shades(container)

    expect(depthOf(container, lit)).toBeGreaterThan(depthOf(container, full))
  })

  it("scales the stone up rather than adding light to it, so a lit room keeps its masonry", () => {
    // `screen` ADDS, and adding lifts the darks further than the lights: the joints came up with the
    // slabs and the floor flattened. Measured on the starter floor it left 23% of the art's own texture
    // and put the lit floor 20 L* above the stone it is cut from — a bleached room beside an unlit one
    // that had kept its grain. `color-dodge` DIVIDES, which is a scale, so the ratios that ARE the
    // texture survive it: 102% at the same brightness. Pinned because the two are one word apart.
    const { container } = render(<SiteMapView grid={twoRooms()} explorerPos={[0, 0]} />)
    const lit = container.querySelector<HTMLElement>("[data-torch='lit']")!

    expect(lit.parentElement?.style.mixBlendMode).toBe("color-dodge")
  })

  it("softens its own edge, because nothing in the picture casts a hard-edged light", () => {
    // The place is lit by rule and the rule is a union of cell squares, so the lamp used to end on a
    // staircase of right angles — a ruled line down a corridor's flanks with nothing in the scene opaque
    // enough to account for it. Read as a tile coloured in rather than as ground a lamp falls on.
    //
    // Both halves are asserted because either alone is the bug: the blur has to be there, and it has to
    // be on the element that holds the cut rather than on the cut itself — a filter is applied BEFORE
    // clip-path, so a blur written next to the path comes back with the same hard path.
    const { container } = render(<SiteMapView grid={twoRooms()} explorerPos={[0, 0]} />)
    const lit = container.querySelector<HTMLElement>("[data-torch='lit']")!

    expect(lit.style.filter).toMatch(/^blur\([\d.]+px\)$/)
    expect(lit.style.clipPath).toBe("")
    expect((lit.firstElementChild as HTMLElement).style.clipPath).toContain("path(")
  })
})

describe("SiteMapView — a wall only opens onto something drawn", () => {
  // Void a lit room does not claim is bare stone — nothing is ever drawn there, so an opening onto
  // it reads as a doorway the player can walk through and cannot.
  it("keeps the wall toward void no lit room claims", () => {
    const grid = makeGrid([[fork("fogged"), empty, fork("reachable")]])
    expect(isWall(grid, 0, 1)).toBe(true)
  })

  // Fog is not void, but nor is a passage's whole route the map's to give away: drawing an unlit
  // corridor as nothing traced it through the stone, direction and length readable without walking it.
  // The passage is walled; only its MOUTH stays open, and that opening is what says the way carries on.
  it("hides an unexplored passage and leaves only its mouth open", () => {
    const eastward: GridCell = {
      type: "room",
      roomType: "encounter",
      family: "sumplete",
      dirs: new Set<Direction>(["e"]),
      state: "reachable",
    }
    const grid = makeGrid([[eastward, straightCorridor("fogged", ["w", "e"]), empty]])
    expect(isWall(grid, 0, 1)).toBe(true)
    expect(floorStateOf(grid, 0, 1)).toBe(null)
    // Between the lit room and the dark passage: the mouth.
    expect(westGapOf(grid, 0, 1)).toBe("nothing")
  })

  // Same hole, other cause, opposite cure: the corridor east is real and lit, and only invisible
  // because a fork further on had absorbed it into a footprint that is itself still fogged. The
  // passage is genuinely there — it draws on its own state, and the doorway onto it stays open.
  it("draws a lit corridor claimed by a room that is still fogged, and keeps the way in open", () => {
    const eastward: GridCell = {
      type: "room",
      roomType: "encounter",
      family: "sumplete",
      dirs: new Set<Direction>(["e"]),
      state: "reachable",
    }
    const grid = makeGrid([[eastward, straightCorridor("visible", ["w"]), fork("fogged", ["w"])]])
    expect(floorStateOf(grid, 0, 1)).toBe("visible")
    expect(isWall(grid, 0, 1)).toBe(false)
  })
})

// ── Archways ──────────────────────────────────────────────────────────────────
// An arch stands at the way into a CHAMBER — a room with a footprint — and only where the bands either
// side of the opening are wall, so its jambs have corners to stand on. It is the one thing on the map
// painted OVER the explorer, which is what makes the player walk under it rather than over it.

const archesIn = (container: HTMLElement) => spriteMatching(container, "arch")

// A dead-end treasure chamber. Its `treasure` tag is what makes it claim the cells around it — a footprint
// is what separates a place from a station on the way (see canClaimVoid).
const chamber = (state: CellState): GridCell => ({
  type: "room",
  roomType: "encounter",
  family: "treasure-chest",
  tags: ["treasure"],
  dirs: new Set<Direction>(["n"]),
  state,
})

// A corridor running down into that chamber: the chamber claims the cells around it, the mouth of the
// corridor included, so the way in is the gap at (1,1) — with stone either side to stand jambs on.
const doorwayGrid = () =>
  makeGrid([
    [empty, corridor("completed", false), empty],
    [empty, corridor("completed", false), empty],
    [empty, chamber("completed"), empty],
  ])

describe("corner rocks", () => {
  const rocksIn = (grid: FloorGrid, hasArt: (tier: Tileset) => boolean) =>
    cornerRocksFor(grid, buildRoomClaims(grid), undefined, hasArt).map(({ row, col, side }) => `${row},${col},${side}`)

  it("gathers rock where a side wall closes a back wall, never in a doorway", () => {
    expect(rocksIn({ ...doorwayGrid(), tileset: "cave" }, () => true).sort()).toEqual([
      "0,1,e",
      "0,1,w",
      "1,0,w",
      "1,2,e",
    ])
  })

  it("leaves a tileset without corner rock art bare", () => {
    expect(rocksIn({ ...doorwayGrid(), tileset: "cave" }, () => false)).toEqual([])
  })

  it("belongs to the front run whose face it stands against, so it fades with that wall", () => {
    const run = { key: "front", pieces: [], bounds: [0, 0, 0, 0] as Rect, behind: new Set(["1,2", "1,3"]) }
    expect(cornerRockRun([run], { row: 2, col: 3 })?.key).toBe("front")
    expect(cornerRockRun([run], { row: 1, col: 3 })).toBeUndefined()
  })
})

describe("archways", () => {
  it("stands an arch at the way into a chamber", () => {
    const { container } = render(<SiteMapView grid={doorwayGrid()} />)
    const arches = archesIn(container)
    expect(arches).toHaveLength(1)
    expect(boxOf(arches[0]).y).toBe(cellTop(1) - WALL_H - ARCH_RISE)
    // A corner wide on each side of the doorway: the jambs stand in the wall's own thickness.
    expect(boxOf(arches[0]).x).toBe(cellLeft(1) - SIDE_W)
    expect(arches[0].style.opacity).toBe("1")
  })

  it("paints an arch after the explorer, so a doorway passes in front of the player", () => {
    // Only the air is above it (see the mood layer): weather is between the player and the world, an arch
    // is part of the world and stands in front of them in it.
    const { container } = render(<SiteMapView grid={doorwayGrid()} explorerPos={[2, 1]} />)
    const arch = archesIn(container)[0]
    const explorer = container.querySelector("[data-explorer]")!
    expect(explorer.compareDocumentPosition(arch) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("fades the arch the player is standing in, either side of it", () => {
    for (const pos of [
      [0, 1],
      [1, 1],
    ] as const) {
      const { container } = render(<SiteMapView grid={doorwayGrid()} explorerPos={pos} />)
      const opacity = Number(archesIn(container)[0].style.opacity)
      expect(opacity, `explorer at ${pos}`).toBeLessThan(1)
    }
  })

  it("stands its jambs on the floor with a shadow, drawn under the explorer", () => {
    // The arch is painted over the player because they walk UNDER it. They walk OVER its shadow, so the
    // shadow belongs with the floor: darkening their feet as they crossed the doorway would read as the
    // gateway lying on top of them.
    const grid = makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, corridor("completed", false), empty],
      [empty, chamber("completed"), empty],
    ])
    const { container } = render(<SiteMapView grid={grid} explorerPos={[1, 1]} />)
    const shadow = container.querySelector<HTMLElement>("[data-arch-shadow]")
    expect(shadow, "an arch casts on the floor it stands on").toBeTruthy()
    // One band under each jamb, and both at the arch's foot — ARCH_DROP below the wall line it pierces.
    const foot = boxOf(archesIn(container)[0]).y + ARCH_H
    const bands = clipOf(shadow).match(/M\d+ (\d+)/g) ?? []
    expect(bands).toHaveLength(2)
    expect(bands.every(b => Number(b.split(" ")[1]) === foot)).toBe(true)
    // Before the explorer in document order, so the player walks over it rather than under it.
    const explorer = container.querySelector("[data-explorer]")
    expect(shadow!.compareDocumentPosition(explorer!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("draws no arch around an encounter node, which is a station and not a place", () => {
    // A puzzle room on the way through claims nothing, so it is not a chamber. Arching it put a gateway
    // either side of every puzzle in the world — a corridor with doors across it every second step.
    const station = makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, room("completed"), empty],
      [empty, corridor("completed", false), empty],
    ])
    expect(archesIn(render(<SiteMapView grid={station} />).container)).toHaveLength(0)
  })

  it("gives a ward gate one STONE, with the arch standing on its sill", () => {
    // A doorway that is ALSO a rank seam: the chamber beyond is junior, the corridor into it starter. Both
    // the arch and the sill land in this one gap. The arch's middle is transparent so the sill shows
    // through it — without one the jambs stop in mid-air and the reveal runs straight into floor. What
    // must NOT happen is the two using different tiers' stone: a sandstone threshold inside a grey
    // gateway, which is what the ward gate used to look like.
    const seam = makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, corridor("completed", false), empty],
      [empty, { ...chamber("completed"), difficulty: "junior" } as GridCell, empty],
    ])
    const { container } = render(<SiteMapView grid={seam} />)
    const arches = archesIn(container)
    expect(arches).toHaveLength(1)
    // The stone of the band it stands in, which here is the tier being entered.
    expect(urlOf(arches[0])).toContain("junior")
    const sills = container.querySelectorAll("[data-sill]")
    expect(sills).toHaveLength(1)
    // The arch's stone, not the entered tier's — one opening, one material.
    expect(sills[0].querySelector("path")!.getAttribute("fill")).toBe(tierPalette.junior.wallTop)
  })

  it("lays a sill over every tier's floor, so the floor running on across the gap never covers it", () => {
    const seam = makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, corridor("completed", false), empty],
      [empty, { ...chamber("completed"), difficulty: "junior" } as GridCell, empty],
    ])
    const { container } = render(<SiteMapView grid={seam} />)
    const sill = container.querySelector("[data-sill]")!
    const floors = Array.from(container.querySelectorAll<SVGPathElement>("path")).filter(el =>
      (el.getAttribute("fill") ?? "").startsWith("url(#floor-")
    )

    expect(floors.length).toBeGreaterThan(0)
    for (const floor of floors)
      expect(floor.compareDocumentPosition(sill) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("draws no arch into the fog", () => {
    const fogged = makeGrid([
      [empty, corridor("fogged", false), empty],
      [empty, corridor("fogged", false), empty],
      [empty, chamber("completed"), empty],
    ])
    expect(archesIn(render(<SiteMapView grid={fogged} />).container)).toHaveLength(0)
  })
})

// ── Mood ──────────────────────────────────────────────────────────────────────
// The air is overlay only: a wash, drifting motes, and scarabs on the floor (moodSettings.ts). It must
// never be a second set of art, and never stand where there is no floor.

// ── The explorer ──────────────────────────────────────────────────────────────

// ── Torchlight ────────────────────────────────────────────────────────────────

describe("the place the explorer stands is lit", () => {
  // Both washes are one path each, so the cells they cover are countable by the moves in the `d`.
  // Cell squares only: the path also carries the bands joining one lit cell to the next.
  //
  // The FULL pass, which is the one clipped to the floor. The light falls in two (see the standing pass
  // below), and asking for `[data-torch]` flat would count each place twice.
  const litCounts = (container: HTMLElement) =>
    Array.from(container.querySelectorAll<HTMLElement>("[data-torch='lit']")).map(
      el => (clipOf(el).match(/h56v56h-56z/g) ?? []).length
    )

  it("lights the whole corridor RUN, not the tile stood on", () => {
    // A straight passage: standing in the middle lights it end to end, because a torch carried along a
    // corridor lights the corridor. Lighting one cell drew a bright square on a floor with no edge to it.
    const grid = makeGrid([
      [
        straightCorridor("completed", ["e"]),
        straightCorridor("completed", ["e", "w"]),
        straightCorridor("completed", ["e", "w"]),
        straightCorridor("completed", ["w"]),
      ],
    ])
    const { container } = render(<SiteMapView grid={grid} explorerPos={[0, 1]} revealAllCells />)
    const [lit] = litCounts(container)
    expect(lit).toBe(4)
  })

  it("lights a chamber's whole footprint from its own cell", () => {
    // Standing on the room's OWN cell, not one it claims: `claimedBy` has no entry for the owner, and
    // looking the owner up and stopping there lit a single square in the middle of the player's chamber.
    const grid = makeGrid([
      [empty, straightCorridor("completed", ["s"]), empty],
      [empty, chamber("completed"), empty],
      [empty, empty, empty],
    ])
    const { container } = render(<SiteMapView grid={grid} explorerPos={[1, 1]} revealAllCells />)
    const [lit] = litCounts(container)
    expect(lit).toBeGreaterThanOrEqual(1)
  })

  it("crossfades: both the place left and the place entered are drawn during a move", () => {
    // A path cannot tween between two shapes, so the fade is between two of them — the old place going
    // out and the new one coming in. Without it the wash snapped from one room to the next on arrival.
    const grid = makeGrid([
      [straightCorridor("completed", ["s"]), empty],
      [corridor("completed"), empty],
      [straightCorridor("completed", ["n"]), empty],
    ])
    const { container, rerender } = render(<SiteMapView grid={grid} explorerPos={[0, 0]} revealAllCells />)
    expect(container.querySelectorAll("[data-torch='lit']")).toHaveLength(1)
    rerender(<SiteMapView grid={grid} explorerPos={[2, 0]} revealAllCells />)
    expect(container.querySelectorAll("[data-torch='lit']")).toHaveLength(2)
  })

  it("draws no light when no one is on the floor", () => {
    const grid = makeGrid([[corridor("completed"), corridor("completed")]])
    const { container } = render(<SiteMapView grid={grid} revealAllCells />)
    expect(litCounts(container)).toEqual([])
    expect(container.querySelectorAll("[data-torch]")).toHaveLength(0)
  })
})

describe("the light falls in the same two passes the shade does", () => {
  // The shade's second pass lies over everything standing, so that furniture is seated in the same dark
  // it stands in. Without a light pass after it, that wash took a quarter of the tier's night back over
  // everything the lamp had just lit — and the explorer, who is carrying the lamp, came out darker than
  // the floor under their own feet.
  const twoRooms = () => makeGrid([[chamber("completed"), chamber("completed")]])
  const depthOf = (container: HTMLElement, el: Element) => Array.from(container.querySelectorAll("*")).indexOf(el)
  const lit = (container: HTMLElement, pass: "lit" | "standing") =>
    container.querySelector<HTMLElement>(`[data-torch='${pass}']`)!

  it("relights what stands in the room, after the shade that seats it", () => {
    const { container } = render(<SiteMapView grid={twoRooms()} explorerPos={[0, 0]} revealAllCells />)
    const second = Array.from(container.querySelectorAll<HTMLElement>("[data-floor-shade]")).at(-1)!

    expect(lit(container, "standing")).toBeTruthy()
    expect(depthOf(container, lit(container, "standing"))).toBeGreaterThan(depthOf(container, second))
  })

  it("keeps the standing pass the lighter of the two, so the floor still carries the lamp", () => {
    const { container } = render(<SiteMapView grid={twoRooms()} explorerPos={[0, 0]} revealAllCells />)

    expect(Number(lit(container, "standing").style.opacity)).toBeLessThan(Number(lit(container, "lit").style.opacity))
    expect(Number(lit(container, "standing").style.opacity)).toBeGreaterThan(0)
  })

  it("reaches a whole wall face above every lit cell, so a prop is not sawn off at the floor line", () => {
    // A prop is bottom-anchored in its cell and a face band taller than it, and the explorer's head
    // clears their own cell too. Clipped to the floor squares, the standing pass lit a statue against the
    // room's north wall from the waist down and drew a hard line across it.
    const { container } = render(<SiteMapView grid={twoRooms()} explorerPos={[0, 0]} revealAllCells />)
    const topOf = (pass: "lit" | "standing") => parseFloat(lit(container, pass).style.top)

    expect(topOf("standing")).toBe(topOf("lit") - FACE_H)
  })

  it("carries that band across the seams between cells, so the back wall has no unlit slits in it", () => {
    // Two lit cells side by side each carry their own band, with a side wall's thickness of map between
    // them. Left out, that seam stood unlit in the middle of a wall the lamp was otherwise falling on —
    // the back wall of a lit place drawn as a dashed line, one gap per column.
    const grid = makeGrid([
      [
        straightCorridor("completed", ["e"]),
        straightCorridor("completed", ["e", "w"]),
        straightCorridor("completed", ["w"]),
      ],
    ])
    const { container } = render(<SiteMapView grid={grid} explorerPos={[0, 1]} revealAllCells />)

    const rects = [
      ...clipOf(lit(container, "standing")).matchAll(/M(-?[\d.]+)\s*(-?[\d.]+)\s*h\s*(-?[\d.]+)\s*v\s*(-?[\d.]+)/g),
    ].map(m => m.slice(1).map(Number) as [number, number, number, number])
    const bandTop = Math.min(...rects.map(([, y]) => y))
    const band = rects.filter(([, y, , h]) => y === bandTop && h === FACE_H).sort(([a], [b]) => a - b)

    expect(band.length).toBeGreaterThan(1)
    band.forEach(([x, , w], i) => {
      if (i > 0) expect(x).toBe(band[i - 1][0] + band[i - 1][2])
      expect(w).toBeGreaterThan(0)
    })
  })
})

describe("a shaft of daylight falls into a room", () => {
  // The default floor's chambers are under a roof that has given way: the rank's own chance is 0.34 and
  // this floor's first two draws come in under it. Placement itself is `lighting.spec.ts`; what these
  // freeze is what the map does with it.
  const beamedRoom = () =>
    makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, chamber("completed"), empty],
    ])

  it("lights the room with nobody on the floor, so its statue reads from the doorway", () => {
    const { container } = render(<SiteMapView grid={beamedRoom()} revealAllCells />)

    expect(container.querySelector("[data-beam='lit']")).toBeTruthy()
    expect(container.querySelector("[data-torch]")).toBeNull()
  })

  it("lights the chamber whole, not the one cell the shaft comes down in", () => {
    // A square of light in the middle of a room reads as a coloured-in tile; what a room is lit by is a
    // light that reaches its walls. `litPlaceCells` given any cell of a chamber returns the footprint.
    const { container } = render(<SiteMapView grid={beamedRoom()} revealAllCells />)
    const clip = clipOf(container.querySelector<HTMLElement>("[data-beam='lit']"))
    const cells = [...clip.matchAll(new RegExp(`h${CELL}v${CELL}`, "g"))]

    expect(clip).toContain(`M${cellLeft(1)} ${cellTop(1)}`)
    expect(cells.length).toBeGreaterThan(1)
  })

  it("puts none in a floor of passages, which a player walks through rather than stands in", () => {
    const corridors = makeGrid([[corridor("completed", false), corridor("completed", false)]])
    const { container } = render(<SiteMapView grid={corridors} revealAllCells />)

    expect(container.querySelectorAll("[data-beam]")).toHaveLength(0)
  })

  it("hands the room over to the lamp when the explorer walks in, instead of adding to it", () => {
    // Both lights are solved to the same top end, and `color-dodge` multiplies: drawn over each other
    // they take the floor half again as bright as anywhere else on the map. So the shaft's own light
    // fades out on the same crossfade the lamp fades in on, and the room never changes value.
    const { container } = render(<SiteMapView grid={beamedRoom()} explorerPos={[1, 1]} revealAllCells />)

    expect(Number(container.querySelector<HTMLElement>("[data-beam='lit']")!.style.opacity)).toBe(0)
    expect(Number(container.querySelector<HTMLElement>("[data-torch='lit']")!.style.opacity)).toBeGreaterThan(0)
  })

  it("stands the cone in front of what is standing in the room", () => {
    const { container } = render(<SiteMapView grid={beamedRoom()} revealAllCells />)
    const depthOf = (el: Element) => Array.from(container.querySelectorAll("*")).indexOf(el)
    const standing = container.querySelector("[data-node-sprite]")!

    expect(depthOf(container.querySelector("[data-beam-shaft]")!)).toBeGreaterThan(depthOf(standing))
  })

  it("cuts the RAYS to the floor and their own way in, never across the rock beside it", () => {
    // The rays were cut to their own geometry only, so a beam leaning toward a wall laid a wedge of
    // light over the stone outside the room. A beam may fall on floor it can see, and on the band of
    // wall it comes through — nothing else.
    const { container } = render(<SiteMapView grid={beamedRoom()} revealAllCells />)
    const rays = [...container.querySelectorAll<HTMLElement>("[data-beam-shaft]")]
    expect(rays.length).toBeGreaterThan(0)
    // Every square a beam may touch: the floor of the room it falls in, and the band of wall directly
    // above that floor, which is the roof it comes through.
    const floor = allFloorRects(regionsOf(beamedRoom()))
    const allowed: Rect[] = floor.flatMap(([x, y, w, h]) => [[x, y, w, h] as Rect, [x, y - WALL_H, w, WALL_H] as Rect])
    for (const ray of rays) {
      // The element's box is the union of the pieces, so the pieces themselves are what to check, and
      // they are the clip path on the child the feather paints into.
      const cut = ray.querySelector<HTMLElement>("[style*='clip-path']") ?? ray
      const { x: ox, y: oy } = boxOf(ray)
      const pieces = [...cut.style.clipPath.matchAll(/M(-?[\d.]+) (-?[\d.]+)h(-?[\d.]+)v(-?[\d.]+)/g)].map(
        m => [ox + Number(m[1]), oy + Number(m[2]), Number(m[3]), Number(m[4])] as Rect
      )
      expect(pieces.length).toBeGreaterThan(0)
      for (const [px, py, pw, ph] of pieces) {
        const held = allowed.some(
          ([ax, ay, aw, ah]) =>
            px >= ax - 0.01 && py >= ay - 0.01 && px + pw <= ax + aw + 0.01 && py + ph <= ay + ah + 0.01
        )
        expect(held).toBe(true)
      }
    }
  })

  it("cuts the patch of sun to the floor, so no light falls on the rock outside", () => {
    // The lean picks a side with ground on it, but it looks ONE cell over and the pool reaches about one
    // and a half: a shaft a cell in from a chamber's edge threw its sun past the wall onto the rock, and
    // a hard bright ellipse out there has nothing in the picture to have cast it.
    const { container } = render(<SiteMapView grid={beamedRoom()} revealAllCells />)
    const pools = [...container.querySelectorAll<HTMLElement>("[data-beam-pool]")]
    expect(pools.length).toBeGreaterThan(0)
    for (const pool of pools) expect(pool.style.clipPath).toMatch(/^path\(/)
  })

  it("lands the rays in a patch of sun, under them rather than over them", () => {
    const { container } = render(<SiteMapView grid={beamedRoom()} revealAllCells />)
    const depthOf = (el: Element) => Array.from(container.querySelectorAll("*")).indexOf(el)

    expect(container.querySelectorAll("[data-beam-pool]")).toHaveLength(
      container.querySelectorAll("[data-beam-shaft]").length
    )
    expect(depthOf(container.querySelector("[data-beam-pool]")!)).toBeLessThan(
      depthOf(container.querySelector("[data-beam-shaft]")!)
    )
  })
})

describe("the explorer stands in the room", () => {
  const spriteIn = (container: HTMLElement) => container.querySelector<HTMLImageElement>("[data-explorer] img")

  it("stands taller than its cell, so its head is against the wall behind it", () => {
    // The question this answers: walking a corridor, is the character in FRONT of the wall at the far
    // side of it? The figure is bottom-anchored on the cell's floor line and taller than the cell, so its
    // head reaches into the band above — the face of that wall — and the explorer is drawn after the tile
    // layers, so it covers it. Standing in front of the back wall is what that overlap IS.
    const { container } = render(<SiteMapView grid={makeGrid([[corridor("completed", false)]])} explorerPos={[0, 0]} />)
    const sprite = spriteIn(container)!
    const height = Number(sprite.getAttribute("height"))
    expect(height).toBe(70)
    expect(height).toBeGreaterThan(CELL)
    // Bottom on the floor line, top inside the band above it.
    const { cy } = cellCenter(0, 0)
    const top = cy + CELL / 2 - height
    expect(top).toBeLessThan(cy - CELL / 2)
    expect(top).toBeGreaterThanOrEqual(cy - CELL / 2 - WALL_H)

    // Drawn after the walls: the stone is the map's first child, the explorer comes later.
    const map = container.querySelector("[data-map]")!
    const explorer = container.querySelector("[data-explorer]")!
    expect(map.firstElementChild!.compareDocumentPosition(explorer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("walks through the frames its facing has", () => {
    // One counter, taken modulo whatever the facing was drawn with — so this holds for the side view's
    // three frames and the front's four alike.
    const frames = new Set<string>()
    for (const step of [0, 1, 2, 3]) {
      const { container } = render(<ExplorerFigure facing="s" step={step} />)
      frames.add(container.querySelector("img")!.getAttribute("src")!)
    }
    expect(frames.size).toBeGreaterThan(1)
  })

  it("hands the walk cycle to CSS, so it keeps time without a render per frame", () => {
    // Every frame side by side inside a clip one frame wide, slid a whole frame at a time. If the span and
    // the step count ever disagree with how many frames were laid out, the legs land between two poses.
    const { container } = render(<ExplorerFigure facing="s" walking />)
    const strip = container.querySelector<HTMLElement>("[style*='steps']")!
    const laidOut = strip.querySelectorAll("img").length
    expect(laidOut).toBeGreaterThan(1)
    expect(strip.style.animationTimingFunction).toBe(`steps(${laidOut})`)
    expect(strip.style.getPropertyValue("--walk-span")).toBe(`${-laidOut * 40}px`)
  })

  it("casts a shadow at the floor line, which is the half of standing the light cannot do", () => {
    // Every other thing standing on this floor has one: a prop's art bakes it into its own bottom rows,
    // and an archway, whose shadow falls outside its slot, is given one by hand. The explorer's sprites
    // stop at the boots, so a lit figure with no shadow reads as pasted onto the room.
    const { container } = render(<SiteMapView grid={makeGrid([[corridor("completed", false)]])} explorerPos={[0, 0]} />)
    const shadow = container.querySelector<HTMLElement>("[data-foot-shadow]")!
    const sprite = spriteIn(container)!

    expect(shadow).toBeTruthy()
    // Under the boots, not trailing behind them: the ellipse straddles the sprite's own bottom edge.
    const feet = parseFloat(sprite.parentElement!.style.top) + Number(sprite.getAttribute("height"))
    const top = parseFloat(shadow.style.top)
    expect(top).toBeLessThan(feet)
    expect(top + parseFloat(shadow.style.height)).toBeGreaterThan(feet)
  })

  it("draws the shadow over the torch pool and under the figure", () => {
    // A shadow is not lit by the pool it lies in, and the person casting it stands in front of it.
    const { container } = render(<SiteMapView grid={makeGrid([[corridor("completed", false)]])} explorerPos={[0, 0]} />)
    const order = Array.from(container.querySelectorAll("[data-explorer] *"))
    const at = (selector: string) => order.findIndex(el => el.matches(selector))

    expect(at("[data-light-pool]")).toBeGreaterThanOrEqual(0)
    expect(at("[data-foot-shadow]")).toBeGreaterThan(at("[data-light-pool]"))
    expect(at("[data-foot-shadow]")).toBeLessThan(at("img"))
  })
})

describe("two chambers you can already walk between are one space", () => {
  // A footprint is several cells wide, and only the one cell-pair carrying the graph edge was open —
  // so the rest of the shared boundary stayed walled and a partition ran partway into a room the
  // player can walk straight across. Nothing about walkability or either footprint's shape changes;
  // the wall between them is the only thing that goes.
  const treasureRoom = (dirs: Direction[]): GridCell => ({
    type: "room",
    roomType: "encounter",
    family: "treasure-chest",
    tags: ["treasure"],
    dirs: new Set<Direction>(dirs),
    state: "completed",
  })

  /** Two claiming chambers with one corridor cell between them. Whether they are JOINED is whether
   * anything actually opens across that cell — the rooms' OWN dirs count, not just the corridor's, so
   * an "unlinked" pair has to face away from each other as well. */
  const twoChambers = (linked: boolean) =>
    makeGrid([
      [empty, empty, empty, empty, empty],
      [empty, treasureRoom([linked ? "e" : "n"]), corridorBetween(linked), treasureRoom([linked ? "w" : "n"]), empty],
      [empty, empty, empty, empty, empty],
    ])

  /** Is anything walled in the band between the two footprints — the side wall at column 3, a row
   * below the rooms' own cells so it is claim against claim rather than room against room? */
  const partitioned = (linked: boolean) => {
    const grid = twoChambers(linked)
    const claims = buildRoomClaims(grid)
    const regions = tileRegionsFor(grid, claims)
    const gap = [cellLeft(3) - SIDE_W, cellTop(2), SIDE_W, CELL]
    return [...regions.values()].some(groups =>
      ALL_STATES.some(state =>
        [...groups.wallMass[state], ...groups.wallFace[state]].some(rect => rect.every((n, i) => n === gap[i]))
      )
    )
  }

  it("drops the partition between them", () => {
    expect(buildRoomClaims(twoChambers(true)).joinedOwners.size).toBe(1)
    expect(partitioned(true)).toBe(false)
  })

  it("keeps it between two chambers that merely sit side by side", () => {
    expect(buildRoomClaims(twoChambers(false)).joinedOwners.size).toBe(0)
    expect(partitioned(false)).toBe(true)
  })
})

describe("a kind that lies on the floor still dresses a room", () => {
  // `mat` and `rubble` are named BOTH in the ranks' authored prop pools and in the scatter layer's own
  // kinds, and the two mean different objects: scatter lies on cells the player walks over, a room's
  // dressing stands on an empty claimed cell nobody walks. For a long while the prop layer simply
  // dropped these, so 77 authored dressing slots across the world drew nothing at all.
  const withDecoration = (decoration: DecorationKind) => {
    const room = chamber("completed")
    if (room.type !== "room") throw new Error("the chamber fixture stopped being a room")
    return makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, { ...room, decoration }, empty],
      [empty, empty, empty],
    ])
  }
  // The scatter layer is bottom-anchored in the same box a prop uses, so a box count alone cannot tell
  // the two apart. Counting a floor kind AGAINST a standing one can: the scatter is identical between
  // the two renders, so any difference is the prop.
  const propBoxes = (decoration: DecorationKind) =>
    spritesIn(render(<SiteMapView grid={withDecoration(decoration)} explorerPos={[0, 1]} revealAllCells />).container)
      .map(boxOf)
      .filter(box => box.h === CELL + WALL_H).length

  it("draws it standing, the same as any other prop", () => {
    expect(propBoxes("mat")).toBe(propBoxes("statue"))
    expect(propBoxes("rubblePile")).toBe(propBoxes("statue"))
  })
})

describe("what lies strewn on a room's floor", () => {
  it("draws every piece the scatter lays, on the room's claimed floor too", () => {
    const grid = (clutter: number): FloorGrid => ({
      ...makeGrid([
        [empty, corridor("completed", false), empty],
        [empty, chamber("completed"), empty],
        [empty, empty, empty],
      ]),
      clutter,
    })
    const sprites = (clutter: number) =>
      spritesIn(render(<SiteMapView grid={grid(clutter)} explorerPos={[0, 1]} revealAllCells />).container).length
    const full = grid(1)
    const laid = scatterFor(full, buildRoomClaims(full))
    expect(
      [...laid.keys()].some(key => cellAt(full, ...(key.split(",").map(Number) as [number, number])).type === "empty")
    ).toBe(true)
    expect(sprites(1) - sprites(0)).toBe(laid.size)
  })

  it("lays some pieces mirrored, so a full floor is not one picture repeated", () => {
    const long = makeGrid([
      ...Array.from({ length: 12 }, () => [empty, corridor("completed", false), empty]),
      [empty, chamber("completed"), empty],
    ])
    const full = { ...long, clutter: 1 }
    const flips = spritesIn(render(<SiteMapView grid={full} explorerPos={[0, 1]} revealAllCells />).container)
      .filter(el => /rubbleSpill|mat/.test(urlOf(el)))
      .map(el => el.style.transform.includes("scaleX(-1)"))
    expect(new Set(flips)).toEqual(new Set([true, false]))
  })
})

describe("a prop that carries a flame lights the floor", () => {
  // One pool belongs to the explorer's torch; a lit prop adds a second. Counting them is what separates
  // "the lamp glows" from "the explorer is standing next to it".
  const pools = (grid: FloorGrid) =>
    render(<SiteMapView grid={grid} explorerPos={[0, 1]} revealAllCells />).container.querySelectorAll(
      "[data-light-pool]"
    ).length

  const withProp = (decoration: DecorationKind) => {
    // Narrowed rather than cast: `chamber` is typed as the whole GridCell union, and spreading that
    // union offers `decoration` to EmptyCell as well.
    const room = chamber("completed")
    if (room.type !== "room") throw new Error("the chamber fixture stopped being a room")
    return makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, { ...room, decoration }, empty],
      [empty, empty, empty],
    ])
  }

  it("draws a pool under a lamp and none under a prop with no flame", () => {
    expect(pools(withProp("lamp"))).toBe(pools(withProp("shelf")) + 1)
  })

  it("fills every pool from the same gradient, however many are drawn", () => {
    // One description of the light, shared: a lamp in every third chamber must not each bring their own.
    // In CSS that is a constant rather than an id in a <defs>, so what this can still hold is that every
    // pool on the map is filled the same way.
    const { container } = render(<SiteMapView grid={withProp("lamp")} explorerPos={[0, 1]} revealAllCells />)
    const fills = new Set(
      Array.from(container.querySelectorAll<HTMLElement>("[data-light-pool]")).map(el => el.style.background)
    )
    expect(fills.size).toBe(1)
    expect([...fills][0]).toContain("radial-gradient")
  })
})

describe("the air on a floor", () => {
  const litGrid = () => makeGrid([[corridor("completed", false)], [chamber("completed")]])

  it("carries the rank's own air, and the hour it authors", () => {
    const { container } = render(<SiteMapView grid={litGrid()} />)
    expect(container.querySelectorAll(".map-mote").length).toBeGreaterThan(0)
    // Starter is the rank with vermin in it.
    expect(container.querySelectorAll(".map-scarab").length).toBeGreaterThan(0)

    const night = render(<SiteMapView grid={{ ...litGrid(), theme: "night" }} />)
    const washOf = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-map-tint]")?.style.background
    expect(washOf(night.container)).not.toBe(washOf(container))
  })

  it("keeps a scarab where it was as more of the floor is explored", () => {
    // The bug this is here for: a scarab picked its cell by index into the LIT cells, so every reveal
    // lengthened that list and every scarab landed somewhere else — they teleported across the map each
    // time the player opened up another corridor. The beetle was always there; the player had not seen
    // that corner yet.
    const halfLit = makeGrid([
      [corridor("completed", false), corridor("fogged", false)],
      [corridor("completed", false), corridor("fogged", false)],
      [chamber("completed"), corridor("fogged", false)],
    ])
    const fullyLit = makeGrid([
      [corridor("completed", false), corridor("completed", false)],
      [corridor("completed", false), corridor("completed", false)],
      [chamber("completed"), corridor("completed", false)],
    ])
    const spots = (grid: FloorGrid) =>
      Array.from(render(<SiteMapView grid={grid} />).container.querySelectorAll(".map-scarab")).map(
        el => `${el.getAttribute("x")},${el.getAttribute("y")}`
      )

    const before = spots(halfLit)
    const after = spots(fullyLit)
    // Exploring can only ever REVEAL one: every scarab visible before is in the same place after.
    expect(before.length).toBeGreaterThan(0)
    expect(after).toEqual(expect.arrayContaining(before))
  })

  it("puts nothing living where there is no lit floor", () => {
    // Fog is not a place a beetle can be: it is what the player has not seen.
    const dark = makeGrid([[corridor("fogged", false)], [chamber("fogged")]])
    expect(render(<SiteMapView grid={dark} />).container.querySelectorAll(".map-scarab")).toHaveLength(0)
  })
})

describe("a treasure room stands its own chest beside the marker", () => {
  // The node marker is centred on the cell and so is the explorer, so a chest drawn square on the cell
  // is a chest the player is standing inside. The art says what the room holds; the marker still says
  // whether it can be reached.
  const chestsIn = (container: HTMLElement) => spriteMatching(container, "chestProp")

  const gridWith = (cell: GridCell) =>
    makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, cell, empty],
    ])

  it("draws the chest in MAP space, and in a box no bigger than its own room", () => {
    // TWO BUGS, ONE LINE OF DEFENCE. A clip resolves in the element's OWN space: art nested inside a
    // node's translated box was clipped by rectangles offset by that cell's position, and every chest in
    // the game was cut away while jsdom, which never rasterises, reported them present. The first fix
    // made every clipped sprite a full-MAP layer — correct, and it has to be rasterised at the map's
    // size, which killed the renderer on a phone (v0.43.1, crashing on entry to any floor).
    //
    // So the sprite is laid out over its CLIP's box: small, and still in map coordinates.
    const { container } = render(<SiteMapView grid={gridWith(chamber("reachable"))} revealAllCells />)
    const chest = chestsIn(container)[0]
    expect(chest.style.clipPath).toContain("path(")
    // Its own room's worth of layer, not the map's: a chamber and its claims, plus a prop's headroom.
    expect(parseFloat(chest.style.width)).toBeLessThanOrEqual(CELL * 4)
    expect(parseFloat(chest.style.height)).toBeLessThanOrEqual((CELL + WALL_H) * 4)
    // In map space a sprite sits at its own cell, so its x is a map coordinate rather than a small
    // offset from the cell's centre.
    expect(boxOf(chest).x).toBeGreaterThan(CELL)
  })

  it("draws the chest out of the doorway, in the prop's own box", () => {
    // The fixture's only way out is north, so the chest stands at the SOUTH end of the cell — the far
    // end from where the player walks in.
    const { container } = render(<SiteMapView grid={gridWith(chamber("reachable"))} revealAllCells />)
    const chests = chestsIn(container)
    expect(chests).toHaveLength(1)
    expect(boxOf(chests[0]).y).toBeGreaterThan(CELL / 2 - (CELL + WALL_H))
    expect(boxOf(chests[0]).h).toBe(CELL + WALL_H)
  })

  it("draws none for a shop, whose goods are a stall rather than a sealed chest", () => {
    // Narrowed rather than cast: spreading the whole GridCell union offers `tags` to EmptyCell too.
    const room = chamber("reachable")
    if (room.type !== "room") throw new Error("the chamber fixture stopped being a room")
    const shop: GridCell = { ...room, tags: ["shop"] }
    expect(chestsIn(render(<SiteMapView grid={gridWith(shop)} revealAllCells />).container)).toHaveLength(0)
  })

  it("eases the marker back where the chest is under it, and leaves every other node alone", () => {
    const opacityOf = (cell: GridCell) => {
      const { container } = render(<SiteMapView grid={gridWith(cell)} revealAllCells />)
      const marker = container.querySelector<SVGGElement>("g[opacity]")
      return marker?.getAttribute("opacity")
    }
    expect(opacityOf(chamber("reachable"))).toBe(String(NODE_OVER_ART_OPACITY))
    expect(opacityOf(room("reachable"))).toBe("1")
  })
})

describe("a node's furniture is cut by the walls around it", () => {
  // The sprite is a cell wide and stands off-centre, so without a clip it spills into the stone beside
  // its room — which is what made a merchant's chest lie half inside a wall.
  const chestIn = (container: HTMLElement) => spriteMatching(container, "chestProp")[0]

  const grid = makeGrid([
    [empty, corridor("completed", false), empty],
    [empty, chamber("reachable"), empty],
  ])

  it("clips it to its OWN room, not to every floor cell on the map", () => {
    // A clip of all the floor there is let furniture offset toward a wall pass through it and appear in
    // the corridor on the other side. A room's own footprint is the shape that stops it, so the chest
    // carries that path and nothing wider.
    const { container } = render(<SiteMapView grid={grid} revealAllCells />)
    const clip = clipOf(chestIn(container))
    expect(clip).not.toBe("")
    // The room is at (1,1): the clip grows one step into real ground, and no further — the column
    // beyond that is stone, and a chest may not be drawn over it.
    const lefts = [...clip.matchAll(/M(-?[\d.]+) /g)].map(m => Number(m[1]))
    expect(Math.max(...lefts)).toBeLessThan(cellLeft(3))
  })

  it("leaves the headroom above the floor open, so a tall thing still crosses the wall band", () => {
    const { container } = render(<SiteMapView grid={grid} revealAllCells />)
    const clip = clipOf(chestIn(container))
    // Every rectangle in the clip starts a prop's headroom above the floor cell it belongs to, so the
    // topmost edge of the clip is higher than the topmost floor line.
    const tops = [...clip.matchAll(/M-?[\d.]+ (-?[\d.]+)h/g)].map(m => Number(m[1]))
    expect(Math.min(...tops)).toBe(cellTop(0) - (CELL + WALL_H))
  })
})

describe("a staircase is drawn as the flight it is", () => {
  const stairGrid = (stairAt: "entrance" | "exit") => {
    const grid = makeGrid([
      [empty, portal("reachable", "s1"), empty],
      [empty, corridor("completed", false), empty],
    ])
    // The floor's entrance decides direction: a stairhead standing on it is the way back up.
    return { ...grid, entrancePos: stairAt === "entrance" ? ([0, 1] as const) : ([1, 1] as const) }
  }

  const stairsIn = (container: HTMLElement) => spriteMatching(container, "stair-")

  it("draws the flight where the rank has one, and puts the marker away under it", () => {
    const { container } = render(<SiteMapView grid={stairGrid("exit")} revealAllCells />)
    expect(stairsIn(container)).toHaveLength(1)
    const marker = container.querySelector<SVGGElement>("g[opacity]")
    expect(marker?.getAttribute("opacity")).toBe("0")
  })

  // Invisible, not absent: the shape is what gives the node its clickable area, so a stairhead that
  // stopped rendering one would be a room the player could see and not walk to.
  it("is still clickable with its marker invisible", () => {
    const onClick = vi.fn()
    const { container } = render(<SiteMapView grid={stairGrid("exit")} revealAllCells onCellClick={onClick} />)
    // The stairhead is at 0,1 — asking for THAT cell is what makes this more than a corridor click.
    const targets = clickableIn(container)
    for (const el of targets) fireEvent.click(el)
    expect(onClick).toHaveBeenCalledWith(0, 1)
  })

  it("a stair marked up at a floor's main end draws the climbing flight and no cresset", () => {
    const marked = (stairGoes?: "up" | "down") => {
      const grid = makeGrid([
        [empty, { ...portal("reachable", "s1"), ...(stairGoes ? { stairGoes } : {}) } as GridCell, empty],
        [empty, corridor("completed", false), empty],
      ])
      return { ...grid, entrancePos: [1, 1] as const }
    }
    const pools = (container: HTMLElement) => container.querySelectorAll("[data-light-pool]").length

    const down = render(<SiteMapView grid={marked()} revealAllCells />).container
    expect(urlOf(stairsIn(down)[0])).toContain("stair-down")
    expect(pools(down)).toBeGreaterThan(0)

    const up = render(<SiteMapView grid={marked("up")} revealAllCells />).container
    expect(urlOf(stairsIn(up)[0])).toContain("stair-up")
    expect(pools(up)).toBe(0)
  })

  it("draws the same flight at a rank with no stair art of its own", () => {
    // The flights live in `tiles/default/`, the way the explorer and the sand do, so a rank that has
    // painted none of its own still shows one: `tileUrl` falls back <tier>/<name> to default/<name>.
    const grid = { ...stairGrid("exit"), difficulty: "wizard" as const }
    const { container } = render(<SiteMapView grid={grid} revealAllCells />)
    const drawn = stairsIn(container)
    expect(drawn).toHaveLength(1)
    expect(urlOf(drawn[0])).toContain("default/")
  })

  // The two side flights are painted from where the player stands, and that puts them on OPPOSITE
  // hands: you meet the descending one at its top tread and the climbing one at its bottom tread. One
  // mirror rule for both had every east-approached climb running backwards, up into the wall the
  // player had just come through (starter_1's second floor, the starter tomb's).
  it("turns the climbing flight the other way from the descending one on the same approach", () => {
    const sideStairGrid = (stairAt: "entrance" | "exit") => {
      const grid = makeGrid([[portalEast("reachable", "s1"), straightCorridor("completed", ["w"])]])
      return { ...grid, entrancePos: stairAt === "entrance" ? ([0, 0] as const) : ([0, 1] as const) }
    }
    const facing = (stairAt: "entrance" | "exit") => {
      const { container } = render(<SiteMapView grid={sideStairGrid(stairAt)} revealAllCells />)
      const [flight] = stairsIn(container)
      expect(urlOf(flight)).toContain("-side")
      return flight.style.transform
    }
    expect(facing("entrance")).not.toBe(facing("exit"))
  })
})

describe("the player is drawn among the furniture, not always over it", () => {
  // Two things stand on a map: the explorer and what a room holds. Which occludes which is the FLOOR
  // LINE — a chest at the front of a chamber is nearer the viewer than a player at its back, and the
  // player should pass behind it. Sorting by the sprite's top instead would put a tall statue at the
  // back in front of a low chest at the front.
  const chamberAt = (row: number) => {
    const cells: GridCell[][] = [
      [empty, corridor("completed", false), empty],
      [empty, empty, empty],
      [empty, empty, empty],
    ]
    cells[row][1] = chamber("reachable")
    return makeGrid(cells)
  }

  const orderOf = (container: HTMLElement) => {
    // Depth is DOM order in the standing layer, so this is the whole of the question.
    const all = Array.from(container.querySelectorAll<HTMLElement>("[style*='background-image'], [data-explorer]"))
    const chest = all.findIndex(el => urlOf(el).includes("chestProp"))
    const explorer = all.findIndex(el => el.hasAttribute("data-explorer"))
    return { chest, explorer }
  }

  it("draws the player in front of a chest standing further back", () => {
    // Chest in the top row, player below it: the chest's floor line is higher up the page.
    const { container } = render(<SiteMapView grid={chamberAt(0)} explorerPos={[2, 1]} revealAllCells />)
    const { chest, explorer } = orderOf(container)
    expect(chest).toBeGreaterThanOrEqual(0)
    expect(explorer).toBeGreaterThan(chest)
  })

  it("draws the player behind a chest standing nearer the viewer", () => {
    const { container } = render(<SiteMapView grid={chamberAt(2)} explorerPos={[0, 1]} revealAllCells />)
    const { chest, explorer } = orderOf(container)
    expect(chest).toBeGreaterThanOrEqual(0)
    expect(chest).toBeGreaterThan(explorer)
  })
})

// The way OUT is a MARKER rather than architecture: a shaft of light standing free on the floor, which
// is the same picture from every approach and so needs no facing at all. It loses its own marker for the
// stairhead's reason — the art IS the node, and unlike a gate it carries no key colour and no state.
describe("the way out is drawn as a shaft of light", () => {
  const exitGrid = () => {
    const grid = makeGrid([
      [
        straightCorridor("completed", ["e"]),
        { type: "room", roomType: "portal", dirs: new Set<Direction>(["w"]), state: "reachable" },
      ],
    ])
    return { ...grid, entrancePos: [0, 0] as const, exitPos: [0, 1] as const }
  }

  it("stands the shaft on the exit's own cell, whichever way it is approached", () => {
    const { container } = render(<SiteMapView grid={exitGrid()} revealAllCells />)
    const img = spriteMatching(container, "/exit")[0]
    expect(img, "the exit drew no art at all").toBeDefined()
    // On the cell, not in a wall: a beam has no facing, so there is no seam for it to stand in.
    expect(boxOf(img).x).toBe(cellCenter(0, 1).cx - CELL / 2)
  })

  it("lays a pool of light at its foot", () => {
    const { container } = render(<SiteMapView grid={exitGrid()} revealAllCells />)
    expect(container.querySelectorAll("[data-light-pool]").length).toBeGreaterThan(0)
  })

  it("puts the marker away under it", () => {
    const { container } = render(<SiteMapView grid={exitGrid()} revealAllCells />)
    const marker = container.querySelector<SVGGElement>("g[opacity]")
    expect(marker?.getAttribute("opacity")).toBe("0")
  })
})

// TWO THIRDS OF THE GATES IN THE WORLD STAND ON A CORNER — only `ns` and `ew` run straight through —
// and on a corner the way you came in and the way that is sealed are at right angles. Aiming the bars
// "opposite the approach" therefore hung 331 of the 489 on a wall the pocket was not behind.
describe("a gate's bars face the pocket it shuts", () => {
  // entrance corridor, then a corner gate whose only other way out runs NORTH into a sealed pocket.
  const cornerGateGrid = () => {
    const grid = makeGrid([
      [empty, straightCorridor("reachable", ["s"])],
      [straightCorridor("completed", ["e"]), gateRoom(["w", "n"])],
    ])
    return { ...grid, entrancePos: [1, 0] as const }
  }

  const gateImage = (container: HTMLElement) => spriteMatching(container, "/gate")[0]

  it("puts them on the sealed side, not on the side away from the player", () => {
    const { container } = render(<SiteMapView grid={cornerGateGrid()} revealAllCells />)
    const img = gateImage(container)
    expect(img, "the gate drew no art at all").toBeDefined()
    // North of its own cell: x on the cell's own column, and hung in the MIDDLE of the band above it —
    // its lower edge would put the grille below the opening, in the room rather than the doorway, and
    // its upper edge would lift it clear of the floor it is barring.
    expect(boxOf(img!).x).toBe(cellLeft(1))
    expect(boxOf(img!).y).toBe(cellTop(1) - WALL_H / 2 - (CELL + WALL_H))
  })

  // Sealed EAST: entrance corridor, the gate, then the pocket beyond it to the right.
  it("puts them on the east seam when the pocket is east", () => {
    const grid = {
      ...makeGrid([[straightCorridor("completed", ["e"]), gateRoom(["w", "e"]), straightCorridor("reachable", ["w"])]]),
      entrancePos: [0, 0] as const,
    }
    const { container } = render(<SiteMapView grid={grid} revealAllCells />)
    const img = spriteMatching(container, "/gate")[0]
    expect(img, "the gate drew no art at all").toBeDefined()
    // The seam AFTER the gate's cell: it starts at cellLeft(c) + CELL and is SIDE_W wide, so the
    // sprite's centre is half a seam past the cell's right edge — to the RIGHT of its own marker.
    expect(boxOf(img).x).toBe(cellLeft(1) + CELL + SIDE_W / 2 - CELL / 2)
    expect(urlOf(img)).toContain("-side")
  })

  it("draws the face-on tile for a pocket sealed to the north, not the side one", () => {
    const { container } = render(<SiteMapView grid={cornerGateGrid()} revealAllCells />)
    expect(urlOf(gateImage(container)!)).not.toContain("-side")
  })

  // A gate is hung IN a doorway, so it is the nearer of the two: the arch is the masonry of the opening
  // and the gate is what has been fitted into it. Sorted by floor line among the furniture, the gate's
  // own head came out behind the beam of the arch it stands in.
  it("draws in front of the archway it is fitted into", () => {
    const grid = cornerGateGrid()
    const { container } = render(<SiteMapView grid={grid} revealAllCells />)
    const hrefs = spritesIn(container).map(urlOf)
    const gate = hrefs.findIndex(h => h.includes("/gate"))
    const arches = hrefs.map((h, i) => (h.includes("/arch") ? i : -1)).filter(i => i >= 0)
    expect(gate).toBeGreaterThanOrEqual(0)
    for (const arch of arches) expect(gate).toBeGreaterThan(arch)
  })

  // A gate is drawn across the mouth of a way through, so the player passes BEHIND it — and a barrier
  // that hid him would be a wall. The archway already does this for the two cells it spans.
  it("goes see-through while the player is standing in it", () => {
    const grid = cornerGateGrid()
    const clear = render(<SiteMapView grid={grid} revealAllCells explorerPos={[1, 0]} />)
    expect(gateImage(clear.container)!.style.opacity).toBe("")

    const under = render(<SiteMapView grid={grid} revealAllCells explorerPos={[1, 1]} />)
    expect(Number(gateImage(under.container)!.style.opacity)).toBeLessThan(1)
  })
})

// Cells do not touch: the map leaves SIDE_W between columns and WALL_H between rows for the walls seen
// edge-on. A clip built from cell rects alone therefore has a hairline of nothing down every join, and
// the ward gate straddles a join on purpose — it stands on the sill laid there — so the strip holding
// its bars was cut away and its two jambs drew as separate posts.
describe("a footprint clip bridges the seams between its own cells", () => {
  const subpaths = (d: string) => d.split("M").length - 1

  it("adds a rect for the gap between two cells side by side", () => {
    expect(subpaths(footprintPath(["0,0", "0,1"]))).toBe(3)
    expect(subpaths(footprintPath(["0,0", "1,0"]))).toBe(3)
  })

  it("adds nothing between cells that do not touch", () => {
    expect(subpaths(footprintPath(["0,0", "0,2"]))).toBe(2)
  })

  it("counts each seam once, however the cells are ordered", () => {
    expect(subpaths(footprintPath(["0,1", "0,0"]))).toBe(3)
  })
})

// A gate's bars are drawn on the FAR side of its own square, so the map has to know which of a cell's
// neighbours you arrive from. Everything else on the map is drawn on its own square.
describe("the cell you approach a node from", () => {
  it("is the neighbour toward the entrance, not the one beyond", () => {
    // entrance ─ corridor ─ gate ─ corridor: the gate is entered from the WEST, and the corridor
    // BEYOND it must not be mistaken for the way you came.
    const grid = makeGrid([
      [
        straightCorridor("completed", ["e"]),
        straightCorridor("completed", ["w", "e"]),
        gateRoom(["w", "e"]),
        straightCorridor("fogged", ["w"]),
      ],
    ])
    const approach = approachCells(grid)
    expect(approach.get("0,2")).toEqual([0, 1])
    // and the cell beyond is approached THROUGH the gate, which is what makes it sealed.
    expect(approach.get("0,3")).toEqual([0, 2])
  })

  it("leaves the entrance itself with nothing in front of it", () => {
    const grid = makeGrid([[straightCorridor("completed", ["e"]), straightCorridor("completed", ["w"])]])
    expect(approachCells(grid).get("0,0")).toBeUndefined()
  })
})

describe("a stair's torch lights the floor beside it", () => {
  it("lays the pool at the flame, not at the middle of the cell", () => {
    // The cresset stands at the edge of the mouth. A pool at the cell's centre fell under the shaft —
    // the one part of the tile drawn near-black over it — so the torch lit nothing anyone could see.
    const grid = makeGrid([
      [empty, portal("reachable", "s1"), empty],
      [empty, corridor("completed", false), empty],
    ])
    const { container } = render(<SiteMapView grid={{ ...grid, entrancePos: [1, 1] }} revealAllCells />)
    const pools = Array.from(container.querySelectorAll<HTMLElement>("[data-light-pool]"))
    expect(pools.length).toBeGreaterThan(0)
    const moved = pools.some(pool => {
      // A pool is placed by its centre, so its box's middle is where the flame is.
      const box = boxOf(pool)
      const { cx } = cellCenter(0, 1)
      return Math.abs(box.x + box.w / 2 - cx) > CELL / 4
    })
    expect(moved).toBe(true)
  })

  // Only the two DESCENDING tiles have a cresset painted on them. The climbing flights were lit the
  // same way regardless, so a pool of torchlight lay on the floor beside a stair with nothing burning.
  it("lights no flight that has no flame painted on it", () => {
    const grid = makeGrid([
      [empty, portal("reachable", "s1"), empty],
      [empty, corridor("completed", false), empty],
    ])
    const { container } = render(<SiteMapView grid={{ ...grid, entrancePos: [0, 1] }} revealAllCells />)
    expect(container.querySelectorAll("[data-light-pool]")).toHaveLength(0)
  })
})

describe("furniture stops at the wall of its own room", () => {
  // Reported from starter_4: a chest offset toward the wall was visible on the far side of it, standing
  // in the corridor beyond. The clip was every floor cell on the map, so there was nothing to stop it.
  it("clips to the room's own cells and no others", () => {
    const room = chamber("reachable")
    if (room.type !== "room") throw new Error("the chamber fixture stopped being a room")
    // A chamber, a wall's width of stone, and a separate corridor beyond it.
    const grid = makeGrid([
      [empty, corridor("completed", false), empty, empty, straightCorridor("completed", ["n", "s"])],
      [empty, room, empty, empty, straightCorridor("completed", ["n", "s"])],
    ])
    const { container } = render(<SiteMapView grid={grid} revealAllCells />)
    const path = clipOf(spriteMatching(container, "chestProp")[0])
    // The far corridor's own column must not appear in this room's clip.
    const farLeft = cellLeft(4)
    expect(path).not.toContain(`M${farLeft} `)
  })
})

describe("an emptied chest says so", () => {
  // The chest art is the same picture full or empty, and it stands over the room's marker — so without
  // this the map gave a player no way to tell a room he had already cleared from one still worth the walk.
  const chestIn = (container: HTMLElement) => spriteMatching(container, "chestProp")[0]
  const ticks = (container: HTMLElement) =>
    Array.from(container.querySelectorAll("text")).filter(el => el.textContent === "✓")
  const gridWith = (state: CellState) =>
    makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, chamber(state), empty],
    ])

  it("dims the chest and puts a single ✓ on it once the room is done", () => {
    const { container } = render(<SiteMapView grid={gridWith("completed")} />)
    expect(chestIn(container)?.style.opacity).toBe(String(LOOTED_OPACITY))
    // ONE tick: the marker under the chest drops its own, or the room reads as checked twice.
    expect(ticks(container)).toHaveLength(1)
  })

  it("leaves a chest the player has not opened alone", () => {
    const { container } = render(<SiteMapView grid={gridWith("reachable")} />)
    expect(chestIn(container)?.style.opacity).toBe("")
    expect(ticks(container)).toHaveLength(0)
  })
})

describe("a stair's pool of light lands on the side the flame is painted", () => {
  // Reported from play: a stairway down entered from the EAST drew its torch on the right of the cell
  // and its pool of light on the left. The mirror flag alone cannot say where the flame is — the
  // toward-viewer flights carry it on the left of the cell, the side flight carries it on the right, so
  // reading the flag and nothing else puts every side flight's light on the wrong hand.
  const sideStair = (from: "e" | "w") => {
    const grid = makeGrid([
      from === "e"
        ? [empty, portalEast("reachable", "s1"), straightCorridor("completed", ["w"])]
        : [straightCorridor("completed", ["e"]), portalWest("reachable", "s1"), empty],
    ])
    // The floor's entrance is the corridor, so the stairhead is a way DOWN — the flight with a cresset.
    return { ...grid, entrancePos: (from === "e" ? [0, 2] : [0, 0]) as readonly [number, number] }
  }

  const poolSideOf = (from: "e" | "w") => {
    const { container } = render(<SiteMapView grid={sideStair(from)} revealAllCells />)
    const pool = container.querySelector<HTMLElement>("[data-light-pool]")
    expect(pool, "a descending flight carries a cresset").toBeTruthy()
    const box = boxOf(pool!)
    return box.x + box.w / 2 - cellCenter(0, 1).cx > 0 ? "right" : "left"
  }

  it("puts it on the right of the cell for a flight entered from the east", () => {
    expect(poolSideOf("e")).toBe("right")
  })

  it("swaps it with the flight when that is mirrored", () => {
    expect(poolSideOf("w")).toBe("left")
  })
})

describe("nothing on the map is rasterised at the size of the map", () => {
  // THE BUG THIS EXISTS FOR, and it shipped: a `clip-path` resolves in the element's own box, so an
  // element that spans the floor has to be rasterised at the floor's size. v0.43.1 drew the stone as 22
  // such layers and cut every sprite to the map as well — on an expert floor that is 10 Mpx per layer,
  // ~350 MB each at a phone's three device pixels to the unit, and iOS Safari killed the tab on entry to
  // any floor. The stone went back to one `<svg>` (one surface the compositor tiles) and every clipped
  // element is now the size of its OWN shape.
  // An expert-sized floor: a long main path, furnished side branches, a chest at every end.
  const furnished = {
    decorations: ["shelf", "jarRack", "offeringTable", "statue", "lamp", "shrine", "pillar", "brazier"],
    wallDecorations: ["veil", "wallShrine", "sconce"],
  } satisfies Pick<FloorConfig, "decorations" | "wallDecorations">
  const branch = { pathPuzzles: 3, difficulty: "expert", end: "treasure", ...furnished } as const
  const bigFloorConfig: FloorConfig = {
    pathPuzzles: 6,
    difficulty: "expert",
    end: "treasure",
    exitOrStaircase: "exit",
    ...furnished,
    sideSections: [branch, branch, branch],
  }
  const bigFloor = () => {
    const result = assembleFloor("big-floor", bigFloorConfig, 0)
    if (!result.success) throw new Error("the big floor did not assemble")
    return result.grid
  }

  it("keeps every clipped layer to a room's worth of pixels, not a floor's", () => {
    const grid = bigFloor()
    const { container } = render(<SiteMapView grid={grid} revealAllCells explorerPos={[1, 1]} />)
    const map = container.querySelector<HTMLElement>("[data-map]")!
    const mapPx = parseFloat(map.style.width) * parseFloat(map.style.height)
    const areas = Array.from(container.querySelectorAll<HTMLElement>("[style*='clip-path']")).map(
      el => (parseFloat(el.style.width) || 0) * (parseFloat(el.style.height) || 0)
    )
    // A room and its headroom stays within 42 cells (a tenth of the 13×13 floor this was first measured on), whatever
    // the floor's size; the map itself is the thing to stay away from.
    expect(Math.max(...areas)).toBeLessThan(42 * CELL * CELL)
    // And all of them together stay under the map, so no floor can be paid for many times over.
    expect(areas.reduce((a, b) => a + b, 0) / mapPx).toBeLessThan(1)
  })
})

// ── What the map may call finished, and what it may not ───────────────────────

// Which families keep their rooms open is theirs to say and the map's only to read, so both sides of
// the question are stubbed here rather than borrowed from a mod.
const STAYS_OPEN_FAMILY = "map-stays-open"
const CLOSES_FAMILY = "map-closes"
const stubFamily = (id: string, reEnterable?: true) =>
  registerFamily({
    meta: {
      id,
      ownerMod: "test",
      tags: ["puzzle"],
      icon: "",
      color: "",
      rewardPriority: 0,
      ...(reEnterable ? { reEnterable } : {}),
    },
    generate: () => null,
    Component: () => null,
  })
stubFamily(STAYS_OPEN_FAMILY, true)
stubFamily(CLOSES_FAMILY)

/** The node marker drawn on one cell — the `<g>` whose opacity is how far back it has been eased. */
const markerAt = (container: HTMLElement, r: number, c: number) => {
  const { cx, cy } = cellCenter(r, c)
  const box = Array.from(container.querySelectorAll<HTMLElement>("[data-marker-cell]")).find(
    el => parseFloat(el.style.left) === cx - CELL / 2 && parseFloat(el.style.top) === cy - CELL / 2
  )
  return box?.querySelector<SVGGElement>("g[opacity]")?.getAttribute("opacity")
}

/** The shapes one cell's node marker is drawn out of, in order — a puzzle room has a body to put an
 * icon inside, a junction is a small diamond, and a junction that divides is its arms on a puzzle's tile. */
const markerShapesAt = (container: HTMLElement, r: number, c: number) => {
  const { cx, cy } = cellCenter(r, c)
  const box = Array.from(container.querySelectorAll<HTMLElement>("[data-marker-cell]")).find(
    el => parseFloat(el.style.left) === cx - CELL / 2 && parseFloat(el.style.top) === cy - CELL / 2
  )
  return Array.from(box?.querySelectorAll("g[opacity] > *") ?? []).map(el => el.tagName)
}

describe("a room the player can walk back into never says it is finished", () => {
  const solvedRoom = (family: string): GridCell => ({
    type: "room",
    roomType: "encounter",
    family,
    dirs: new Set<Direction>(["s"]),
    state: "completed",
  })
  const drawn = (family: string) => {
    const { container } = render(<SiteMapView grid={makeGrid([[solvedRoom(family), empty]])} />)
    return { opacity: markerAt(container, 0, 0), tick: container.textContent?.includes("✓") }
  }

  it("wears no ✓ and takes no dim, however long ago the player first walked in", () => {
    expect(drawn(STAYS_OPEN_FAMILY)).toEqual({ opacity: "1", tick: false })
  })

  it("still dims and badges a solved room of a family that closes behind the player", () => {
    expect(drawn(CLOSES_FAMILY)).toEqual({ opacity: "0.45", tick: true })
  })

  it("reads a room whose mod is switched off exactly as it always did", () => {
    // Nothing answers for an unregistered family, and a leftover room is finished with: there is
    // nothing left in it to come back for.
    expect(drawn("no-mod-registers-this")).toEqual({ opacity: "0.45", tick: true })
  })

  it("leaves the chest in such a room full and unticked", () => {
    const openChamber: GridCell = {
      type: "room",
      roomType: "encounter",
      family: STAYS_OPEN_FAMILY,
      tags: ["treasure"],
      dirs: new Set<Direction>(["n"]),
      state: "completed",
    }
    const grid = makeGrid([
      [empty, corridor("completed", false), empty],
      [empty, openChamber, empty],
    ])
    const { container } = render(<SiteMapView grid={grid} />)
    expect(spriteMatching(container, "chestProp")[0]?.style.opacity).toBe("")
    expect(Array.from(container.querySelectorAll("text")).filter(el => el.textContent === "✓")).toHaveLength(0)
  })
})

describe("a junction that carries a board is drawn as one", () => {
  const carrying = (family?: string) => (family ? { family, tags: ["puzzle"] } : {})
  const junction = (family?: string): GridCell => ({
    type: "room",
    roomType: "fork",
    ...carrying(family),
    dirs: new Set<Direction>(["s"]),
    state: "reachable",
  })
  const plainRoom = (family: string): GridCell => ({
    type: "room",
    roomType: "encounter",
    ...carrying(family),
    dirs: new Set<Direction>(["s"]),
    state: "reachable",
  })
  const shapesOf = (cell: GridCell) => {
    const { container } = render(<SiteMapView grid={makeGrid([[cell, empty]])} />)
    return markerShapesAt(container, 0, 0)
  }

  it("draws its dividing arms on a puzzle's tile, so they read against the floor", () => {
    expect(shapesOf(junction(CLOSES_FAMILY))).toEqual(["rect", "path"])
  })

  it("leaves a bare junction its own small diamond", () => {
    expect(shapesOf(junction())).toEqual(["polygon"])
  })

  it("leaves an ordinary room carrying a board its puzzle body", () => {
    expect(shapesOf(plainRoom(CLOSES_FAMILY))[0]).toBe("rect")
  })

  it("draws a junction whose mod is switched off as a bare junction", () => {
    expect(shapesOf(junction("no-mod-registers-this"))).toEqual(["polygon"])
  })
})

// A junction carrying a board is a room with something to do in it, so the map says finished about it
// on exactly the terms it says finished about any other: its family's, and never the bare junction's
// blanket exemption.
describe("what the map may say about a finished junction", () => {
  const solvedJunction = (family: string): GridCell => ({
    type: "room",
    roomType: "fork",
    family,
    tags: ["puzzle"],
    dirs: new Set<Direction>(["s"]),
    state: "completed",
  })
  const drawn = (family: string) => {
    const { container } = render(<SiteMapView grid={makeGrid([[solvedJunction(family), empty]])} />)
    return { opacity: markerAt(container, 0, 0), tick: container.textContent?.includes("✓") }
  }

  it("dims and badges one whose family closes behind the player", () => {
    expect(drawn(CLOSES_FAMILY)).toEqual({ opacity: "0.45", tick: true })
  })

  it("says nothing of the sort about one the player can walk back into", () => {
    expect(drawn(STAYS_OPEN_FAMILY)).toEqual({ opacity: "1", tick: false })
  })
})

// A way a switch shut holds nothing to enter and nothing ever opens it from outside (`isSealedWayOut`):
// it is a wall the player can see. The bars in its doorway say that; a gate marker on top of them offers
// a door to walk up to and be told what it wants, which is the one thing this cell is not.
describe("a way a switch shut wears no node marker", () => {
  const shutWay = (dirs: Direction[]): GridCell => ({
    type: "room",
    roomType: "encounter",
    tags: ["gate"],
    requiredKeyId: "switch:test#0#0#0:main",
    dirs: new Set(dirs),
    state: "reachable",
  })
  const wardGate = (dirs: Direction[]): GridCell => ({
    type: "room",
    roomType: "encounter",
    family: "key-gate",
    tags: ["gate"],
    requiredKeyId: "ward:pin",
    dirs: new Set(dirs),
    state: "reachable",
  })
  const floorKeyDoor = (dirs: Direction[]): GridCell => ({
    type: "room",
    roomType: "encounter",
    family: "key-gate",
    tags: ["gate"],
    requiredKeyId: "floor:red",
    gateVariant: "floor-key",
    keyColor: "red",
    keyIsAuthored: true,
    dirs: new Set(dirs),
    state: "reachable",
  })
  // entrance corridor, the gate, and the pocket it shuts beyond it.
  const gridWith = (gate: GridCell) => ({
    ...makeGrid([[straightCorridor("completed", ["e"]), gate, straightCorridor("reachable", ["w"])]]),
    entrancePos: [0, 0] as const,
  })

  it("draws no marker on it", () => {
    const { container } = render(<SiteMapView grid={gridWith(shutWay(["w", "e"]))} revealAllCells />)
    expect(markerAt(container, 0, 1)).toBe("0")
  })

  it("still stands the bars in its doorway", () => {
    const { container } = render(<SiteMapView grid={gridWith(shutWay(["w", "e"]))} revealAllCells />)
    expect(spriteMatching(container, "/gate")[0], "the shut way drew no bars at all").toBeDefined()
  })

  it("leaves a ward gate its marker", () => {
    const { container } = render(<SiteMapView grid={gridWith(wardGate(["w", "e"]))} revealAllCells />)
    expect(markerAt(container, 0, 1)).toBe("1")
  })

  it("leaves an authored floor-key door its marker", () => {
    const { container } = render(<SiteMapView grid={gridWith(floorKeyDoor(["w", "e"]))} revealAllCells />)
    expect(markerAt(container, 0, 1)).toBe("1")
  })

  it("stands solid behind the explorer on its own square when it hangs beside him", () => {
    const { container } = render(
      <SiteMapView grid={gridWith(floorKeyDoor(["w", "e"]))} explorerPos={[0, 1]} revealAllCells />
    )
    const bars = spriteMatching(container, "/gate")[0]
    expect(bars, "the door drew no bars at all").toBeDefined()
    expect(bars.style.opacity).not.toBe(`${OCCLUDER_FADE}`)
    const explorer = container.querySelector("[data-explorer]")!
    expect(bars.compareDocumentPosition(explorer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

// An arch is painted last, over everything, because that is what standing under one looks like. The bars
// of a shut way out stand in the same band and were escaping it, landing on top of the stone.
describe("the arch over a shut way out is drawn in front of its bars", () => {
  // entrance corridor, the shut way, then the chamber it seals — the chamber's footprint is what makes
  // the gap between the two a doorway with an arch in it.
  const archedShutWay = () => {
    const grid = makeGrid([
      [empty, straightCorridor("reachable", ["s"]), empty],
      [
        empty,
        {
          type: "room",
          roomType: "encounter",
          tags: ["gate"],
          requiredKeyId: "switch:test#0#0#0:main",
          dirs: new Set<Direction>(["n", "s"]),
          state: "reachable",
        },
        empty,
      ],
      [empty, chamber("completed"), empty],
    ])
    return { ...grid, entrancePos: [0, 1] as const }
  }

  const orderIn = (container: HTMLElement, part: string) =>
    spritesIn(container).findIndex(el => urlOf(el).includes(part))

  it("paints the bars first and the arch over them", () => {
    const { container } = render(<SiteMapView grid={archedShutWay()} revealAllCells />)
    const bars = orderIn(container, "/gate")
    const arch = orderIn(container, "arch")
    expect(bars, "the shut way drew no bars at all").toBeGreaterThanOrEqual(0)
    expect(arch, "the doorway drew no arch at all").toBeGreaterThanOrEqual(0)
    expect(arch).toBeGreaterThan(bars)
  })

  it("still paints an arch over an open way through last, and still fades it under the player", () => {
    const { container } = render(<SiteMapView grid={doorwayGrid()} explorerPos={[2, 1]} />)
    const arch = archesIn(container)[0]
    const explorer = container.querySelector("[data-explorer]")!
    expect(explorer.compareDocumentPosition(arch) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const standing = render(<SiteMapView grid={doorwayGrid()} explorerPos={[1, 1]} />)
    expect(Number(archesIn(standing.container)[0].style.opacity)).toBeLessThan(1)
  })
})

// A DOOR WEARS NO MARKS ON ITS LEAF: the marks of its controls are on the board the door opens (GateFaceComponent),
// and on the control's art as a small chip (MarkArtBadge), which this counts apart from the marker square.
describe("a lever and the doors it drives", () => {
  const handleGrid = floorWithHandle({ in: "lever", left: ["vault"], right: ["pocket"] }).grid

  const markGlyphsOnScreen = (container: HTMLElement) =>
    Array.from(container.querySelectorAll("text"))
      .filter(text => /\p{Script=Egyptian_Hieroglyphs}/u.test(text.textContent ?? ""))
      .filter(text => !text.closest('[opacity="0"]'))
      .filter(text => !text.closest("svg[aria-hidden]"))
      .map(text => text.textContent)

  it("draws no mark square under the painted lever and none on the doors it drives", () => {
    const { container } = render(<SiteMapView grid={handleGrid} revealAllCells />)

    expect(markGlyphsOnScreen(container)).toEqual([])
  })
})

// Task 9: the lever's own three sprites (`leverBaseBack`, `leverArm`, `leverBaseFront`) and the arm's
// rotation, in one place — hand-built cells throughout, so the tier (art only exists at `expert`) and
// the mechanism's own state list are the test's to set, rather than whatever an authored side-section
// happens to carve at.
describe("the lever's arm — three stacked sprites, thrown to the control's own state", () => {
  const handleCell = (mechanism: MechanismRecord): RoomCell => ({
    type: "room",
    roomType: "encounter",
    family: "handle",
    tags: ["handle"],
    dirs: new Set<Direction>(["w"]),
    state: "reachable",
    mechanism,
  })

  // A floor neighbour on every side the sprite's own offset can reach into (`nodeArtOffset` +
  // `clipCells`), the same shape `treasureCell`'s own clip test above uses.
  const gridWith = (cell: GridCell): FloorGrid => ({
    ...makeGrid([
      [empty, empty, empty],
      [corridorBetween(true), cell, corridorBetween(true)],
      [empty, empty, empty],
    ]),
    difficulty: "expert",
  })

  const armTransformOf = (container: HTMLElement) =>
    container.querySelector<HTMLElement>('[data-node-sprite="handle:1,1:arm"]')!.style.transform

  const rotateDegOf = (transform: string): number => {
    const m = /rotate\(([-\d.]+)deg\)/.exec(transform)
    if (!m) throw new Error(`no rotate() in transform: ${transform}`)
    return Number(m[1])
  }
  // The arm turns rigidly, by the angle that lands its tip where a throw of `deg` lands it in the projection.
  const turnedBy = (deg: number) => (Math.atan(((0.7 * 112) / 168) * Math.tan((deg * Math.PI) / 180)) * 180) / Math.PI

  it("stacks them back, arm, front — in that DOM order, which is depth order (map-rendering.md)", () => {
    // A test asserting only that three sprites exist would still pass with the arm drawn in front of
    // the mound, which is the exact failure `prim_lever`'s docstring records fighting: the shaft
    // reading as balanced on the crown rather than rising out of it.
    const mechanism: MechanismRecord = {
      states: ["left", "right"],
      initial: "left",
      returnsToInitial: true,
      positions: [],
    }
    const { container } = render(<SiteMapView grid={gridWith(handleCell(mechanism))} />)
    const orderOf = (part: string) => spritesIn(container).findIndex(el => urlOf(el).includes(part))
    const back = orderOf("leverBaseBack")
    const arm = orderOf("leverArm")
    const front = orderOf("leverBaseFront")
    expect(back).toBeGreaterThanOrEqual(0)
    expect(arm).toBeGreaterThan(back)
    expect(front).toBeGreaterThan(arm)
  })

  it("throws an N-state control's arm off its own ORDERED state list — a wheel's three, not a binary's two", () => {
    // The renderer must not be written for a binary: an index into the list, spread evenly across
    // ±36°, is what a control with more than two states asks for. Every state is asserted.
    const expected = { low: -36, mid: 0, high: 36 }
    for (const [state, angle] of Object.entries(expected)) {
      const { container } = render(
        <SiteMapView
          grid={gridWith(
            handleCell({ states: ["low", "mid", "high"], initial: state, returnsToInitial: true, positions: [] })
          )}
        />
      )
      expect(rotateDegOf(armTransformOf(container)), `state ${state}`).toBeCloseTo(turnedBy(angle), 5)
    }
  })

  it("reads a THROWN position off mechanismStates, not just the mechanism's own `initial`", () => {
    // The whole point of this task is that the arm moves when the player throws the lever — a test
    // that only ever renders `initial` proves the arm draws, not that it responds. Same fallback
    // `openDoorsFor` (mechanismDoors.ts) reads: no stored entry means `initial`, a stored one wins.
    const mechanism: MechanismRecord = {
      states: ["left", "right"],
      initial: "left",
      returnsToInitial: true,
      positions: [],
    }
    const grid = gridWith({ ...handleCell(mechanism), sectionAddress: "main", mechanismId: "test-lever" })
    const address = cellAddress(grid, 0, 1, 1)!

    const { container } = render(
      <SiteMapView grid={grid} currentFloor={0} mechanismStates={new Map([[address, "right"]])} />
    )
    // "right" is index 1 of ["left", "right"], so +36° — the OPPOSITE of `initial`'s -36°, not merely
    // a changed transform.
    expect(rotateDegOf(armTransformOf(container))).toBeCloseTo(turnedBy(36), 5)
  })

  // A lever on a straight NORTH-SOUTH passage has no free quarter to step its art into
  // (`nodeArtOffset`'s `dy: 0` for that shape, unlike an east-west or dead-end lever, which are pushed
  // toward the viewer instead) — the exact shape doubleBack's Y stands on. Its floor line then lands
  // exactly on the explorer's own, and the general tie-break ("the actor stands in front of furniture
  // he shares a floor line with") would bury the lever under the player's own sprite the whole time he
  // is stood on it, working it.
  it("stays visible in front of the explorer standing astride a through-passage lever", () => {
    const mechanism: MechanismRecord = {
      states: ["left", "right"],
      initial: "left",
      returnsToInitial: true,
      positions: [],
    }
    const grid: FloorGrid = {
      ...makeGrid([
        [straightCorridor("reachable", ["s"])],
        [{ ...handleCell(mechanism), dirs: new Set<Direction>(["n", "s"]) }],
        [straightCorridor("reachable", ["n"])],
      ]),
      difficulty: "expert",
    }

    const { container } = render(<SiteMapView grid={grid} explorerPos={[1, 0]} />)
    const explorer = container.querySelector("[data-explorer]")!
    const back = container.querySelector('[data-node-sprite="handle:1,0"]')!
    expect(explorer.compareDocumentPosition(back) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

describe("SiteMapView — the notice", () => {
  const grid = makeGrid([[room("reachable"), empty]])

  it("stands in the page as a status region before it has anything to say, and the same one carries the text", () => {
    const { rerender } = render(<SiteMapView grid={grid} />)
    const region = screen.getByRole("status")
    expect(region.textContent).toBe("")
    rerender(<SiteMapView grid={grid} notice={{ label: "Cannot pass with a stone", at: [0, 0] }} />)
    expect(screen.getByRole("status")).toBe(region)
    expect(region.textContent).toBe("Cannot pass with a stone")
    rerender(<SiteMapView grid={grid} notice={null} />)
    expect(region.textContent).toBe("")
  })
})

describe("SiteMapView — a prefab room", () => {
  const FRAME_MS = 10
  const handFrames = () => {
    let queue: FrameRequestCallback[] = []
    let now = 0
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => queue.push(cb))
    vi.stubGlobal("cancelAnimationFrame", () => void (queue = []))
    const frame = () => {
      const due = queue
      queue = []
      now += FRAME_MS
      act(() => due.forEach(cb => cb(now)))
    }
    return { frame, pending: () => queue.length > 0 }
  }
  afterEach(() => vi.unstubAllGlobals())

  const grid = revealAll(prefabForkFloor({}, true))
  const stop = roomStop(grid, ...PREFAB_FORK)!
  const markerAtCentre = (container: HTMLElement, [r, c]: readonly [number, number]) =>
    Array.from(container.querySelectorAll<HTMLElement>("[data-marker-cell]")).filter(
      el =>
        parseFloat(el.style.left) + CELL / 2 === cellCenter(r, c).cx &&
        parseFloat(el.style.top) + CELL / 2 === cellCenter(r, c).cy
    )
  // The east pillar, which the stop stands in front of.
  const PILLAR = [5, 8] as const
  const pillar = (container: HTMLElement) =>
    container.querySelector<HTMLElement>(`[data-prefab-object="${PILLAR[0]},${PILLAR[1]}"]`)!
  const explorer = (container: HTMLElement) => container.querySelector<HTMLElement>("[data-explorer]")!
  const explorerAt = (container: HTMLElement) => explorer(container).getAttribute("data-at")!.split(",").map(Number)
  const floorLine = cellTop(PILLAR[0]) + CELL
  const behind = (container: HTMLElement) =>
    !!(explorer(container).compareDocumentPosition(pillar(container)) & Node.DOCUMENT_POSITION_FOLLOWING)

  const walk = (from: readonly [number, number], to: readonly [number, number]) => {
    const view = render(<SiteMapView grid={grid} explorerPos={from} />)
    const frames = handFrames()
    view.rerender(<SiteMapView grid={grid} explorerPos={to} />)
    const seen: { x: number; y: number; behind: boolean; faded: boolean }[] = []
    while (frames.pending()) {
      frames.frame()
      const [x, y] = explorerAt(view.container)
      seen.push({
        x,
        y,
        behind: behind(view.container),
        faded: pillar(view.container).style.opacity === `${OCCLUDER_FADE}`,
      })
    }
    return { ...view, seen }
  }

  it("draws a prefab room's node marker on its stop, and a tap there is handed on as the stop", () => {
    const onClick = vi.fn()
    const { container } = render(<SiteMapView grid={grid} onCellClick={onClick} explorerPos={[4, 0]} />)
    const fork = markerAtCentre(container, stop).find(el => el.querySelector("[data-shape-kind='fork']"))
    expect(fork).toBeDefined()
    expect(markerAtCentre(container, PREFAB_FORK)).toHaveLength(0)
    fireEvent.click(fork!)
    expect(onClick).toHaveBeenCalledWith(...stop)
  })

  it("an absorbed arm offers nothing; the room's door it leads to is a stop", () => {
    const { container } = render(<SiteMapView grid={grid} onCellClick={() => {}} explorerPos={PREFAB_FORK} />)
    for (const [arm, door] of [
      [
        [4, 5],
        [4, 2],
      ],
      [
        [4, 7],
        [4, 10],
      ],
      [
        [5, 6],
        [7, 6],
      ],
    ] as const) {
      expect(markerAtCentre(container, arm), `${arm}`).toHaveLength(0)
      expect(
        markerAtCentre(container, door).some(el => el.querySelector("circle")),
        `${door}`
      ).toBe(true)
    }
  })

  it("sorts the explorer against a pillar by the waypoint he last passed", () => {
    // From the room north of the hall to the stop, which stands in front of the east pillar: in the hall and north of the
    // pillar he is behind it.
    const { seen } = walk([0, 6], PREFAB_FORK)
    const north = seen.filter(at => at.y >= cellCenter(3, 0).cy && at.y + CELL / 2 < floorLine)
    expect(north.length).toBeGreaterThan(0)
    for (const at of north) expect(at.behind, `${at.x},${at.y}`).toBe(true)
    expect(seen.at(-1)).toMatchObject({ x: cellCenter(...stop).cx, y: cellCenter(...stop).cy, behind: false })
  })

  const fadedWhere = (pos: readonly [number, number]) => {
    const { container, unmount } = render(<SiteMapView grid={grid} explorerPos={pos} />)
    const faded = pillar(container).style.opacity === `${OCCLUDER_FADE}`
    unmount()
    return faded
  }
  const standingSpots = [[0, 6], PREFAB_FORK, [4, 0], [9, 6], [4, 12]] as const

  it("never fades a flat object, which cannot hide him from anywhere", () => {
    for (const pos of standingSpots) expect(fadedWhere(pos), `${pos}`).toBe(false)
    expect(walk([4, 12], [0, 6]).seen.some(at => at.faded)).toBe(false)
  })

  describe("an object standing a cell tall", () => {
    const flat = DECORATION_FOOTPRINTS.pillar
    beforeEach(() => void (DECORATION_FOOTPRINTS.pillar = { cols: 1, rows: 1, tall: 1 }))
    afterEach(() => void (DECORATION_FOOTPRINTS.pillar = flat))

    it("fades the object while the explorer is behind it, and only then", () => {
      // The room at 0,6 is north of the pillar but beyond a wall, out of its reach.
      for (const pos of standingSpots) expect(fadedWhere(pos), `${pos}`).toBe(false)
      // From the east room past the back of the pillar to the north door.
      const { seen } = walk([4, 12], [0, 6])
      expect(seen.some(at => at.faded)).toBe(true)
      for (const at of seen.filter(at => at.faded)) expect(at.y + CELL / 2, `${at.x},${at.y}`).toBeLessThan(floorLine)
      expect(seen.at(-1)?.faded).toBe(false)
    })
  })

  it("draws a room with no prefab exactly as before", () => {
    const plain = revealAll(
      floorFrom(["    R", "    .", "E...G..R", "    .", "    .", "    R"], {
        G: dirs => ({ type: "room", roomType: "fork", dirs: new Set(dirs), state: "fogged", decoration: "basin" }),
      })
    )
    const digest = (container: HTMLElement) => ({
      markers: Array.from(container.querySelectorAll<HTMLElement>("[data-marker-cell]")).map(
        el => `${el.style.left},${el.style.top},${el.style.cursor} ${el.innerHTML}`
      ),
      sprites: spritesIn(container).map(el => `${urlOf(el)} ${JSON.stringify(boxOf(el))} ${el.style.opacity}`),
      explorer: explorer(container).getAttribute("data-at"),
      order: Array.from(container.querySelectorAll<HTMLElement>("[data-explorer], [data-node-sprite]")).map(
        el => el.getAttribute("data-node-sprite") ?? "explorer"
      ),
    })
    const standing = [
      [2, 4],
      [0, 4],
      [2, 0],
    ].map(pos => {
      const { container, unmount } = render(
        <SiteMapView grid={plain} onCellClick={() => {}} explorerPos={pos as unknown as readonly [number, number]} />
      )
      const seen = digest(container)
      unmount()
      return seen
    })
    expect(standing).toMatchSnapshot()
  })

  it("a fogged prefab room draws no object", () => {
    const lit = render(<SiteMapView grid={grid} explorerPos={[4, 0]} />)
    expect(
      Array.from(lit.container.querySelectorAll("[data-prefab-object]")).map(el =>
        el.getAttribute("data-prefab-object")
      )
    ).toEqual(expect.arrayContaining(["3,3", "5,4", "5,8"]))
    lit.unmount()
    const fogged = render(<SiteMapView grid={prefabForkFloor({}, true)} explorerPos={[4, 0]} />)
    expect(fogged.container.querySelector("[data-prefab-object]")).toBeNull()
  })

  it("hangs a prefab room's wall item on its ring's north wall", () => {
    const items = wallItemsFor(grid, buildRoomClaims(grid))
    expect(items).toContainEqual(expect.objectContaining({ row: 3, col: 4, kind: "niche" }))
  })

  it("a wall item hangs centred on its face", () => {
    const { container } = render(<SiteMapView grid={grid} explorerPos={PREFAB_FORK} />)
    const niche = container.querySelector<HTMLElement>('[data-wall-item-at="3,4"] [data-wall-item]')!
    const face = { top: cellTop(3) - FACE_H, bottom: cellTop(3) }
    const box = boxOf(niche)
    expect(box.h).toBe(WALL_H)
    expect(box.y - face.top).toBe(face.bottom - (box.y + box.h))
  })

  it("a tall wall item fills the face under its cap", () => {
    sizeOverride.current = [112, 96]
    try {
      const { container } = render(<SiteMapView grid={grid} explorerPos={PREFAB_FORK} />)
      const tall = boxOf(container.querySelector<HTMLElement>('[data-wall-item-at="3,4"] [data-wall-item]')!)
      expect(tall.w).toBe(CELL)
      expect(tall.h).toBe(48)
      expect(tall.y).toBeCloseTo(cellTop(3) - WALL_FACE_H)
    } finally {
      sizeOverride.current = undefined
    }
  })

  it("a mirrored room's ground steps draw flipped, under the explorer", () => {
    const porch = revealAll(prefabPorchFloor())
    const { container } = render(<SiteMapView grid={porch} explorerPos={PREFAB_PORCH} />)
    const mat = container.querySelector<HTMLElement>('[data-prefab-object="1,5"]')!
    const [sprite] = spritesIn(mat)
    expect(sprite.style.transform).toContain("scaleX(-1)")
    expect(explorer(container).compareDocumentPosition(mat) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy()
  })

  it("the chest art stands beside the stop, its floor line above the explorer's there", () => {
    const vault = revealAll(prefabChestFloor())
    const chest = nodeSpritesFor(vault, buildRoomClaims(vault), "expert").find(
      sprite => sprite.key === `chest:${PREFAB_CHEST[0]},${PREFAB_CHEST[1]}`
    )!
    const step = nodeArtOffset(undefined)
    expect(chest.x).toBeCloseTo(cellCenter(2, 4).cx + step.dx - CELL / 2)
    expect(chest.y + PROP_H).toBeLessThan(cellCenter(2, 4).cy + CELL / 2)
  })
})
