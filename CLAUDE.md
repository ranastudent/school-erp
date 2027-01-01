# CLAUDE.md — frontend working rules

This repo is the Next.js UI. The API (data, auth, rules, database) is [`ranastudent/school-erp-backend`](https://github.com/ranastudent/school-erp-backend).
A feature normally needs both: build and ship the endpoint in the backend first (with its tests), then the UI here.

## Branches and delivery
- Commit and push ONLY to `dev`. CI promotes a passing commit to `main`; Render (`school-erp-frontend`) auto-deploys `main`.
- Never push to `main` yourself, never force-push.
- Done = lint, typecheck, unit, build and e2e pass locally; CI green; `main` at the commit;
  live `/api/health` shows that commit in `version` and `backend.db` = `up`.

## Conventions
- UI text goes in `src/lib/i18n.ts` in both Bangla (default) and English — never hardcode it in a component. Server components: `getT()` from `@/lib/i18n-server`; client components: `useT()`. Code and comments in English.
- No database access here. All data comes from the API through `src/lib/api.ts` / `apiGet()` in `src/lib/auth.ts`.
  Add every new response shape to `src/lib/types.ts`, and the matching route to `tests/e2e/mock-api.mjs`
  so e2e tests cover the page.
- Every dashboard page starts with `requireRole(...)`. This is for routing only: the backend enforces access.
- Keep `src/lib/rbac.ts` in step with the backend's copy (roles, ROLE_HOME, path rules).
- Never expose the token to client components; fetch on the server.

## Environment
`API_URL` (backend base URL), `AUTH_SECRET` (same value as the backend). See `.env.example`.

## Commits
- Commits are authored as the repository owner. Do not add `Co-Authored-By`, `Claude-Session`, "Generated with Claude Code"
  or any other AI attribution line to commit messages or pull request descriptions.
