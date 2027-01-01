# School ERP — Frontend (স্কুল ম্যানেজমেন্ট ইআরপি)

Web frontend for the School ERP: public website + role-based panels
(সুপার অ্যাডমিন, প্রধান শিক্ষক, শিক্ষক/ক্লাস টিচার, হিসাব শাখা, শিক্ষার্থী, অভিভাবক).

The data, auth and business rules live in the backend API:
[ranastudent/school-erp-backend](https://github.com/ranastudent/school-erp-backend).

- Stack: Next.js 15 (App Router) · TypeScript · Tailwind
- Talks to the API server-side only (`src/lib/api.ts`, base URL `API_URL`); response types in `src/lib/types.ts`.
- Login: the backend returns a JWT; the frontend stores it in an httpOnly cookie, verifies it with the
  shared `AUTH_SECRET` for routing (`src/middleware.ts`) and forwards it as a bearer token.
- Tests: Vitest (`tests/unit`) + Playwright (`tests/e2e`) against a mock API (`tests/e2e/mock-api.mjs`).
  Run the same e2e suite against a real backend with `E2E_API_URL=http://localhost:4000 npm run test:e2e`.

## AI support assistant (সহায়ক)

A floating chat (`src/components/assistant/ChatWidget.tsx`) on the public site, later also in every dashboard.
It posts to this app's own proxy `POST /api/assistant/{chat|inquiry|ticket|leave}` (`src/app/api/assistant/[action]/route.ts`),
which adds the httpOnly session token server-side and forwards to the backend (`/api/assistant/chat` when signed in,
`/api/assistant/public/chat` otherwise). Reply/card shapes: `src/lib/assistant.ts`. Forms in the chat (inquiry, ticket,
leave) are only sent when the user presses the button.

Signed in, the same widget sits in every dashboard (`src/app/dashboard/layout.tsx`, greetings in
`src/components/assistant/config.ts`). Guardians get a child picker (the backend re-checks ownership). Students and
guardians see their handed-over questions and replies on `/dashboard/{student|guardian}/support`.

Staff get an inbox of handed-over questions on `/dashboard/{admin|headmaster|teacher|accounts}/support`
(headmaster/admin: all, accountant: fee questions, class teacher: own sections) with reply and close.

Live smoke tests: `npx playwright test -c playwright.live.config.ts` (env `LIVE_URL`); signed-in checks use the public demo accounts.

## Demo accounts

The login page lists the backend's public demo accounts (`GET /api/public/demo-accounts`): one per role, one shared
password, a one-click "ঢুকুন" button each (`src/app/login/DemoAccounts.tsx`); the home page links there ("ডেমো দেখুন").
Demo sessions carry `demo: true` and show a banner in the dashboard; the backend blocks risky writes for them
(`demo_read_only`).

## Wake screen (free Render API)

The free API sleeps after ~15 idle minutes. `src/middleware.ts` checks it (1.5 s) on `/`, `/login` and `/dashboard/*`
unless the `erp_awake` cookie (10 min, refreshed on every page) says it answered recently. If it is asleep the visitor
goes to `/wake?next=<page>`: a sleeping cartoon bear with a ringing alarm clock, a running timer ("about 1 minute") and
the reason. `src/components/wake/WakeScreen.tsx` polls `GET /api/wake` (pings `/api/health` and the AI assistant's
`/api/assistant/status`); when both answer the bear stands up and waves and the visitor is taken to the page with a
client-side navigation — no reload. The e2e mock has a `/__sleep?ms=` hook to test it.

## Language and theme

Every page has a বাং / EN switch and a light / dark switch (`src/components/prefs/Prefs.tsx`), remembered in the
`erp_lang` and `erp_theme` cookies. All UI text lives in `src/lib/i18n.ts` (Bangla default, English typed to the same
shape, so a missing translation fails the typecheck). Data from the API — names, notices, the assistant's answers —
is shown as the API sends it. Dark mode is the `dark` class on `<html>`, set before the first paint; with no saved
choice it follows the device. `globals.css` remaps the slate palette for the night theme.

## How-to-use video

The home page shows a ~1.8 min screen recording of the live site with the demo accounts, in two versions:
`public/videos/tutorial-bn.mp4` and `tutorial-en.mp4` (posters `tutorial-<lang>-poster.jpg`). In each, the site, the
captions and the voice-over (Gemini text-to-speech) are in that language. The player starts in the site's language;
"Video language: 🔊 বাংলা | 🔊 English" swaps the file and resumes at the same moment of the tour, using the segment
start times in `src/lib/tutorial.ts`. Re-record both (and update those times) when the main screens change.

## Android app

`android/` holds a small native Android shell around this site; the signed APK is served from
`public/downloads/school-erp.apk` and offered on the home page ("Download for Android", hidden inside the app).
Build steps and signing: `android/README.md`.

## Workflow

Push to `dev` → GitHub Actions (lint, typecheck, unit, build, e2e) → on success CI fast-forwards
`main` → Render (`school-erp-frontend`) deploys `main`. Never push to `main` directly.

## Run locally

```bash
cp .env.example .env   # API_URL, AUTH_SECRET (same as backend)
npm install
npm run dev            # http://localhost:3000 (backend running on API_URL)
```

## Roadmap

1. ✅ Foundation: login, RBAC, role dashboards; split into frontend + backend repos
2. Public website: about, teachers, academics, past results, admission info, notices, gallery, inquiry form, CMS
3. Routine & attendance
4. Fees: structure, invoices, payments, dues, receipts
5. Exams & results: marks entry → class-teacher verify → headmaster publish; admit card/marksheet; **auto-lock when dues > 0**
6. Leave requests, approval inbox, notices, guardian portal
