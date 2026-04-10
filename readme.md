# TaskFlow

A minimal but production-ready task management system. Users can register, log in, create projects, add tasks, and assign them to team members.

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, TypeORM, PostgreSQL
- **Frontend**: React, TypeScript, MUI (Material UI), React Query, React Router
- **Infrastructure**: Docker, docker-compose, nginx

---

## Architecture Decisions

### Backend

- **Express + TypeScript** over Go — assignment permits any language; TypeScript enables full-stack type sharing and faster iteration.
- **TypeORM with migrations only** (`synchronize: false`) — satisfies the "no ORM magic" requirement while giving a clean entity model and migration runner. Entities define the schema; migrations are the source of truth.
- **Layered architecture** (Route → Validator → Auth Middleware → Controller → Service → Repository) — keeps each layer single-responsibility. Authorization logic lives in services (resource-level checks), not middleware (which can't know resource ownership without a DB call).
- **Custom `AppError` hierarchy** — consistent JSON error shape across all endpoints without duplicating status codes.
- **`password` column has `select: false`** — prevents the hash from leaking into any query result unless explicitly opted in.
- **`due_date` as PostgreSQL `date`** — avoids timezone drift; tasks are date-bound, not time-bound.

### Frontend

- **React Query for server state** — handles caching, background refetch, loading/error states, and optimistic updates natively. No Redux needed.
- **Context + useReducer for auth state** — stable, small, reads from `localStorage` on init so auth persists across page refreshes.
- **Optimistic UI for task status** — React Query `onMutate` snapshots state and applies the update immediately; `onError` rolls back if the server rejects.
- **MUI ThemeProvider** wraps the entire app — `CssBaseline` applies dark/light background globally; `buildTheme(mode)` factory keeps theme creation pure.

### Infrastructure

- **Migrations run on container start** — simplest path to zero-config `docker compose up`. Not recommended for production (use a separate init container or CI step).
- **Seed is idempotent** — uses `ON CONFLICT DO NOTHING` so re-running doesn't wipe existing data.
- **VITE_API_URL baked at build time** — Vite embeds env vars at build. The value `http://localhost:3000` is correct because the **browser** (on the host) makes API calls, not the container.

### What I intentionally left out
- Refresh tokens — 24h JWT is sufficient for the assignment scope.
- Role-based access control — ownership checks per resource are simpler and sufficient.
- WebSocket/SSE real-time — would require a pub/sub layer (Redis) that's outside scope.

---

## Running Locally

**Requirements**: Docker and Docker Compose only.

```bash
git clone https://github.com/your-name/taskflow
cd taskflow
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

---

## Running Migrations

Migrations run automatically on backend container start. To run manually:

```bash
cd backend
npm install
npx ts-node src/seed/runMigrations.ts
```

---

## Test Credentials

Seeded automatically on first `docker compose up`:

```
Email:    test@example.com
Password: password123
```

---

## API Reference

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register — body: `{ name, email, password }` → `{ token, user }` |
| POST | `/auth/login` | Login — body: `{ email, password }` → `{ token, user }` |

### Projects

All endpoints require `Authorization: Bearer <token>`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/projects` | List projects you own or have tasks assigned in |
| POST | `/projects` | Create project — body: `{ name, description? }` |
| GET | `/projects/:id` | Project details + tasks |
| PATCH | `/projects/:id` | Update name/description (owner only) |
| DELETE | `/projects/:id` | Delete project + all tasks (owner only) |
| GET | `/projects/:id/stats` | Task counts by status and assignee |

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/projects/:id/tasks` | List tasks — supports `?status=`, `?assignee=`, `?page=`, `?limit=` |
| POST | `/projects/:id/tasks` | Create task |
| PATCH | `/tasks/:id` | Update task fields |
| DELETE | `/tasks/:id` | Delete task (project owner or task creator) |

### Error Responses

```json
// 400
{ "error": "validation failed", "fields": { "email": "is required" } }

// 401
{ "error": "unauthorized" }

// 403
{ "error": "forbidden" }

// 404
{ "error": "not found" }
```

---

## What You'd Do With More Time

- **Refresh tokens** — store refresh tokens in an httpOnly cookie; rotate on use.
- **Pagination on projects list** — currently returns all projects; add `?page=&limit=` like tasks.
- **WebSocket real-time** — Redis pub/sub + Socket.io for live task updates across users.
- **Drag-and-drop** — `@dnd-kit` for Kanban-style status column reordering.
- **CI/CD pipeline** — GitHub Actions: lint → test → build → push Docker image.
- **Proper production migration strategy** — run migrations in a separate init container, not inline with app start.
- **Rate limiting** — express-rate-limit on auth endpoints to prevent brute force.
- **E2E tests** — Playwright for full browser-based flows.
