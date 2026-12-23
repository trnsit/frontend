# Transit — Frontend

Next.js 16 frontend for **Transit**, a human-in-the-loop Post-Quantum Cryptography (PQC) discovery, audit, and single-file migration co-pilot.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript 5 (strict)
- Tailwind CSS v4 (custom dark Matte Crypto Lab tokens in `app/globals.css`)
- TanStack Query v5 (`lib/` API layer → `hooks/` query & mutation layer)
- `lucide-react` icons

## Features

- Auth flows: `/login`, `/signup`, `/login-success` (Google & GitHub OAuth), `/forgot-password`, `/reset-password`
- Silent single-flight access-token refresh on `401` using rotating `HttpOnly` refresh cookies (`lib/api.ts`) + cookie recovery on empty `localStorage` (`hooks/auth.ts`)
- `/repositories`: connect/remove GitHub repos, trigger scans, reopen past scans via `RepoScanHistory`
- `/scans/[scanId]`: live polling, All / Active / False Positive filtering, category-aware badges, sticky Migration Inspector, draft migration generation, branch push, and colorized unified `git diff`
- `/profile`: account details, server-side Sign Out, and Set / Update Password (`PasswordCard`)

## Current Limitations (v1.0)

- Migration plans are single-file drafts held in client memory (refreshing clears unsaved plans).
- As a human-in-the-loop co-pilot, asymmetric PQC drafts still require manual review of cross-file callers, key formats, and target-repo tests before merging.
- No automated frontend test suite or CI workflow yet.

## Setup & Run

1. Make sure the Transit backend stack (`http://localhost:8000`) and Ollama are running.
2. Create `frontend/.env.local`:
   ```env
   NEXT_PUBLIC_BASE_URL='http://localhost:8000/api/v1'
   ```
   *(Keep the hostname consistent with your backend OAuth redirect URIs—all `localhost` or all `127.0.0.1`—so `HttpOnly` refresh cookies match.)*
3. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000`.

## Scripts

- `npm run dev` — start local dev server
- `npm run build` — production build
- `npm run start` — run production build
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — `eslint`
