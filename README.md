# Together ♡

> **"Miles apart. Closer at heart."**  
> A cozy, romantic, and playful 1v1 social multiplayer gaming platform designed for long-distance couples, friends, and people who want to feel closer.

---

## 🌟 Product Overview

Together is built to help two people spend meaningful, playful quality time online despite geographical distance. 

### Key Characteristics:
- **100% Private 1v1 Multiplayer:** Exactly two players per room. No public matchmaking, no public lobbies, and no spectators in the initial release.
- **Unique Invitation Codes:** Rooms are secured with hard-to-guess invitation codes (e.g. `COZY-8924`).
- **Mutual Consent Connection:** Supports both standard friendships and optional mutual couple connections with anniversary counter and custom themes.
- **Authoritative Server Engine:** Backend validates all moves, dice rolls, turns, and outcomes. Browser is never trusted for game results.
- **Cozy Aesthetic:** Carefully styled with warm pastels (Soft Rose `#EBA7C5`, Lavender `#B8A7F5`, Warm Cream `#FFF8ED`, Sage Green `#9ACDB4`, Dark Text `#352D35`, Soft Background `#FFFAF7`).

---

## 🏗️ Architecture & Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | Next.js 15 / React 19 / TypeScript | Mobile-first, responsive, cozy UI |
| **Styling** | Tailwind CSS / Framer Motion / Lucide | Custom pastel palette, tactile micro-interactions |
| **State Management** | Redux Toolkit / RTK Query | Synchronized global client state and API queries |
| **Backend API** | NestJS / TypeScript | Modular monolith REST API & authoritative game logic |
| **Realtime** | Socket.IO | Synchronous turn actions, chat, emoji reactions, presence |
| **Database** | PostgreSQL + Prisma ORM | Relational models with JSONB game-state snapshots |
| **Monorepo** | Turborepo + pnpm workspaces | Unified multi-package orchestration |
| **Infrastructure** | Docker / Render / Vercel | Production-ready containerized & cloud services |

---

## 📁 Repository Structure

```
together-platform/
├── apps/
│   ├── web/                     # Next.js Frontend Application
│   │   ├── src/
│   │   │   ├── app/             # App Router pages and layout
│   │   │   ├── components/      # UI and landing page components
│   │   │   ├── features/        # Feature slices
│   │   │   ├── store/           # Redux Toolkit store and RTK Query
│   │   │   ├── services/        # Client API services
│   │   │   ├── hooks/           # Custom React hooks
│   │   │   ├── lib/             # Shared utilities (shadcn cn)
│   │   │   ├── types/           # Web-specific type definitions
│   │   │   └── utils/           # Utility helpers
│   │   └── package.json
│   │
│   └── api/                     # NestJS Backend API & Realtime Service
│       ├── src/
│       │   ├── common/          # Filters, interceptors, guards
│       │   ├── config/          # Environment configuration
│       │   ├── health/          # Health check controllers (/health, /health/db)
│       │   ├── auth/            # Milestone 2: Authentication
│       │   ├── users/           # User management
│       │   ├── profiles/        # Profile customization
│       │   ├── friendships/     # Milestone 3: Friends & Couples
│       │   ├── blocks/          # User blocking & safety
│       │   ├── notifications/   # System alerts & invites
│       │   ├── chat/            # Real-time room chat
│       │   ├── reactions/       # Live emoji burst events
│       │   ├── games/           # Authoritative Game Engines
│       │   │   ├── game-catalog/# Catalog definitions
│       │   │   ├── game-rooms/  # 1v1 Room manager
│       │   │   ├── game-sessions/# Active session state machines
│       │   │   ├── game-history/# Match history persistence
│       │   │   └── engines/     # Per-game authoritative engines
│       │   ├── realtime/        # Socket.IO gateway
│       │   └── prisma/          # Prisma database service & ping
│       ├── prisma/
│       │   └── schema.prisma    # Authoritative PostgreSQL schema
│       └── package.json
│
├── packages/
│   ├── shared/                  # Shared TypeScript contracts & game catalog
│   └── config/                  # Shared tsconfig and lint rules
│
├── infrastructure/
│   └── docker/
│       └── docker-compose.yml   # Local PostgreSQL service
│
├── package.json                 # Monorepo root
├── pnpm-workspace.yaml          # Workspace mapping
├── turbo.json                   # Turborepo task pipeline
├── .env.example                 # Root environment template
└── README.md
```

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js >= 20.0.0
- pnpm >= 9.0.0 (`npm install -g pnpm`)
- PostgreSQL 16+ or Docker

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd together-platform
pnpm install
```

### 2. Configure Environment Variables
Copy `.env.example` in root or respective apps:
```bash
# apps/api/.env
PORT=4000
NODE_ENV=development
API_PREFIX=/api/v1
CORS_ORIGIN=http://localhost:3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/together_db?schema=public"

# apps/web/.env.local
NEXT_PUBLIC_APP_NAME="Together ♡"
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

### 3. Start PostgreSQL Database
Using Docker Compose:
```bash
docker compose -f infrastructure/docker/docker-compose.yml up -d
```
Or start local PostgreSQL on port 5432.

### 4. Generate Prisma Client & Migrate
```bash
pnpm db:generate
pnpm db:push
```

### 5. Start Development Servers
Run frontend and backend simultaneously using Turborepo:
```bash
pnpm dev
```
- **Web App:** [http://localhost:3000](http://localhost:3000)
- **API Server:** [http://localhost:4000/api/v1](http://localhost:4000/api/v1)
- **API Health Check:** [http://localhost:4000/api/v1/health](http://localhost:4000/api/v1/health)
- **Database Health Check:** [http://localhost:4000/api/v1/health/db](http://localhost:4000/api/v1/health/db)
- **Swagger Documentation:** [http://localhost:4000/docs](http://localhost:4000/docs)

---

## 🌐 Production Deployment Architecture

### Frontend (Next.js) &rarr; Vercel
1. Link repository to Vercel.
2. Set Root Directory to `apps/web`.
3. Configure Environment Variables:
   - `NEXT_PUBLIC_API_URL`: `https://your-api.onrender.com/api/v1`
   - `NEXT_PUBLIC_SOCKET_URL`: `https://your-api.onrender.com`
4. Build Command: `pnpm build` (auto-detected via Turborepo).

### Backend (NestJS + Socket.IO) &rarr; Render Web Service
1. Create a persistent **Web Service** on Render.
   *(Note: Do NOT use serverless functions for Socket.IO gateway; a persistent Node web service is required).*
2. Connect Git repository.
3. Set Root Directory to `apps/api` (or root with monorepo build command).
4. Build Command: `pnpm install && pnpm db:generate && pnpm build`
5. Start Command: `pnpm start:prod` (or `node dist/main`)
6. Health Check Path: `/api/v1/health`
7. Environment Variables:
   - `PORT`: `4000` (or Render's assigned port)
   - `NODE_ENV`: `production`
   - `CORS_ORIGIN`: `https://your-app.vercel.app`
   - `DATABASE_URL`: Your Render PostgreSQL Internal/External URL
   - `JWT_SECRET`: High-entropy 64-character secret

### Database &rarr; Render PostgreSQL
1. Create a PostgreSQL instance on Render.
2. Copy the connection string to `DATABASE_URL`.
3. Run `pnpm db:push` or `prisma migrate deploy` to synchronize schema.

---

## 🎮 Games Roadmap
- [x] Architecture & Catalog Contract established
- [ ] Milestone 5: Guess the Number (1v1)
- [ ] Milestone 5: Word Chain Rally (1v1)
- [ ] Milestone 5: Cozy Chess (1v1)
- [ ] Milestone 5: Ludo (1v1)
- [ ] Milestone 5: Tambola Duel (2-Player synchronous ticket duel)
- [ ] Milestone 7: Bingo 1v1
- [ ] Milestone 7: Sequence Duel
- [ ] Milestone 7: Cozy Carrom

---

## 📄 License
MIT © Together Platform.
