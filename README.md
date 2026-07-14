# Helloprfromnts — DOKKEAWGAMES2027 Photo Gallery

Event photo-sharing platform for **DOKKEAWGAMES2027**, the Narathiwat School sports day ("color games").
Visitors browse team albums and find photos of themselves with **face search** — upload a selfie and
the site returns every photo you appear in, across all albums. No account needed to browse or search.

> The frontend is being implemented separately. This repo currently contains the backend API,
> the face-recognition service, and local infrastructure. The design source of truth is the
> "Helloprfromnts Design System" Claude Design project (from the `helloprfromnts` Figma file).

## Architecture

```
┌──────────────┐     REST/JSON      ┌───────────────────┐  HTTP   ┌──────────────────────┐
│   Frontend   │ ─────────────────► │  api/ (Spring     │ ──────► │ face-service/        │
│ (coming)     │                    │  Boot + Kotlin)   │         │ (FastAPI+InsightFace)│
└──────────────┘                    └───────┬───────────┘         └──────────────────────┘
                                            │
                       ┌────────────────────┼──────────────────────┐
                       ▼                    ▼                      ▼
                 PostgreSQL 16          MinIO / S3              Redis
                 + pgvector          (photo storage)
```

| Component | Stack | Purpose |
|---|---|---|
| `api/` | Spring Boot 3.5, Kotlin, Gradle | Auth, albums, photo uploads, face search API |
| `face-service/` | FastAPI, InsightFace `buffalo_l`, ONNX Runtime (CPU) | Face detection + 512-d embeddings + quality signals |
| `docker-compose.yml` | Postgres+pgvector, Redis, MinIO, face-service | Local dev infrastructure |

## Features

- **Face search, public** — `POST /api/search/face` accepts 1–3 selfies (multiple angles are averaged
  into a steadier query vector), matches against the whole library via pgvector cosine similarity.
- **Quality signals** — every indexed face carries flags computed by the face service:
  `blurry` (Laplacian variance on the face crop only — background bokeh never triggers it),
  `extreme_angle` (yaw from landmarks), `mask_suspected` (heuristic). Surfaced as warnings on photos
  and on search queries.
- **Shared public gallery** — anyone can browse albums/photos and face-search without an account.
  Creating albums, uploading and deleting require a signed-in account (any account, one shared library).
- **Team albums** — each album has a gradient color pair (`colorFrom`/`colorTo`) for the four teams:
  Purple, Green, Yellow, Tangelo.
- **Direct-to-S3 uploads** — the API issues presigned PUT URLs; clients upload straight to storage,
  then confirm. Face extraction runs async after confirm (photo status: `PENDING → UPLOADED →
  PROCESSING → READY`).
- **Auth** — JWT (access + refresh), register with email + username, log in with either
  (`identifier` field). BCrypt password hashing.
- **CPU-only face recognition** — no GPU required anywhere; InsightFace `buffalo_l` runs on
  ONNX Runtime CPU.

## Getting started

Prerequisites: Docker Desktop, JDK 21 (see note below), and photos are expected pre-resized to
~2048px long edge by the uploader.

```bash
# 1. Infrastructure: Postgres+pgvector, Redis, MinIO (bucket auto-created), face-service
docker compose up -d

# 2. Backend API (http://localhost:8080)
cd api
./gradlew bootRun
```

First `docker compose up` builds the face-service image and downloads the InsightFace model
(~280 MB) on first start — give it a couple of minutes.

### JDK note

`api/gradle.properties` pins `org.gradle.java.home` to a local JDK 21 path. The Kotlin Gradle
plugin (1.9.x) cannot run on very new JDKs (25/26) — point that property at any JDK 21 install
on your machine.

### Configuration

All settings live in `api/src/main/resources/application.yml` with local-dev defaults
(local MinIO, local Postgres). Override via environment variables for production:

| Variable | Meaning |
|---|---|
| `DB_HOST` `DB_PORT` `DB_NAME` `DB_USER` `DB_PASSWORD` | PostgreSQL (needs `pgvector` extension) |
| `STORAGE_ENDPOINT` `STORAGE_BUCKET` `STORAGE_ACCESS_KEY` `STORAGE_SECRET_KEY` `STORAGE_PUBLIC_BASE_URL` | S3-compatible storage (AWS S3 / Cloudflare R2 / MinIO) |
| `JWT_SECRET` | HMAC secret for tokens (set a real one in production) |
| `FACE_SERVICE_URL` | Face service base URL (default `http://localhost:8000`) |
| `REDIS_HOST` `REDIS_PORT` | Redis |

Face service tuning (env vars on the container): `FACE_MODEL_PACK` (default `buffalo_l`;
`buffalo_s` is ~5x faster and less accurate), `FACE_DET_SIZE` (default `640`).

## API overview

Public (no auth):

| Endpoint | Description |
|---|---|
| `GET /api/albums` | List all albums (title, colors, cover, photo count) |
| `GET /api/albums/{id}` | One album |
| `GET /api/albums/{id}/photos` | Photos in an album (with `qualityWarnings`) |
| `GET /api/photos/random?limit=N` | Random ready photos (home slideshow) |
| `POST /api/search/face` | multipart `selfies` (1+ files) → `{results:[{photoId, albumId, photoUrl, confidence}], queryWarnings}` |
| `POST /api/effects/glass` | multipart `image` + `x`,`y`,`width`,`height`,`radius` → PNG with a Figma-style refractive glass slab (per-channel Snell refraction / chromatic aberration) composited server-side |
| `POST /api/auth/register` / `POST /api/auth/login` | Register / login (`identifier` = username or email) |

Authenticated (Bearer token):

| Endpoint | Description |
|---|---|
| `POST /api/albums` | Create album (`title`, optional `colorFrom`/`colorTo` hex) |
| `PUT /api/albums/{id}` / `DELETE /api/albums/{id}` | Update / delete album |
| `POST /api/albums/{id}/photos/presign` | Get presigned S3 PUT URL (`fileName`, `contentType`, `width`, `height`, `byteSize`) |
| `POST /api/albums/{id}/photos/{photoId}/confirm` | Confirm upload; triggers async face indexing |
| `DELETE /api/albums/{id}/photos/{photoId}` | Delete photo (storage + embeddings) |
| `GET /api/auth/me` | Current user |

## Database

Flyway migrations in `api/src/main/resources/db/migration/`:

- **V1** — `users`, `albums`, `photos`, `face_embeddings` (`vector(512)` + ivfflat cosine index)
- **V2** — per-face quality columns (blur score, yaw, mask-suspected, detection score)
- **V3** — unique `username` on users (backfilled from email local part)
- **V4** — album team colors `color_from` / `color_to`

## Design

UI design lives in the `helloprfromnts` Figma file and the "Helloprfromnts Design System"
Claude Design project (tokens, components, the SA Xmas Mood handwritten font, and the
liquid-glass Home screens). The frontend implementation should port that design literally.
