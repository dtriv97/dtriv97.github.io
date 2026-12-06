# AGENTS.md

## Cursor Cloud specific instructions

This repo is a single-page React + TypeScript portfolio built with Vite (see `README.md` for the canonical command list). There is no monorepo, database, or auth — the only backend endpoint is the Vercel serverless contact form function (`api/contact.ts` → `lib/contactHandler.ts`), which sends email via Resend.

### Services

| Service | Command | Notes |
|---------|---------|-------|
| Vite dev server (SPA + contact API middleware) | `npm run dev` | Serves at `http://localhost:5173`. Includes a built-in dev middleware for `POST /api/contact` backed by `lib/contactHandler.ts`. |
| Vercel-parity API (optional) | `npm run dev:vercel` | Runs the real `api/contact.ts` serverless function via `vercel dev`. Only needed for production-parity API testing; requires the Vercel CLI. |

### Node version (non-obvious)

- The app targets Node 24 (`package.json` `engines`, `.nvmrc`).
- If you spawn a non-login shell and need Node 24 explicitly, run `nvm use 24`.

### Build, typecheck, and lint

- Typecheck all code (`src/`, `api/`, `lib/`, `vite.config.ts`): `npm run typecheck`
- Lint: `npm run lint` (ESLint 9 flat config in `eslint.config.js`)
- Build: `npm run build` (runs `npm run typecheck` then `vite build`, output `dist/`)
- Preview production build: `npm run preview`

### Notes

- `tsconfig.node.json` uses `NodeNext` module resolution for `api/`, `lib/`, and `vite.config.ts`, enforcing explicit `.js` extensions on relative ESM imports required by Vercel's Node.js ESM runtime.
- Contact form env vars (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`) are documented in `.env.example`.
