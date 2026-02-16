# Admin App (Monorepo)

This repository is structured as a simple monorepo with:
- `apps/api` — Node.js + Express + MongoDB API (TypeScript)
- `apps/web` — React admin UI (Vite)

## Quick start

### 1) Install deps
From repo root:

```bash
npm install
```

### 2) Run API + Web (dev)
```bash
npm run dev
```

### 3) Run only API / Web
```bash
npm run dev:api
npm run dev:web
```

### 4) Seed database (API)
```bash
npm run seed
```

## Environment variables
Copy and edit:

```bash
cp .env.example apps/api/.env
```

(If your web app needs env vars, create `apps/web/.env` as well.)
