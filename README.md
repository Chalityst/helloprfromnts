# Helloprfromnts — DOKKEAWGAMES2027 Photo Gallery

Event photo-sharing platform for **DOKKEAWGAMES2027**, the Narathiwat School sports day ("color games").
Visitors browse team albums and find photos of themselves with **face search** — upload a selfie and
the site returns every photo you appear in, across all albums. No account needed to browse or search.

> `web/` holds the Next.js frontend, currently static screens built from the design (not yet wired
> to the API). The design source of truth is the "Helloprfromnts Design System" Claude Design
> project (from the `helloprfromnts` Figma file).

## Architecture

```
┌──────────────┐     REST/JSON      ┌───────────────────┐  HTTP   ┌──────────────────────┐
│   Frontend   │ ─────────────────► │  api/ (Spring     │ ──────► │ face-service/        │
│ (web/)       │                    │  Boot + Kotlin)   │         │ (FastAPI+InsightFace)│
└──────────────┘                    └───────┬───────────┘         └──────────────────────┘
                                            │
                       ┌────────────────────┼──────────────────────┐
                       ▼                    ▼                      ▼
                 PostgreSQL 16          MinIO / S3              Redis
                 + pgvector         (or local disk)
```

| Component | Stack | Purpose |
|---|---|---|
| `api/` | Spring Boot 4.2, Kotlin 2.5, Gradle 9, JDK 27 | Auth, albums, photo uploads, face search API |
| `face-service/` | FastAPI, InsightFace `buffalo_l` models on ONNX Runtime (CPU) | Face detection + 512-d embeddings + quality signals |
| `pixi.toml` / `docker-compose.yml` | Postgres+pgvector, face-service (+ Redis, MinIO in Docker) | Local dev infrastructure, native or Docker |
| `web/` | Next.js 16, Bun | Frontend |

## Features

- **Face search, public** — `POST /api/search/face` accepts 1–3 selfies (multiple angles are averaged
  into a steadier query vector), matches against the whole library via pgvector cosine similarity.
  JPEG/PNG/WebP, 10 MB per selfie, rate-limited per client IP (`FACE_SEARCHES_PER_MINUTE`, default 10,
  counted in Redis).
- **Quality signals** — every indexed face carries flags computed by the face service:
  `blurry` (Laplacian variance on the face crop only — background bokeh never triggers it),
  `extreme_angle` (yaw from landmarks), `mask_suspected` (heuristic). Surfaced as warnings on photos
  and on search queries.
- **Shared public gallery** — anyone can browse albums/photos and face-search without an account.
  Creating albums, uploading and deleting require a signed-in account (any account, one shared library).
- **Team albums** — each album has a gradient color pair (`colorFrom`/`colorTo`) for the four teams:
  Purple, Green, Yellow, Tangelo.
- **Direct-to-S3 uploads** — the API issues presigned PUT URLs; clients upload straight to storage,
  then confirm. JPEG/PNG/WebP only, up to 30 MB (re-checked against the stored object on confirm).
  Face extraction runs async after confirm (photo status: `PENDING → UPLOADED → PROCESSING → READY`);
  only `UPLOADED`/`PROCESSING`/`READY` photos appear in public listings.
- **Accounts** — username-only (no email), and no public sign-up: admins create accounts from the
  dashboard's Accounts page. Each new account (and each password reset) gets a generated password,
  shown once, which the person replaces at first sign-in. Admins can disable accounts and switch
  roles; resets, password changes and disabling sign the account out everywhere. JWT (access +
  refresh), BCrypt hashing; requests without a valid access token get `401`.
- **First admin** — on a database with no admin, set `APP_BOOTSTRAP_ADMIN_PASSWORD` (and optionally
  `APP_BOOTSTRAP_ADMIN_USERNAME`, default `admin`) and the API creates one at startup.
- **CPU-only face recognition** — no GPU required anywhere; InsightFace `buffalo_l` runs on
  ONNX Runtime CPU.

## Getting started

Photos are expected pre-resized to ~2048px long edge by the uploader. Two ways to run the stack:
natively (no Docker; the default setup on the dev machine) or with Docker Compose.

### Running without Docker

Prerequisites: JDK 27 (see note below), [pixi](https://pixi.sh) (`winget install prefix-dev.pixi`),
[Bun](https://bun.sh) (`winget install Oven-sh.Bun`), and a Redis-compatible server on
`localhost:6379` — on Windows, [Memurai](https://www.memurai.com) or Microsoft Garnet. No admin
rights or C compiler needed: pixi installs PostgreSQL 16 + pgvector and the face service's Python
into `./.pixi` from conda-forge/PyPI.

```powershell
pixi install          # first time: Postgres, pgvector, Python + face-service deps
pixi run db-init      # first time: creates .local/pgdata (user/db/password: gallery) and starts it

# Each in its own terminal (or start them from the Claude app's preview: db, face-service, api, web):
pixi run db           # Postgres on :5432 (or `pixi run db-start` / `db-stop` to run it in the background)
pixi run face-service # :8001 - downloads the buffalo_l models (~280 MB) on first start
pixi run api          # :8080 - Spring profile "local"
cd web; bun run --bun dev   # :3000
```

The `local` Spring profile (`application-local.yml`) stores photos on disk in `.local/storage`
instead of MinIO: the API hands out short-lived signed upload URLs on itself
(`PUT /api/storage/upload/...`) and serves files from `/files/...`, so clients use the same
presign → PUT → confirm flow either way. Everything local lives in the git-ignored `.local/` and `.pixi/`.

conda-forge's Windows PostgreSQL has no `uuid-ossp` module, so `db-init` installs a SQL-only
stand-in that maps `uuid_generate_v4()` to the built-in `gen_random_uuid()`. Run `pixi run db-init`
again after anything recreates `.pixi/` (it only re-adds that stand-in to an existing cluster).

### Running with Docker

Prerequisites: Docker Desktop, JDK 27, Bun.

```bash
# 1. Infrastructure: Postgres+pgvector, Redis, MinIO (bucket auto-created), face-service
docker compose up -d

# 2. Backend API (http://localhost:8080)
cd api
./gradlew bootRun

# 3. Web app (http://localhost:3000)
cd web
bun install
bun run --bun dev
```

First `docker compose up` builds the face-service image and downloads the InsightFace model
(~280 MB) on first start — give it a couple of minutes.

### JDK note

The API builds and runs on JDK 27 (Gradle 9.9, Kotlin 2.5). `api/gradle.properties` pins
`org.gradle.java.home` to a local JDK 27 path — point it at your own install. The `gradlew`
launcher itself also needs `JAVA_HOME` set (or `java` on `PATH`); `pixi run api` sets it from
`gradle.properties` for you. Spring Boot 4.2 (Spring Framework 7, Hibernate 7, Jackson 3)
compiles to Java 27 bytecode.

### Face service models

The face service runs InsightFace's `buffalo_l` ONNX models (SCRFD detector + ArcFace recognizer)
directly on ONNX Runtime — it doesn't use the `insightface` Python package, which is source-only on
PyPI and needs a C/C++ compiler to install. `app/face_engine.py` ports the package's detection,
alignment and normalization steps, so embeddings match what the package produced. Models are
cached under `$INSIGHTFACE_HOME/models/` (`.local/insightface` when run through pixi).

### Configuration

All settings live in `api/src/main/resources/application.yml` with local-dev defaults
(local MinIO, local Postgres). Override via environment variables for production:

| Variable | Meaning |
|---|---|
| `DB_HOST` `DB_PORT` `DB_NAME` `DB_USER` `DB_PASSWORD` | PostgreSQL (needs `pgvector` extension) |
| `STORAGE_ENDPOINT` `STORAGE_BUCKET` `STORAGE_ACCESS_KEY` `STORAGE_SECRET_KEY` `STORAGE_PUBLIC_BASE_URL` | S3-compatible storage (AWS S3 / Cloudflare R2 / MinIO) |
| `SPRING_PROFILES_ACTIVE=local` | Disk storage instead of S3 (`STORAGE_LOCAL_DIR`, `API_BASE_URL`) — see "Running without Docker" |
| `FACE_SEARCHES_PER_MINUTE` | Face searches per client IP per minute (default 10; `0` disables) |
| `JWT_SECRET` | HMAC secret for tokens (set a real one in production) |
| `FACE_SERVICE_URL` | Face service base URL (default `http://localhost:8001`; 8000 is often taken by other dev tools) |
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
| `POST /api/search/face` | multipart `selfies` (1–3 files) → `{results:[{photoId, albumId, photoUrl, confidence}], queryWarnings}`, best match first |
| `POST /api/auth/login` | Sign in with `{username, password}` (usernames are case-insensitive) |
| `POST /api/auth/refresh` | `{refreshToken}` → new access + refresh tokens |
| `POST /api/albums/{id}/views` / `POST /api/photos/{id}/downloads` | Count a view / download (`204`; once per visitor per 30 / 10 minutes) |
| `GET /api/albums/{id}/stats` | `{views, downloads, faces}`; views and downloads as `{last7Days, previous7Days, allTime, daily[14]}` |

Authenticated (Bearer token):

| Endpoint | Description |
|---|---|
| `POST /api/albums` | Create album (`title`, optional `colorFrom`/`colorTo` hex) |
| `PUT /api/albums/{id}` / `DELETE /api/albums/{id}` | Update / delete album (**owner only**) |
| `POST /api/albums/{id}/members` / `DELETE /api/albums/{id}/members/{userId}` | Add a photographer to the album team (`{userId}`, owner only) / remove one (owner, or a member leaving) |
| `POST /api/albums/{id}/photos/presign` | Get presigned S3 PUT URL (`fileName`, `contentType`, `width`, `height`, `byteSize`); the PUT must send the same `Content-Type` |
| `POST /api/albums/{id}/photos/{photoId}/confirm` | Confirm upload (once; `409` if repeated); triggers async face indexing |
| `DELETE /api/albums/{id}/photos/{photoId}` | Delete photo (storage + embeddings) |
| `GET /api/auth/me` | Current user: `{id, username, displayName, role, mustChangePassword}` |
| `POST /api/auth/password` | Change your own password `{currentPassword, newPassword}`; returns fresh tokens |
| `GET /api/admin/users` | **Admin:** every account (role, disabled, must-change-password, created, last sign-in) |
| `POST /api/admin/users` | **Admin:** create `{username, displayName, role}` → `{account, password}` (generated, shown once) |
| `POST /api/admin/users/{id}/reset-password` | **Admin:** new generated password `{account, password}`; signs the account out |
| `PATCH /api/admin/users/{id}` | **Admin:** `{displayName?, role?, disabled?}` (not your own role/status; never the last admin) |
| `GET /api/users` | Active photographers: name, join date, owned / team albums, picture count |
| `GET /api/stats/overview` | The signed-in photographer's albums: totals, faces, views, downloads, face searches, plus `perAlbum` rows (pictures, faces, views and downloads per album) |
| `GET /api/audit?before&limit&albumId` | Audit log, newest first, paged by `nextBefore`: your actions, your account (logins, failed logins) and everything on albums you own or are on the team of. IPs only on your own rows |

Album roles: the **owner** edits, deletes and manages the team; **team members** upload and delete
pictures; everyone else is refused with `403` (and the refusal is audited).

## Database

Flyway migrations in `api/src/main/resources/db/migration/`:

- **V1** — `users`, `albums`, `photos`, `face_embeddings` (`vector(512)` + ivfflat cosine index)
- **V2** — per-face quality columns (blur score, yaw, mask-suspected, detection score)
- **V3** — unique `username` on users (backfilled from email local part)
- **V4** — album team colors `color_from` / `color_to`
- **V5** — case-insensitive unique email (`lower(email)` index; existing emails lowercased)
- **V6** — `album_members` (teams), `stat_events` (views, downloads, face searches), `audit_events`
- **V7** — `audit_events.album_owner_id`, so an owner keeps the history of an album after deleting it
- **V8** — username-only accounts: email dropped, case-insensitive usernames, `role`, `disabled`,
  `must_change_password`, `tokens_valid_after`, `last_login_at`; the `admin` account becomes admin

## Design

UI design lives in the `helloprfromnts` Figma file. The frontend is being reworked there and
will be implemented separately against this backend.
