# Tidal Fest · Instafest for TIDAL

Turn your TIDAL collection into a festival lineup. Tidal Fest analyzes your saved tracks and albums, discovers your most listened artists, and generates tiers like headliners, special guests, and undercard—just like those poster-style “instafest” experiences.

This repo is actively being refactored to a scalable, modular architecture. Expect rapid iterations and improvements.

---

## Why Tidal Fest?

- Instantly convert music taste into a festival lineup
- Combine track and album signals for balanced scoring
- Persist and aggregate data for faster re-computations
- Built on modern tooling with performance in mind

---

## Highlights

- OAuth2 PKCE with TIDAL
- Bun runtime + Express server
- Postgres + Prisma for relational data
- Redis (local/Upstash) for real-time counters and aggregation
- Tidy separation of concerns with a layered architecture
- Scalable roadmap with APIs, jobs, and parametrized inputs

---

## Live Concept

- Headliners: your most dominant artists
- Special Guests: strong contenders behind headliners
- Undercard: the next wave of consistent presence
- Tiny Letters: deep cuts and niche favorites

The lineup is computed with a simple, tunable heuristic:
- 40% weight from tracks
- 60% weight from albums
- Normalized against collection maxima to avoid bias

---

## Architecture at a Glance

- Presentation
  - Express server (`src/presentation/server.ts`)
  - TIDAL OAuth config and PKCE helpers
- Domain
  - Contracts and business logic for scoring and lineup generation
- Data
  - Postgres via Prisma (`src/data/postgres/...`)
  - Redis (local and Upstash) for sets, counters, and stats (`src/data/redis/...`)
- API (POC)
  - Prototype script that syncs a user’s collection and generates a lineup (`src/API/pruebas.ts`)
  - This will evolve into services, controllers, and endpoints

This structure is being transformed to be scalable: more modules, clear boundaries, robust error handling, and parameterization.

---

## Screenshots (Coming Soon)

- OAuth flow preview
- Example lineup (table/poster)
- Debug stats for power users

---

## Getting Started

1) Prerequisites
- Bun installed
- Postgres reachable (with `DATABASE_URL`)
- Redis (local) or Upstash credentials

2) Install
- bun install

3) Configure environment
Create `.env` from `.env.example` and fill in:
- NODE_ENV, PORT
- TIDAL_CLIENT_ID, TIDAL_CLIENT_SECRET, TIDAL_REDIRECT_URI
- DATABASE_URL
- REDIS_LOCAL (dev) or REDIS_URL/REDIS_TOKEN (prod)
- acces_token (for POC script testing)

4) Run the OAuth server
- bun run start
- Visit the OAuth route printed in the console to authenticate with TIDAL

5) Optional: POC sync and lineup
- Ensure `acces_token` is present in `.env`
- Execute the prototype to sync and compute your lineup
- Check the console output for tiered results

---

## Environment Variables

See `.env.example` for a complete list and comments.

Core keys:
- App: NODE_ENV, PORT
- TIDAL OAuth: TIDAL_CLIENT_ID, TIDAL_CLIENT_SECRET, TIDAL_REDIRECT_URI
- Postgres: DATABASE_URL
- Redis (dev): REDIS_LOCAL
- Redis (prod): REDIS_URL, REDIS_TOKEN
- POC token: acces_token

Note: Redis variables will be unified during refactor; legacy keys may appear temporarily.

---

## Roadmap

- Replace prototype script with services and clean REST endpoints:
  - POST /users/:id/sync
  - GET /users/:id/lineup
- Background jobs for sync (queues/workers)
- Resilience: retries, backoff, rate limiting
- Configurable parameters: countryCode, locale, user id
- Poster-style lineup rendering
- OpenAPI/Swagger documentation
- Tests (unit, integration) for scoring and data flows
- Telemetry and metrics for observability
- One-source Redis config for production

---

- TIDAL OpenAPI and OAuth flows
- Bun, Express, Prisma
- Redis and Upstash
