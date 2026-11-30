# Pylott Frontend — Context for AI assistants and new developers

Pylott is a CRM + project-tracking platform with a client portal for professional-services firms
(immigration consultancies, legal, accounting), starting with agencies in Dubai/UAE. Think
"Pipedrive + Monday + client portal". This repo is the React web app (package name `pylot-client`).
The API is a separate repo: `~/pylott-backend` (GitHub `Jimicodes91/Pylott-Backend-Staging-private-`).

Product docs worth reading first: `PYLOTT_PROJECT_OVERVIEW.md` (technical), `PYLOTT_OVERVIEW_FOR_PM.md`
(non-technical), `PYLOT_PROJECT_DESIGN_SPEC.md`. Feature specs live in `.kiro/specs/<feature>/`
(requirements.md / design.md / tasks.md) — check the matching spec before changing a feature.

## Users and portals
- Firm side (SUPER_ADMIN = workspace owner, ADMIN, CONSULTANT): dashboard, projects, journeys, tasks,
  contacts, events, finance, admin panel.
- CLIENT: separate portal — home, journey, tasks, documents, ask-pylott, profile.
- System admin pages: `src/pages/sysadmin`.

## Stack
React 19 + TypeScript 5.7, Vite 6, Tailwind 3 + Radix/shadcn-style UI (`src/components/ui`),
TanStack React Query 5, react-hook-form + yup (and some zod), axios, react-router-dom 7,
@hello-pangea/dnd (drag-drop boards), Vitest + Testing Library + fast-check.

## Layout
```
src/main.tsx                 providers (React Query, Router, ErrorBoundary, toasts)
src/routes/app.tsx           role-based route table: { path, element, roles, layout }
src/routes/AppRoutes.tsx     public auth routes (login, register, reset, invites, onboarding)
src/routes/Index.tsx         filters app routes by session role, wraps in ProtectedRoute
src/services/api.service.ts  session cookies (user_session_token, user_session), secureRequest(), logout
src/lib/constants.ts         API endpoint paths, PAGES, enums like taskStatuses — single source of truth
src/hooks/<domain>/use-*.ts  one React Query hook per API call (queries + mutations)
src/pages/Home/...           firm-side pages; src/pages/client/... client portal
src/layouts/dashboard-layout lol.tsx = firm AccountLayout, client-layout.tsx = client portal layout
src/types/                   API/domain types
```

## Conventions
- New API call → endpoint in `lib/constants.ts` → hook in `src/hooks/<domain>/` → use in page.
- Use the shared status helpers/constants (`lib/status-formatting`, `taskStatuses`) — don't hardcode labels.
  Task statuses: `pending`, `in_progress`, `completed`. `is_visible_to_client` is 0/1.
- Role checks in the UI are cosmetic; real enforcement must exist in the backend.
- Tests sit next to the code: `*.test.tsx`, `*.property.test.tsx` (fast-check), `*.bug-N.test.tsx`.
- Commit style `feat(scope): ...` / `fix(scope): ...`; branch off `v1`, merge into `v1` (staging).
  Staging deploys from `v1` (Render; `vercel.json` also present).
- Env: `VITE_API_BASE_URL` (backend `/api/v1` base).

## Commands
```
npm run dev           # http://localhost:3000
npm run build         # tsc -b && vite build
npm run lint
npx vitest run        # there is no "test" script yet
```
Husky pre-commit runs lint:fix, lint-staged and a full build.

## Security notes
- Any user-written HTML (notes, comments, instructions) must go through `sanitizeHtml()` from
  `src/lib/sanitize-html.ts` (DOMPurify) before `dangerouslySetInnerHTML`.
- Role checks in `routes/app.tsx` only hide screens; the API enforces access.
- The session token lives in a JS-readable cookie (`user_session_token`); moving to an httpOnly
  cookie set by the API is a planned improvement.
- OTP codes are 6 digits everywhere.

## Known problems (Nov 2026 review)
- ESLint: ~200 errors, almost all `no-explicit-any`; the pre-commit hook (lint + full build) fails
  until they are cleaned up.
