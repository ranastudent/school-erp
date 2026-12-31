# School ERP (স্কুল ম্যানেজমেন্ট ইআরপি)

একটি শিক্ষা প্রতিষ্ঠানের জন্য ERP: পাবলিক ওয়েবসাইট + রোলভিত্তিক প্যানেল
(সুপার অ্যাডমিন, প্রধান শিক্ষক, শিক্ষক/ক্লাস টিচার, হিসাব শাখা, শিক্ষার্থী, অভিভাবক)।

- Stack: Next.js 15 (App Router) · TypeScript · Tailwind · Prisma · PostgreSQL (Neon)
- Auth: username + password, bcrypt hash, signed JWT in an httpOnly cookie, RBAC in `src/lib/rbac.ts`
- Tests: Vitest (`tests/unit`) + Playwright (`tests/e2e`)
- Deploy: Render web service, auto-deploys `main`

## Workflow

1. Push work to the `dev` branch.
2. GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, unit tests, build and
   end-to-end tests against a fresh Postgres.
3. Only if everything passes, CI fast-forwards `main` to that commit.
4. Render deploys `main` automatically.

Never push to `main` directly.

## Run locally

```bash
cp .env.example .env   # fill DATABASE_URL, AUTH_SECRET, SEED_DEMO_PASSWORD
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Demo accounts (password = `SEED_DEMO_PASSWORD`): `admin`, `headmaster`, `accountant`,
`teacher1` (class teacher of Class 9-A), `teacher2`, `student1`, `student2`, `guardian1`.

## Roadmap

1. ✅ Foundation: schema, login, RBAC, role dashboards
2. Public website: about, teachers, academics, past results, admission info, notices, gallery, inquiry form, CMS
3. Routine & attendance
4. Fees: structure, invoices, payments, dues, receipts
5. Exams & results: marks entry → class-teacher verify → headmaster publish; admit card/marksheet; **auto-lock when dues > 0**
6. Leave requests, approval inbox, notices, guardian portal
