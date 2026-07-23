# Stack Drop

A 3D Stack Ball-style web game (mobile portrait): the tower auto-rotates on its own, the player holds to smash the ball down through rings and releases to bounce (bouncing is always safe — death only when smashing into a deadly segment without fever). Combo/fever mechanics, procedural levels, coin economy with store (skins change the actual ball), daily rewards, achievements, local leaderboard, ad-placeholder layer. Frontend-only; all persistence is in localStorage.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/3d-game/src/components/3d/` — R3F scene (GameScene, Tower, Ball, Particles)
- `artifacts/3d-game/src/components/ui/` — game screens (MainMenu, HUD, Store, Rewards, Achievements, Leaderboard, Settings, GameOver, LevelComplete)
- `artifacts/3d-game/src/game/` — AdManager (AdMob placeholder layer), AudioSystem (Web Audio synth), LevelGenerator
- `artifacts/3d-game/src/store/` — zustand stores: gameStore (ephemeral), saveStore (persisted via localStorage)

## Architecture decisions

- Tower rotation lives in a `rotationRef` inside GameScene (never zustand) — collision math and Tower rendering read the same ref, exactly in sync, no per-frame re-renders. `gameStore.rotation` is dead legacy state.
- Collision uses exact ball-center containment (no angular margins): margins at segment boundaries picked the wrong neighbor (unfair deaths) and closed narrow gaps.
- Extruded ring geometry mapping: a segment at local angle `a` renders at world angle `-a - R` (shape built in XY, `rotateX(-PI/2)`, group Y-rotation `R`); ball sits at world `+PI/2`, so the tested angle is `-R - PI/2`.
- `useFrame` reads `useGameStore.getState()` fresh each frame; components subscribe via narrow selectors only.
- Ball color comes from the equipped skin in `src/game/skins.ts` (shared with StoreScreen) so store purchases are visible in-game.

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

- User communicates in Egyptian Arabic — reply in Arabic. Game UI stays in English.
- Visual bar: the ORIGINAL Stack Ball look — bright, sunny, cheerful, hyper-casual (reference: `attached_assets/0_unnamed_1784807193135.jpg`). Dark/neon/"vapor" themes were explicitly rejected twice; do not reintroduce them.
- Mechanics must stay authentic Stack Ball: tower auto-rotates, hold-to-smash only (no drag/rotate input), bounce always safe.
- Goal: publish to Google Play as AAB later (see `artifacts/3d-game/PUBLISHING.md`).

## Gotchas

- `isHolding` must be force-cleared on every entry into `playing` (level init) and in `nextLevel`/`gameOver`/`resetGame` — InputOverlay unmounts on screen changes without a pointer-up, so held input would otherwise leak across screens and instantly kill the player.
- Never call hooks after early returns / inside JSX (crashed the app before).
- `src/index.css`: font `@import` lines must stay before everything else.
- THREE materials/geometries created in `useMemo` need matching dispose effects (Tower, Ball, Particles all follow this).
- Screenshot tool has no WebGL — the 3D canvas shows a fallback message there; only UI screens are verifiable via screenshots. Not a real bug.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
