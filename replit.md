# Neon Helix Drop

A 3D neon arcade web game (helix-tower falling ball) with combo/fever mechanics, procedural infinite levels, a coin economy with store, daily/weekly/monthly rewards, achievements, local leaderboard, and an ad-placeholder layer. Frontend-only; all persistence is in localStorage.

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

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
