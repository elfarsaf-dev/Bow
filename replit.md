# replit.md

## Overview

This is a **WhatsApp Bot Dashboard** — a full-stack web application that connects to WhatsApp via the Baileys library, allowing users to manage a WhatsApp bot through a web-based admin panel. The dashboard displays bot connection status (including QR code scanning for authentication), lets admins send messages to WhatsApp numbers, and manage users with premium status tracking and download counts.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Monorepo Structure

The project follows a three-folder monorepo pattern:

- **`client/`** — React frontend (SPA)
- **`server/`** — Express.js backend (API + static serving)
- **`shared/`** — Shared types, schemas, and route definitions used by both client and server

### Frontend (client/)

- **Framework**: React 18 with TypeScript
- **Bundler**: Vite (configured in `vite.config.ts`)
- **Routing**: Wouter (lightweight client-side router) — single page at `/` (Dashboard)
- **State/Data Fetching**: TanStack React Query for server state management
- **UI Components**: shadcn/ui (new-york style) with Radix UI primitives, Tailwind CSS for styling
- **Animations**: Framer Motion for page transitions and UI state changes
- **Icons**: Lucide React
- **Theming**: WhatsApp-inspired green color scheme with CSS variables, supports dark mode. Fonts: Outfit (display) and Inter (body)
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend (server/)

- **Framework**: Express.js running on Node.js with TypeScript (executed via `tsx`)
- **HTTP Server**: Node's `createServer` wrapping Express (needed for Vite HMR in dev)
- **API Pattern**: REST endpoints under `/api/` prefix. Route definitions with Zod validation schemas are shared via `shared/routes.ts`
- **Key Endpoints**:
  - `GET /api/bot/status` — Bot connection state and QR code
  - `POST /api/bot/send` — Send a WhatsApp message
  - `POST /api/bot/logout` — Disconnect the bot
  - `GET /api/users` — List all tracked users
  - `PATCH /api/users/:id` — Update user (e.g., toggle premium)
- **Dev Mode**: Vite middleware serves the frontend with HMR (`server/vite.ts`)
- **Production**: Static files served from `dist/public` (`server/static.ts`)

### WhatsApp Integration (server/whatsapp.ts)

- **Library**: `@whiskeysockets/baileys` — unofficial WhatsApp Web API
- **Authentication**: Multi-file auth state stored in `auth_info_baileys/` directory on disk
- **QR Code**: Generated as data URL using the `qrcode` library, served to the frontend for scanning
- **Connection Management**: Auto-reconnects on disconnection unless explicitly logged out
- **Bot starts automatically** when the server starts (called in `registerRoutes`)

### Database

- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Driver**: `pg` (node-postgres) with connection pooling
- **Schema** (`shared/schema.ts`):
  - `users` table: `id` (serial PK), `whatsapp_id` (unique text), `is_premium` (boolean), `download_count` (integer)
- **Migrations**: Drizzle Kit with `drizzle-kit push` for schema sync
- **Connection**: Requires `DATABASE_URL` environment variable
- **Storage Layer**: `server/storage.ts` provides a `DatabaseStorage` class implementing `IStorage` interface for all DB operations

### Build System

- **Dev**: `tsx server/index.ts` with Vite dev middleware
- **Build**: Custom `script/build.ts` — runs Vite build for client, then esbuild for server bundling (with selective dependency bundling for faster cold starts)
- **Output**: `dist/` directory with `dist/public/` for static assets and `dist/index.cjs` for server

### Validation

- **Zod** schemas are defined in `shared/schema.ts` and `shared/routes.ts`
- **drizzle-zod** generates insert/select schemas from the Drizzle table definitions
- Server validates request bodies using Zod before processing

## External Dependencies

### Required Services

| Service | Purpose | Configuration |
|---------|---------|---------------|
| **PostgreSQL** | Primary database for user data | `DATABASE_URL` environment variable |
| **WhatsApp Web** | Bot connects via Baileys library | Auth state stored in `auth_info_baileys/` directory |

### Key NPM Packages

| Package | Purpose |
|---------|---------|
| `@whiskeysockets/baileys` | WhatsApp Web protocol implementation |
| `qrcode` | QR code generation for WhatsApp pairing |
| `drizzle-orm` + `drizzle-kit` | Database ORM and migration tooling |
| `express` | HTTP server framework |
| `@tanstack/react-query` | Client-side data fetching and caching |
| `zod` | Runtime schema validation (shared between client/server) |
| `framer-motion` | Frontend animations |
| `wouter` | Client-side routing |
| `shadcn/ui` + Radix UI | Component library |

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `NODE_ENV` | No | Set to `production` for prod builds |