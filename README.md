# Tidal Fest

**📚 Language / Idioma:**


---

<a id="english-section"></a>

## Tidal Fest
🇬🇧 [English](#english-section) (this file) | 🇨🇴 [Español]()
> Turn your TIDAL collection into a festival lineup. Analyze your saved tracks and albums, discover your most listened artists, and generate tiered lineups like headliners, special guests, and undercard.

[![Built with Bun](https://img.shields.io/badge/Built%20with-Bun-000000?style=flat-square&logo=bun)](https://bun.sh)
[![Postgres](https://img.shields.io/badge/Database-Postgres-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org)
[![Redis](https://img.shields.io/badge/Cache-Redis-DC382D?style=flat-square&logo=redis)](https://redis.io)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)

---

## 🎵 What is Tidal Fest?

Tidal Fest is a backend service that transforms your TIDAL music collection into a festival-style lineup. Unlike Instafest (which works with Spotify), Tidal Fest is built specifically for TIDAL users who want to visualize their music taste as festival tiers.

The service:
- 🔐 Authenticates with TIDAL via OAuth2 PKCE
- 📊 Scores artists using a balanced heuristic (40% tracks + 60% albums)
- 🎭 Generates tiered lineups (Headliners, Special Guests, Undercard, Deep Cuts)
- 💾 Persists data in Postgres for efficient re-computations
- ⚡ Uses Redis for real-time counters and aggregation

---

## What You Get

**Lineup Tiers:**
- 🎤 **Headliners** – Your most dominant artists
- 🌟 **Special Guests** – Strong contenders behind headliners
- 🎪 **Undercard** – Consistent presence, solid supporters
- 📝 **Deep Cuts** – Niche favorites and rare finds

The algorithm normalizes track/album signals against your collection maxima to avoid bias toward prolific artists.

---

## How It Works

### Step 1: Authentication
User initiates OAuth2 PKCE flow with TIDAL. The `presentation` layer handles the handshake:
1. Client requests authorization at `/auth/login`
2. TIDAL returns authorization code
3. Server exchanges code for access token
4. Token stored securely for API calls

### Step 2: Data Sync
Once authenticated, the sync service fetches the user's collection:
- Retrieves all saved **tracks** from TIDAL API
- Retrieves all saved **albums** from TIDAL API
- Extracts artist metadata from each track/album
- Stores raw data in Postgres (users, tracks, albums, artists)

### Step 3: Redis Aggregation
While syncing, real-time counters are updated:
- **Artist counters**: `artist:{id}:track_count` and `artist:{id}:album_count`
- **Artist sets**: quick lookup of which artists are in the collection
- These aggregations enable fast re-computation without full DB scans

### Step 4: Scoring & Normalization
The `domain` layer computes artist scores using the heuristic:

```
artist_score = (track_count × 0.4) + (album_count × 0.6)
```

**Example:**
- Artist A: 50 saved tracks, 10 albums → `(50 × 0.4) + (10 × 0.6) = 20 + 6 = 26 points`
- Artist B: 30 saved tracks, 15 albums → `(30 × 0.4) + (15 × 0.6) = 12 + 9 = 21 points`

Scores are **normalized** against collection maxima:
```
normalized_score = (raw_score / max_score) × 100
```

This prevents artists with high absolute counts from unfairly dominating the ranking.

### Step 5: Tier Assignment
Artists are ranked and bucketed into tiers:
- **Headliners**: Top 5-10% by normalized score
- **Special Guests**: Next 10-15%
- **Undercard**: Next 20-30%
- **Deep Cuts**: Remaining artists (your niche favorites)

Thresholds are tunable and can be adjusted per user or region.

### Step 6: Persistence & Caching
- **Postgres** stores the canonical user collection (tracks, albums, artists, relationships)
- **Redis** maintains real-time counters for fast re-computation
- **TTL-based invalidation** ensures cache freshness when user adds new music

---

## Architecture

```
src/
├── presentation/          # Express server, OAuth handlers, PKCE flow
├── domain/                # Business logic: scoring, lineup generation
├── data/
│   ├── postgres/          # Prisma schema, migrations, repositories
│   └── redis/             # Real-time counters, aggregation, caching
└── api/                   # POC scripts for sync and lineup generation
```

### Layer Breakdown

**Presentation Layer** (`src/presentation/`)
- Express server setup and middleware
- OAuth2 PKCE flow handlers (`/auth/login`, `/auth/callback`)
- Request validation and response formatting
- Currently: basic server; roadmap includes REST endpoints for sync & lineup

**Domain Layer** (`src/domain/`)
- Scoring algorithm and tier assignment logic
- Artist ranking and normalization
- Lineup contract definitions
- Business rules and constants (weights, thresholds)
- **No dependencies on data or presentation layers** (clean separation)

**Data Layer** (`src/data/`)
- **Postgres via Prisma**: Schema, migrations, query repositories
  - Tables: users, tracks, albums, artists, user_artists
  - Relationships: user → tracks, user → albums, track/album → artists
- **Redis**: Real-time counters and aggregation
  - Keys: `user:{id}:artist:{artist_id}:tracks`, `user:{id}:artist:{artist_id}:albums`
  - Atomic increments for fast aggregation
  - TTL-based expiration to stay in sync with Postgres

**API Layer** (`src/api/`)
- POC script (`pruebas.ts`) demonstrates end-to-end flow
- Fetches user collection, computes lineup, logs results
- Will evolve into services and clean REST endpoints

### Data Flow Diagram

```
User (TIDAL)
    ↓
[OAuth2 PKCE] → Presentation Layer
    ↓
Access Token
    ↓
TIDAL API ← Sync Service (Domain)
    ↓
Tracks & Albums & Artists
    ↓
Postgres + Redis (Data Layer)
    ↓
Scoring Engine (Domain)
    ↓
Lineup Tiers
    ↓
[JSON Response]
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Runtime** | Bun |
| **Server** | Express |
| **Database** | Postgres + Prisma |
| **Cache** | Redis (local / Upstash) |
| **Auth** | TIDAL OAuth2 PKCE |
| **Language** | TypeScript |

---

## Key Concepts

### Scoring Heuristic
```
artist_score = (track_signal × 0.4) + (album_signal × 0.6)
```

**Rationale:**
- Tracks indicate *active listening* (immediate favorites)
- Albums indicate *sustained interest* (committed fans)
- 40/60 split weights album loyalty more than casual track-saving
- Tunable: adjust weights per region or user preference

### Normalization
Raw scores are normalized to prevent outliers from dominating:
```
normalized_score = raw_score / max_artist_score × 100
```

This ensures the highest artist always gets 100%, and others scale proportionally.

### Real-Time Aggregation
Redis counters enable fast re-computation:
- User saves a new track → increment Redis counter for that artist
- Sync service queries Redis instead of scanning Postgres
- Cache TTL ensures eventual consistency with Postgres

---

## Environment Setup

Create `.env` based on `.env.example`:

```bash
# App
NODE_ENV=development
PORT=3000

# TIDAL OAuth
TIDAL_CLIENT_ID=your_client_id
TIDAL_CLIENT_SECRET=your_client_secret
TIDAL_REDIRECT_URI=http://localhost:3000/auth/callback

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/tidalfest

# Redis
REDIS_LOCAL=redis://localhost:6379  # Development
# OR
REDIS_URL=...                        # Production
REDIS_TOKEN=...                      # Production

# POC Token (temporary, for testing)
acces_token=your_tidal_access_token
```

---

## References

- [TIDAL Developer Docs](https://developer.tidal.com/)
- [OAuth2 PKCE Flow](https://tools.ietf.org/html/rfc7636)
- [Prisma ORM](https://www.prisma.io/)
- [Bun Runtime](https://bun.sh/)

---

**Status**: Actively refactoring to production-grade architecture. Expect rapid iterations.
