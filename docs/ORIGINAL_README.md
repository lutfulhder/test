# SecureHub Admin Panel

A full-stack admin panel built with **Node.js + Express + MongoDB + React**.

## Tech Stack

| Layer      | Tech                                     |
|------------|------------------------------------------|
| Backend    | Node.js, Express, TypeScript             |
| Database   | MongoDB + Mongoose                       |
| Validation | Zod                                      |
| Frontend   | React (JSX)                              |
| Icons      | Lucide React                             |
| Font       | DM Sans (Google Fonts)                   |

## Project Structure

```
admin-panel/
├── backend/
│   ├── src/
│   │   ├── index.ts          # Express server entry
│   │   ├── seed.ts           # DB seed script
│   │   ├── models/
│   │   │   ├── user.ts       # User schema (name, email, role, status, department, score)
│   │   │   ├── activity.ts   # Activity log schema
│   │   │   └── settings.ts   # Org settings schema (SSO, MFA, plan, etc.)
│   │   ├── routes/
│   │   │   ├── users.ts      # CRUD + filtering + pagination + stats aggregation
│   │   │   ├── activity.ts   # Activity feed
│   │   │   └── settings.ts   # Org settings read/update
│   │   └── middleware/
│   │       ├── validate.ts   # Zod validation middleware
│   │       └── errorHandler.ts
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    └── src/
        └── App.jsx           # Full React admin UI
```

## Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

### 1. Backend

```bash
cd backend
npm install
```

Edit `.env` if your MongoDB is not at `localhost:27017`:
```
PORT=4000
MONGODB_URI=mongodb://localhost:27017/admin-panel
```

Seed the database:
```bash
npm run seed
```

Start the dev server:
```bash
npm run dev
```

The API runs at `http://localhost:4000`.

### 2. Frontend

The `App.jsx` is a standalone React component. Drop it into any React project (Vite, Next.js, CRA):

```bash
# Example with Vite
npm create vite@latest frontend -- --template react
cd frontend
npm install lucide-react recharts
# Copy App.jsx into src/
npm run dev
```

## API Endpoints

| Method | Endpoint             | Description                        |
|--------|----------------------|------------------------------------|
| GET    | /api/health          | Health check                       |
| GET    | /api/users           | List users (filter, search, page)  |
| GET    | /api/users/stats     | Aggregated stats for dashboard     |
| GET    | /api/users/:id       | Get single user                    |
| POST   | /api/users           | Create user                        |
| PATCH  | /api/users/:id       | Update user                        |
| DELETE | /api/users/:id       | Delete user                        |
| GET    | /api/activity        | Recent activity feed               |
| GET    | /api/settings        | Get org settings                   |
| PATCH  | /api/settings        | Update org settings                |

### Query Parameters (GET /api/users)

| Param    | Example             | Description            |
|----------|---------------------|------------------------|
| page     | `?page=2`           | Page number (default 1)|
| limit    | `?limit=10`         | Items per page (max 100)|
| status   | `?status=active`    | Filter by status       |
| role     | `?role=admin`       | Filter by role         |
| search   | `?search=sarah`     | Search name or email   |
| sort     | `?sort=-trainingScore` | Sort field          |

## Features

- **Dashboard** — Live stats from MongoDB aggregation pipeline, department scores, activity feed
- **User Management** — Full CRUD, server-side filtering/search/pagination, inline edit/delete
- **Settings** — Toggle SSO, MFA, auto-enroll, notifications — persisted to MongoDB in real time
- **Validation** — Zod schemas on every write endpoint, with structured error responses
- **Activity Log** — Auto-logged on user create/delete and settings changes
- **Error Handling** — Centralized middleware for duplicate keys, invalid IDs, 404s
