# Champions League Legends

A browser game where users build an all-time XI from historic Champions League winning teams and simulate a full UCL campaign — League Phase → Knockouts → Final.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/champions-league-legends run dev` — run the frontend (port 19507, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run typecheck:libs` — rebuild composite lib declarations (run before leaf typechecks after schema changes)
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed 142 players from 10 historic UCL teams
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS v4 + shadcn/ui + Wouter (routing)
- API: Express 5 + Pino logging
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Fonts: Oswald (display) + Inter (body) via Google Fonts

## Where things live

- `artifacts/champions-league-legends/` — React frontend
- `artifacts/api-server/` — Express API server
- `lib/db/` — Drizzle ORM schema + database client
- `lib/api-spec/` — OpenAPI spec (`openapi.yaml`)
- `lib/api-client-react/` — Generated React Query hooks
- `lib/api-zod/` — Generated Zod validation schemas
- `scripts/src/seedPlayers.ts` — Seeds 142 players

## Architecture decisions

- Phase values stored as lowercase strings: `"league"`, `"playoff"`, `"R16"`, `"QF"`, `"SF"`, `"Final"`, `"winner"` — frontend maps to display labels via `PHASE_LABELS` dict.
- Status values: `"active"`, `"eliminated"`, `"completed"` (all lowercase).
- Chemistry system: same-club players get bonus points; max +20 to final score.
- League phase: 8 matchdays vs random opponents from 35-team pool. Top 8 → R16 direct, 9-24 → Playoffs, 25+ → eliminated.
- Knockout draws go to penalty shootout — MatchResult navigates to `/penalties/:matchId` on `result === "DRAW" && phase !== "league"`.
- Squad stored as JSONB: `[{position, playerId}]`.

## Product

- **Landing page** — hall of fame leaderboard + start campaign CTA.
- **Squad Builder** — 4-3-3 pitch with clickable position slots, player search dialog (filter by position/name/club), chemistry + rating preview, manager name input.
- **Campaign Hub** — simulate next match button, recent results, live league table (league phase), campaign stats panel.
- **Match Result** — score display, match timeline events, continue/penalties routing.
- **Penalty Shootout** — choose 5 penalty takers from squad, simulate shootout.
- **Trophy / Eliminated** — end screens with stats and replay option.
- **Leaderboard** — global hall of fame sorted by titles then goal difference.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm run typecheck:libs` after editing any `lib/*` package before running leaf artifact typechecks.
- Frontend workflow requires `PORT` env var injected by the workflow system — do NOT run `pnpm run dev` from bash directly (it will error).
- `@theme inline` in Tailwind v4 CSS must NOT reference undefined CSS variables — always keep `:root` and `@theme inline` in sync.
- Google Fonts `@import url(...)` must be the **first line** of `index.css` (before `@import "tailwindcss"`).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
