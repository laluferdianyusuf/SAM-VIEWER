# SAM Amman

Platform monitoring kecepatan dan pengumpulan data dari perangkat SAM (Raspberry Pi), terdiri dari:

| Komponen | Stack | Port default |
|----------|-------|--------------|
| `backend/` | Node.js, **TypeScript**, Express, **Prisma**, PostgreSQL | 2090 (API), 2091 (Socket.IO) |
| `frontend/` | Electron + React + TanStack Query | 5123 (dev Vite) |
| `website/` | React + Vite + TanStack Query | 5173 (dev) |

---

## Prasyarat

- Node.js 20+
- PostgreSQL 16+
- npm

Untuk Docker: Docker Desktop / Docker Engine + Docker Compose v2.

---

## Setup lokal (tanpa Docker)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Isi DB_*, JWT_SECRET, ADMIN_INITIAL_PASSWORD (min 8 karakter)
npm install
npm run build
npm run migrate:dev   # first time: create schema
npm run seed          # admin user (sekali)
npm run dev
```

Health check:

- Liveness: `GET http://localhost:2090/health`
- Readiness (DB): `GET http://localhost:2090/health/ready`
- **Swagger UI:** http://localhost:2090/api-docs
- **OpenAPI JSON:** http://localhost:2090/api-docs.json

Dokumentasi lengkap backend: [`backend/README.md`](backend/README.md)

### 2. Website

```bash
cd website
cp .env.example .env
npm install
npm run dev
```

### 3. Electron desktop

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Pastikan `VITE_API_URL` di `frontend/.env` dan `website/.env` mengarah ke backend (`http://localhost:2090`).

---

## Docker (production-like)

### Quick start

```bash
# Dari root project
cp backend/.env.docker.example backend/.env
# Edit backend/.env — ganti JWT_SECRET, DB_PASS, ADMIN_INITIAL_PASSWORD

npm run docker:up
npm run docker:seed   # seed admin (sekali, setelah container healthy)
```

| Service | URL |
|---------|-----|
| API | http://localhost:2090 |
| Website (nginx) | http://localhost:8080 |
| PostgreSQL | localhost:5432 |

Stop:

```bash
npm run docker:down
```

### Arsitektur container

```mermaid
flowchart LR
  Browser --> Website[website:80]
  Browser --> API[backend:2090]
  API --> DB[(postgres:5432)]
  API --> Videos[(volume backend_videos)]
```

Backend entrypoint otomatis:

1. Menunggu PostgreSQL siap
2. Menjalankan migrasi Sequelize
3. Menjalankan server Express + Socket.IO

---

## Environment variables

Lihat `backend/.env.example` untuk daftar lengkap.

| Variable | Wajib | Keterangan |
|----------|-------|------------|
| `JWT_SECRET` | Ya | Min 32 karakter random |
| `DB_*` | Ya | Koneksi PostgreSQL |
| `ADMIN_INITIAL_PASSWORD` | Seed | Min 8 karakter, untuk user admin pertama |
| `ALLOWED_ORIGINS` | Prod | Origin CORS (comma-separated) |
| `HOST` | Prod | `0.0.0.0` di Docker/server |
| `LOG_LEVEL` | Opsional | `debug` / `info` / `warn` / `error` |
| `VITE_API_URL` | FE/Web | URL backend untuk client |

---

## Scripts root

```bash
npm run dev:backend
npm run dev:website
npm run dev:frontend
npm run test:backend
npm run build:website
npm run build:frontend
npm run docker:up
npm run docker:down
```

---

## CI/CD

GitHub Actions (`.github/workflows/ci.yml`) menjalankan pada push/PR:

- **Backend** — unit test + HTTP smoke test
- **Backend integration** — migrasi + `/health/ready` dengan PostgreSQL service
- **Website** — `npm run build`
- **Electron frontend** — `npm run build` + `transpile:electron`

---

## Production checklist

- [ ] Ganti semua secret default (`JWT_SECRET`, `DB_PASS`, password admin)
- [ ] Set `NODE_ENV=production`, `HOST=0.0.0.0`, `LOG_LEVEL=info`
- [ ] Konfigurasi `ALLOWED_ORIGINS` hanya domain production
- [ ] Backup volume PostgreSQL & folder `backend/videos`
- [ ] Reverse proxy (nginx/Caddy) dengan TLS di depan API & website
- [ ] Monitor `/health` (liveness) dan `/health/ready` (readiness)
- [ ] Jangan commit `.env` atau `gcs-key.json`

---

## Testing

```bash
cd backend
npm test          # 19 tests — utils, validation, HTTP, OpenAPI
npm run typecheck # TypeScript check
npm run build     # compile to dist/
```

---

## Struktur API

| Prefix | Domain |
|--------|--------|
| `/api/v1` | Auth & users |
| `/api/v2` | Devices |
| `/api/v3` | Data |
| `/api/v4` | Raspberry Pi |
| `/api/v5` | Scheduler |
| `/api/v6`–`/v9` | Email, logs, location, user-device |

Autentikasi via **httpOnly JWT cookie** — semua client harus memakai `withCredentials: true`.
