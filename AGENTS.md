# 🏺 Pyramid Scheme — Agent Guide

This document describes how AI coding agents should understand and work within this project. It supplements `.github/copilot-instructions.md` with deeper context on architecture, conventions, and workflows.

---

## Project Overview

**Pyramid Scheme** is an ancient Egyptian-themed mathematical puzzle game built with:

- **React 19 + TypeScript** — Full type safety throughout
- **Vite** — Fast dev server and build tooling
- **Tailwind CSS v4** — Utility-first styling (class order enforced by linter)
- **i18next** — Internationalization (English + Dutch)
- **Vitest + Testing Library** — Unit and component testing
- **Storybook** — UI component documentation and visual testing

---

## Architecture Overview

See `docs/instructions/architecture.md` for the layer structure and `README.md` for the directory overview. Atomic-design tier definitions (atoms/molecules/organisms/principles) live in `docs/instructions/storybook.md`.

### Key Subsystems

| Subsystem            | Location                       | Responsibility                                                                                                     |
| -------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Game Logic           | `src/game/`                    | Puzzle generation, seeded randomization, reward calculation                                                        |
| Game Data            | `src/data/`                    | Journeys, tableaus, difficulty levels, hieroglyphs, inventory, treasures                                           |
| App State            | `src/app/state/`               | Progress, inventory, logs — managed via custom hooks and context                                                   |
| UI Components        | `src/ui/`                      | All themed (Egyptian-style) reusable components                                                                    |
| Expedition Flow      | `src/app/`                     | `PyramidExpedition` orchestrates full puzzle runs for both pyramids and tombs (exterior board → interior site map) |
| Internationalization | `src/i18n/`, `public/locales/` | All user-facing strings; always use `useTranslation`                                                               |

---

## Critical Conventions

### 1. Deterministic Randomization

All puzzle generation and reward logic **must** use the seeded random functions in `src/game/random.ts` (`mulberry32`, `generateNewSeed`). Never use `Math.random()` directly. This ensures the same seed always produces the same puzzle.

### 2. Game Data Separation

All journeys, tableaus, difficulty settings, and hieroglyphs are defined in `src/data/`. **Never hardcode game logic or data directly in UI or component files.**

### 3. State via Hooks

All game state (progress, inventory, journey logs) must be accessed and mutated through hooks in `src/app/state/`. Do not manage game state locally in components.

### 4. Tailwind Class Order

Tailwind CSS classes **must** follow canonical order as enforced by `eslint-plugin-tailwindcss`. Always run `yarn lint` to verify.

### 5. Internationalization

Every user-facing string must be localized. Use `useTranslation` from `react-i18next`. Update **both** `public/locales/en/` and `public/locales/nl/` in sync whenever adding or changing strings.

### 6. Storybook for UI

**Every** component in `src/ui/` must have a corresponding Storybook story, placed alongside it in the same atomic tier folder (`atoms/`, `molecules/`, `organisms/`). Stories must not contain shadow implementations of game logic — see **[`docs/instructions/storybook.md`](docs/instructions/storybook.md)** for the full guidelines, including how to classify a new component into a tier.

### 7. TypeScript Strictness

The project uses strict TypeScript. Avoid `any` types; define proper interfaces and types, preferably co-located with the code they describe.

### 8. Domain / App / Design-System Layer Boundaries

Code is split into three layers with strict one-way dependencies (domain ← app ← ui). See **[`docs/instructions/architecture.md`](docs/instructions/architecture.md)** for the full rules.

| Layer             | Location                                  | Rule                                                                                                                                |
| ----------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Domain**        | `src/game/`, `src/data/`, `src/worldGen/` | Pure TypeScript only — no React, no DOM, no i18n. Portable to CLI. (`src/worldGen/` = world authoring/generation.)                  |
| **App**           | `src/app/`                                | State hooks, orchestration, flow. Composes from ui/. No HTML/CSS of its own.                                                        |
| **Design system** | `src/ui/`                                 | Stateless components — props in, JSX out. No hooks except `useRef` for DOM ops. Strings passed as props, not from `useTranslation`. |

### 9. State Models

Any feature with non-trivial in-progress state (a grid, marks, a partial solution, a block-id → value map) gets its state modeled in `src/game/` as a domain object: a state type + factory, named action functions that mutate via immer, and plain query functions for checks (win state, line status, etc.). Applies beyond puzzles/traps — level progress, journeys, inventory, anything with nested structure or more than one kind of move. See **[`docs/instructions/state-models.md`](docs/instructions/state-models.md)** — Sumplete (`src/game/puzzles/sumplete/sumpleteState.ts`) is the reference implementation.

### 10. One Topic per Component

A component in `src/app/` or `src/mods/*/app/` owns the state and effects of **one** topic. A second separable topic (zoom, selection, reveal animation, storage sync) moves into its own co-located `use<Topic>.ts` hook with its own spec. The trigger is topic count, not line count. Logic with no React state at all becomes a plain function, not a hook. See **[`docs/instructions/hooks.md`](docs/instructions/hooks.md)** for the hook contract, how to spot a tangle, and the behavior-neutral untangle gate.

---

## Common Workflows

### Running the Project

```bash
yarn dev          # Dev server at http://localhost:9164
yarn verify       # The whole gate, in the one order that works: lint --fix, types, tests, betterer
yarn test         # Run all tests (Vitest)
yarn test <file>  # Run a single test file
yarn verify-content # Generators, seeds and the world — after authoring, ~4 min (docs/instructions/testing.md)
yarn check-types  # TypeScript type checking
yarn lint         # ESLint (Tailwind class order; --max-warnings pins the warn backlog)
yarn betterer     # The ratcheted guards — fails on a new occurrence, per file
yarn betterer:update # Record a guard's new, lower state after fixing occurrences
yarn build        # Production build
yarn loot-report  # The loot in the baked world against demand, writes docs/loot-report.md
yarn storybook    # Component docs at http://localhost:6006
yarn pr:wait <N>  # Waits for a PR's CI, prints every job; stops at once on a conflict with main
```

Run `yarn verify` before considering a change complete. The ORDER is the reason it exists: `lint --fix`
reformats files, and `.betterer.results` records a content hash per file, so a betterer run made before
the formatting records hashes the formatting then invalidates — green locally, `Unexpected changes detected while running in CI mode` on the build machine.

`yarn betterer` holds the backlogs that a lint rule cannot express, in `.betterer.ts`. Each guard
reports one issue per occurrence per file and `.betterer.results` records them, so a new occurrence
fails even when another was fixed elsewhere in the same commit — which a single total cannot catch.
After genuinely fixing some, run `yarn betterer:update` and commit the smaller results file; never
update it to make a push go through. Today's one guard: design-doc references must name a file, not
a `§` inside one (docs/instructions/comments.md).
The pre-commit hook (installed by `yarn install`) runs `betterer precommit` when a staged file is under
`src/`: it rewrites and stages `.betterer.results` for hash-only changes and refuses the commit on a
new issue, while CI's `yarn betterer` fails on any results file that does not match.

`yarn lint` runs with **`--max-warnings`** pinned at the current warning count, so a rule kept at
`warn` while its backlog is worked through still cannot grow: one new warning fails the run. Clearing
warnings means lowering the number in the same commit — never raising it to make a push go through.
The backlogs are marked `ponytail:` in `eslint.config.js`.

Fix formatting with **`yarn lint --fix`**, not with a bare `npx prettier --write`. Prettier runs inside
ESLint here (`prettier/prettier`), so it uses the repository's own pinned version; `npx` may resolve a
different one, which then disagrees about the same file and leaves `yarn lint` reporting errors that a
`--write` has just "fixed".

**Never `git pull` on a feature branch here.** `pull.rebase` is true, so a bare pull replays main's
commits as yours and rewrites the branch you were about to push. Use `git merge origin/main`.

**Prettier reflows markdown tables**, so an exact-match edit against a table row you copied out of a file
silently matches nothing and the tool still reports success. Edit tables by line, and read the result back.

### Branch Naming

Worktrees/branches here often start from a Warp script that generates a random placeholder name (e.g. `zinc-pronghorn`). Before the first `git push` of a branch (or opening a PR), check whether the current branch name is still that placeholder or otherwise doesn't describe the work. If so, rename it to something topic-based (e.g. `git branch -m mods/ledger-currency-registry`) before pushing — don't publish a placeholder name upstream.

### Adding a New Journey or Tableau

1. Define the journey in `src/data/journeys.ts`
2. Define tableau(x) formulas in `src/data/tableaus.ts`
3. Add translation keys to `public/locales/en/tableaus.json` and `public/locales/nl/tableaus.json`
4. Titles must be short, narrative, and thematically Egyptian — reference the story/description, not just the symbols
5. Use the `run/level` key format (e.g., `run1_level1`)

### Adding a New UI Component

1. Classify it as an atom (renders no other `src/ui` component), molecule (composes a few atoms), or organism (composes molecules/atoms into a complete section)
2. Create the component in `src/ui/<tier>/`
3. Add a Storybook story alongside it in `src/ui/<tier>/<ComponentName>.stories.tsx`
4. Use Tailwind for styling (canonical class order)
5. Expose customization via props

### Adding a New Translation Key

1. Add the key and English value to the appropriate file under `public/locales/en/`
2. Add the Dutch equivalent to the corresponding file under `public/locales/nl/`
3. Consume with `useTranslation` in the component

---

## CI/CD Pipeline

| Workflow      | Trigger                     | What it does                                                                                                             |
| ------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `test.yml`    | Pull Request / push to main | Parallel jobs: lint; types + build + starter freeze + betterer; tests in four shards. Posts version change notice on PRs |
| `release.yml` | Manual dispatch             | Bumps `package.json` and `CHANGELOG.md` from the Unreleased section, then deploys to GitHub Pages                        |

Deploys only happen as part of a release — there is no separate deploy workflow.

Wait for a PR's CI with `yarn pr:wait <N>`, never a hand-made `gh pr checks` loop. A PR that conflicts with main
starts no run at all, so "no checks" is not "still running": the script says so at once. Resolve a conflict by
merging `origin/main` into the branch and pushing again; a force-push after a rebase is refused here.

---

## Testing Strategy

All behavior must have tests — tests ship in the same commit as the code.

See **[`docs/instructions/testing.md`](docs/instructions/testing.md)** for the full rules: what counts as behavior, layer-by-layer requirements, file placement, and test description style.

Quick reference:

- Spec files are **co-located** with source (e.g. `generateLevel.spec.ts` beside `generateLevel.ts`)
- Use **Vitest** + **`@testing-library/react`** (`render`/`renderHook`) — not just pure function extraction
- **Storybook** covers visual appearance; it does not substitute for behavior tests
- Test descriptions state the observable behavior and the invariant, not the implementation

Run all tests: `yarn test`

---

## Definition of Done

Before considering any task complete, run through this checklist:

| #   | Check              | Requirement                                                                                                                                                                                                                                                                                                                                                                                                  |
| --- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | **Tests**          | Every new behavior has a co-located spec. Run `yarn test` — all pass. See [`docs/instructions/testing.md`](docs/instructions/testing.md).                                                                                                                                                                                                                                                                    |
| 2   | **Types**          | `yarn check-types` exits clean.                                                                                                                                                                                                                                                                                                                                                                              |
| 3   | **Lint**           | `yarn lint` exits clean (includes Tailwind class order).                                                                                                                                                                                                                                                                                                                                                     |
| 4   | **Translations**   | Any new user-facing string has both `en/` and `nl/` entries.                                                                                                                                                                                                                                                                                                                                                 |
| 5   | **Changelog**      | Any player-visible change has an entry in `CHANGELOG.md [Unreleased]` — a one-line bullet, one fact, ~20 words, no rationale. **A whole feature is one entry, not an inventory of it**, and `[Unreleased]` is **edited rather than appended to**: if a bullet already covers what you changed, rewrite it instead of adding another. See [`docs/instructions/changelog.md`](docs/instructions/changelog.md). |
| 6   | **Commit message** | Subject line only — `type: what changed`, ≤72 chars. A body is for a WHY the diff cannot show, max ~3 sentences; anything longer belongs in a design doc. See [`docs/instructions/commit-messages.md`](docs/instructions/commit-messages.md).                                                                                                                                                                |

Steps 1–3 and 6 are always required. Steps 4–5 apply only when the change touches user-facing strings or player-visible behavior.

Version bumps are a deployment decision, not a per-feature step — see the CI/CD section above.

---

## Things to Avoid

- ❌ Using `Math.random()` — always use the seeded random utilities
- ❌ Hardcoding game data in components or pages
- ❌ Adding user-facing text without i18n keys
- ❌ Adding UI components without Storybook stories
- ❌ Skipping the Dutch translation when adding English strings
- ❌ Committing without running `yarn check-types` and `yarn lint`
- ❌ Writing a commit message body that narrates the work — subject line only unless the diff leaves a WHY unanswered
- ❌ Managing game state locally in components (use state hooks instead)
- ❌ Holding two separable stateful topics in one component (extract a hook per topic)

---

## Agent Instructions

Topic-specific guidelines for contributors and AI agents. Apply the relevant instruction file whenever working in that area.

| Instruction file                                                                           | Apply when                                                                                                                                                            |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`docs/instructions/storybook.md`](docs/instructions/storybook.md)                         | Writing or reviewing any `.stories.tsx` file                                                                                                                          |
| [`docs/instructions/architecture.md`](docs/instructions/architecture.md)                   | Adding, moving, or reviewing any source file — to determine which layer it belongs in                                                                                 |
| [`docs/instructions/documentation.md`](docs/instructions/documentation.md)                 | Creating, moving, or editing any documentation file (esp. keeping design docs free of build status)                                                                   |
| [`docs/instructions/testing.md`](docs/instructions/testing.md)                             | Writing, reviewing, or deciding whether to add tests for any code                                                                                                     |
| [`docs/instructions/comments.md`](docs/instructions/comments.md)                           | Writing or reviewing any code comment                                                                                                                                 |
| [`docs/instructions/commit-messages.md`](docs/instructions/commit-messages.md)             | Writing any commit message or PR description — the default is a subject line and no body                                                                              |
| [`docs/instructions/hooks.md`](docs/instructions/hooks.md)                                 | Adding state or effects to a `src/app/` or mod component, or untangling an existing one                                                                               |
| [`docs/instructions/changelog.md`](docs/instructions/changelog.md)                         | Adding any user-facing change — to decide what belongs in `CHANGELOG.md`                                                                                              |
| [`docs/instructions/design-doc-fidelity.md`](docs/instructions/design-doc-fidelity.md)     | Implementing or reviewing code against an existing `docs/game-design/` doc, or when the same kind of architectural gap surfaces more than once                        |
| [`docs/instructions/puzzle-screens.md`](docs/instructions/puzzle-screens.md)               | Building or reviewing any puzzle family — layout, theming, reset/hint/back controls, and the logic-solvability bar                                                    |
| [`docs/instructions/agent-work.md`](docs/instructions/agent-work.md)                       | Planning or running a session's work, dispatching subagents — the finish line, plan size, model choice, review cadence, timeouts                                      |
| [`docs/instructions/browser-checks.md`](docs/instructions/browser-checks.md)               | Opening a browser, dev server or Storybook to look at the app — close what you open, one shared browser                                                               |
| [`docs/instructions/world-reshape-release.md`](docs/instructions/world-reshape-release.md) | **Read before touching `siteAssembler`’s shuffles** — what the pending reshape release must contain, in what order, and why splitting it the wrong way corrupts saves |

---

## Feature Documentation

Deeper design docs live in `docs/`:

| Document                                                                                     | Topic                                                                                                                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`docs/game-design/puzzles/`](docs/game-design/puzzles/)                                     | One doc per puzzle family — rules, technique ladder, generation gates, knobs, theming. Catalogue-wide decisions stay in `PUZZLE_FAMILIES.md`                                                                                                                                     |
| [`docs/game-design/engine-vs-content.md`](docs/game-design/engine-vs-content.md)             | **Read before adding a carve or bake rule** — what the engine guarantees vs what content design owns; the engine never enforces content design thinking                                                                                                                          |
| [`docs/game-design/pyramid-interior-design.md`](docs/game-design/pyramid-interior-design.md) | Interior loot model, node types, floor system, ward gates, tomb interior structure, perk table — **authoritative interior reference**                                                                                                                                            |
| [`docs/game-design/game-loop.md`](docs/game-design/game-loop.md)                             | Three nested loops, level counts, conflict checks against other docs                                                                                                                                                                                                             |
| [`docs/game-design/world-stability.md`](docs/game-design/world-stability.md)                 | Section-hash exploration, inventory-as-truth fragments, storage versioning                                                                                                                                                                                                       |
| [`docs/game-design/world-spec-stability.md`](docs/game-design/world-spec-stability.md)       | **Read before changing a floor spec** — which world-spec settings re-carve a floor and which are free (encounters, traps and loot are free); the two invariants the world sweep enforces                                                                                         |
| [`docs/game-design/worldgen-dsl-redesign.md`](docs/game-design/worldgen-dsl-redesign.md)     | **In progress** — world-gen DSL value model (Structure/Loot/Population/Decoration layers), rank-based fragment assignment redesign                                                                                                                                               |
| [`docs/game-design/keys-and-locks-solver.md`](docs/game-design/keys-and-locks-solver.md)     | **Built** — the reachability solver (`reachability.ts`, `constraintResolver.ts`) and its per-currency key placement rules; the node-type collapse landed with it (`RoomType` is portal/fork/encounter, a gate being an encounter family)                                         |
| [`docs/game-design/shop-mechanic.md`](docs/game-design/shop-mechanic.md)                     | Fez shop: placement, stock, pricing, money economy guard, sellables                                                                                                                                                                                                              |
| [`docs/instructions/map-rendering.md`](docs/instructions/map-rendering.md)                   | **Read before changing how the site map draws** — the map is HTML layers, why (the measurements), the clip/depth/tap rules, and how to measure a change to it                                                                                                                    |
| [`docs/instructions/room-prefabs.md`](docs/instructions/room-prefabs.md)                     | Designed rooms as `.room` files in `src/game/rooms/<tier>/` — the notation, the prefab check, `yarn room`                                                                                                                                                                        |
| [`docs/instructions/prop-pipeline.md`](docs/instructions/prop-pipeline.md)                   | **Read before drawing a map tile** — the laws of the projection, then the five steps from deciding what an object is to importing it                                                                                                                                             |
| [`docs/instructions/repaint-queue.md`](docs/instructions/repaint-queue.md)                   | Every prompt still owed to the image generator, with its attachments and its import line                                                                                                                                                                                         |
| [`docs/instructions/art-tasks.md`](docs/instructions/art-tasks.md)                           | The art ledger — what each remaining gap is waiting on, which a census cannot know                                                                                                                                                                                               |
| [`docs/game-design/tile-art-brief.md`](docs/game-design/tile-art-brief.md)                   | What every tile IS, per rank: the authority on subject, which the pipeline defers to                                                                                                                                                                                             |
| [`docs/game-design/visual-direction.md`](docs/game-design/visual-direction.md)               | **Read before changing a palette, a wash or a rank's art** — painted and vivid, ground plus one metal per rank (stone → emerald), master as the bar; supersedes the brief's colour rules where they disagree                                                                     |
| [`docs/game-design/themed-rooms.md`](docs/game-design/themed-rooms.md)                       | **Read before changing how rooms are dressed** — a room serves one activity (weighing, packing, storage, selling, ledger…), purpose by precedence (story, mechanism, patron, treasure, activity), every room dressed                                                             |
| [`docs/roadmap.md`](docs/roadmap.md)                                                         | **The one list of open work**, per release milestone: open, built-not-playtested and done cards; new cards go under the milestone's Proposed heading                                                                                                                             |
| [`docs/game-design/keyboard-and-controller.md`](docs/game-design/keyboard-and-controller.md) | **Read before touching input** — actions not keys, input layers, focus and cursor looks, the keyboard/pad rulings and guards                                                                                                                                                     |
| [`docs/mods/ARCHITECTURE.md`](docs/mods/ARCHITECTURE.md)                                     | **Mod architecture reference** — the two invariants, the systems mods plug into (descriptor/registry, ledger, family/reward/perk registries, placement pipeline, mod state), the build/boot/per-encounter lifecycle, and the mod inventory. The live anchor for design citations |
| [`docs/mods/app-plugins-design.md`](docs/mods/app-plugins-design.md)                         | **Design** — app-side mod-plugin seams for a _clean cut_: screen/HUD/reward-effect registries + a per-mod `app.tsx` entrypoint, so core UI names/imports no mod                                                                                                                  |
| [`docs/mods/TARGET.md`](docs/mods/TARGET.md)                                                 | **Mod-architecture goals + the two rules** — mod-agnostic core + mod containers + toggle-off gate + DSL-authoring tenet. Per-slice steps in `docs/mods/SLICE-CHECKLIST.md`                                                                                                       |
