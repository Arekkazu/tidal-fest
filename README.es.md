# Tidal Fest

**📚 Idioma / Language:**
- 🇨🇴 [Español](#seccion-espanol) (este archivo)
- 🇬🇧 [English](./README.md)

---

<a id="seccion-espanol"></a>

## Tidal Fest

> Convierte tu colección de TIDAL en un lineup de festival. Analiza tus tracks y álbumes guardados, descubre tus artistas más escuchados y genera tiers como headliners, special guests y undercard.

[![Built with Bun](https://img.shields.io/badge/Built%20with-Bun-000000?style=flat-square&logo=bun)](https://bun.sh)
[![Postgres](https://img.shields.io/badge/Database-Postgres-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org)
[![Redis](https://img.shields.io/badge/Cache-Redis-DC382D?style=flat-square&logo=redis)](https://redis.io)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)

---

## 🎵 ¿Qué es Tidal Fest?

Tidal Fest es un servicio backend que transforma tu colección de TIDAL en un lineup estilo festival. A diferencia de Instafest (que funciona con Spotify), Tidal Fest está construido específicamente para usuarios de TIDAL que quieren visualizar su gusto musical como tiers de festival.

El servicio:
- 🔐 Se autentica con TIDAL vía OAuth2 PKCE
- 📊 Puntúa artistas usando una heurística balanceada (40% tracks + 60% albums)
- 🎭 Genera lineups tiered (Headliners, Special Guests, Undercard, Deep Cuts)
- 💾 Persiste datos en Postgres para re-computaciones eficientes
- ⚡ Usa Redis para contadores y agregaciones en tiempo real

---

## 🎤 Qué Obtienes

**Tiers del Lineup:**
- 🎤 **Headliners** – Tus artistas más dominantes
- 🌟 **Special Guests** – Contendientes fuertes detrás de los headliners
- 🎪 **Undercard** – Presencia consistente, soportes sólidos
- 📝 **Deep Cuts** – Favoritos de nicho y canciones raras

El algoritmo normaliza las señales de tracks/albums contra los máximos de tu colección para evitar sesgo hacia artistas prolíficos.

---

## ⚙️ Cómo Funciona

### Paso 1: Autenticación
El usuario inicia sesión vía OAuth2 PKCE con TIDAL. La capa `presentation` maneja el handshake:
1. Cliente solicita autorización en `/auth/login`
2. TIDAL retorna código de autorización
3. Servidor intercambia código por access token
4. Token se almacena de forma segura para llamadas a la API

### Paso 2: Sincronización de Colección
Una vez autenticado, el servicio de sincronización obtiene la colección del usuario:
- Obtiene todos los **tracks guardados** de la API de TIDAL
- Obtiene todos los **albums guardados** de la API de TIDAL
- Extrae metadatos de artistas de cada track/album
- Almacena datos raw en Postgres (usuarios, tracks, albums, artistas)

### Paso 3: Agregación en Redis
Mientras se sincronizan los datos, se actualizan contadores en tiempo real:
- **Contadores por artista**: `artist:{id}:track_count` y `artist:{id}:album_count`
- **Sets de artistas**: búsqueda rápida de qué artistas están en la colección
- Estas agregaciones permiten re-computaciones rápidas sin escanear toda la BD

### Paso 4: Scoring y Ranking
La capa `domain` computa scores de artistas usando la heurística:

```
artist_score = (track_count × 0.4) + (album_count × 0.6)
```

**Ejemplo:**
- Artista A: 50 tracks guardados, 10 albums → `(50 × 0.4) + (10 × 0.6) = 20 + 6 = 26 puntos`
- Artista B: 30 tracks guardados, 15 albums → `(30 × 0.4) + (15 × 0.6) = 12 + 9 = 21 puntos`

Los scores se **normalizan** contra los máximos de la colección:
```
normalized_score = (raw_score / max_score) × 100
```

Esto evita que artistas con conteos absolutos altos dominen injustamente el ranking.

### Paso 5: Asignación de Tiers
Los artistas se ordenan por score normalizado y se asignan a tiers:
- **Headliners**: Top 5-10% por score normalizado
- **Special Guests**: Siguiente 10-15%
- **Undercard**: Siguiente 20-30%
- **Deep Cuts**: Artistas restantes (tus favoritos de nicho)

Los umbrales son configurables y pueden ajustarse por usuario o región.

### Paso 6: Persistencia y Caché
- **Postgres** almacena la colección canónica del usuario (tracks, albums, artistas, relaciones)
- **Redis** mantiene contadores en tiempo real para re-computaciones rápidas
- **Invalidación por TTL** asegura que el caché se refresque cuando el usuario añade música nueva

---

## 🏗️ Arquitectura

```
src/
├── presentation/          # Servidor Express, handlers OAuth, flujo PKCE
├── domain/                # Lógica de negocio: scoring, generación de lineup
├── data/
│   ├── postgres/          # Schema de Prisma, migraciones, repositorios
│   └── redis/             # Contadores en tiempo real, agregación, caché
└── api/                   # Scripts POC para sincronización y generación de lineup
```

### Desglose de Capas

**Capa Presentation** (`src/presentation/`)
- Setup del servidor Express y middleware
- Handlers del flujo OAuth2 PKCE (`/auth/login`, `/auth/callback`)
- Validación de requests y formateo de responses
- Actualmente: servidor OAuth básico; roadmap incluye endpoints REST

**Capa Domain** (`src/domain/`)
- Algoritmo de scoring y lógica de asignación de tiers
- Ranking y normalización de artistas
- Definiciones de contratos de lineup
- Reglas de negocio y constantes (pesos, umbrales)
- **Sin dependencias** en las capas data o presentation (arquitectura limpia)

**Capa Data** (`src/data/`)
- **Postgres vía Prisma**: Schema, migraciones, repositorios de queries
  - Tablas: users, tracks, albums, artists, user_artists
  - Relaciones: user → tracks, user → albums, track/album → artists
- **Redis**: Contadores y agregación en tiempo real
  - Keys: `user:{id}:artist:{artist_id}:tracks`, `user:{id}:artist:{artist_id}:albums`
  - Incrementos atómicos para agregación rápida
  - Expiración por TTL para mantenerse en sync con Postgres

**Capa API** (`src/api/`)
- Script POC (`pruebas.ts`) demuestra flujo end-to-end
- Obtiene colección del usuario, computa lineup, registra resultados
- Evolucionará a servicios y endpoints REST limpios

### Diagrama de Flujo de Datos

```
Usuario (TIDAL)
    ↓
[OAuth2 PKCE] → Capa Presentation
    ↓
Access Token
    ↓
TIDAL API ← Servicio de Sync (Domain)
    ↓
Tracks & Albums & Artists
    ↓
Postgres + Redis (Capa Data)
    ↓
Motor de Scoring (Domain)
    ↓
Tiers de Lineup
    ↓
[JSON Response]
```

---

## 🔧 Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| **Runtime** | Bun |
| **Servidor** | Express |
| **Base de Datos** | Postgres + Prisma |
| **Caché** | Redis (local / Upstash) |
| **Auth** | TIDAL OAuth2 PKCE |
| **Lenguaje** | TypeScript |

---

## Conceptos Clave

### Heurística de Scoring
```
artist_score = (track_signal × 0.4) + (album_signal × 0.6)
```

**Razonamiento:**
- Tracks indican *escucha activa* (favoritos inmediatos)
- Albums indican *interés sostenido* (fans comprometidos)
- Split 40/60 pondera más la lealtad de album que el guardado casual de tracks
- Configurable: ajusta pesos por región o preferencia del usuario

### Normalización
Los scores raw se normalizan para evitar que outliers dominen:
```
normalized_score = raw_score / max_artist_score × 100
```

Esto asegura que el artista con score más alto siempre obtenga 100%, y otros escalen proporcionalmente.

### Agregación en Tiempo Real
Los contadores de Redis habilitan re-computaciones rápidas:
- Usuario guarda un nuevo track → se incrementa contador Redis para ese artista
- Servicio de sync consulta Redis en lugar de escanear Postgres
- TTL del caché asegura consistencia eventual con la BD

---

## ⚙️ Configuración de Entorno

Crea `.env` basado en `.env.example`:

```bash
# App
NODE_ENV=development
PORT=3000

# TIDAL OAuth
TIDAL_CLIENT_ID=your_client_id
TIDAL_CLIENT_SECRET=your_client_secret
TIDAL_REDIRECT_URI=http://localhost:3000/auth/callback

# Base de Datos
DATABASE_URL=postgresql://user:password@localhost:5432/tidalfest

# Redis
REDIS_LOCAL=redis://localhost:6379  # Desarrollo
# O
REDIS_URL=...                        # Producción
REDIS_TOKEN=...                      # Producción

# Token POC (temporal, para testing)
acces_token=your_tidal_access_token
```

---

## 📚 Referencias

- [TIDAL Developer Docs](https://developer.tidal.com/)
- [OAuth2 PKCE Flow](https://tools.ietf.org/html/rfc7636)
- [Prisma ORM](https://www.prisma.io/)
- [Bun Runtime](https://bun.sh/)

---

**Status**: En refactorización activa hacia arquitectura de producción. Espera iteraciones rápidas.