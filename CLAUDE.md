# CLAUDE.md — working rules for this repo

## Branches and delivery
- Commit and push ONLY to `dev`. CI promotes a passing commit to `main`; Render auto-deploys `main`.
- Never push to `main` yourself, never force-push. One exception: a commit that changes `.github/workflows/*` cannot be promoted by CI (GitHub blocks it); after its CI run is green, push that exact SHA: `git push origin <sha>:main`.
- One roadmap phase (README "Roadmap") = one or more commits on `dev`. A phase is done only when:
  1. `npm run lint && npm run typecheck && npm test && npm run build` pass locally,
  2. new behaviour has unit tests (pure logic in `src/lib/*`) and Playwright tests (`tests/e2e/*.spec.ts`),
  3. the CI run for the pushed commit is green and `main` points at it,
  4. the live site shows the feature (`/api/health` returns the new commit in `version`).

## Code conventions
- UI text in Bangla; code, identifiers and comments in English.
- Every server page/action starts with `requireRole(...)` or `requirePermission(...)` from `src/lib/auth.ts`.
  Authorization is enforced on the server, never only in the UI. Add new permissions to `src/lib/rbac.ts` + unit tests.
- Students/guardians may only read their own (their children's) records: always filter by the session's user id.
- Teachers may only touch sections/subjects assigned to them (`SectionSubject.teacherId`, `Section.classTeacherId`).
- Money: store amounts as integer taka (`Int`), never floats. Dues are always computed
  (invoices − payments − waivers), never stored.
- Admit card / result / marksheet access must check dues on the server (phase 5).
- Write to `AuditLog` (via `audit()`) for logins, marks changes, result publish, payments, waivers.
- Schema changes: edit `prisma/schema.prisma`, then `npx prisma migrate dev --name <change>`; commit the migration.
- `prisma/seed.ts` must stay idempotent (upserts) — it runs on every deploy.
- Keep e2e tests independent of order; seed what they need.

## Environment
- `DATABASE_URL`, `AUTH_SECRET`, `SEED_DEMO_PASSWORD` — see `.env.example`.
- CI uses a throwaway Postgres service; no secrets needed in GitHub.
