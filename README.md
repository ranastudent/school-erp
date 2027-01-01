<div align="center">

# 🏫 School ERP — Frontend

**স্কুল ম্যানেজমেন্ট ইআরপি** · Public school website, role-based dashboards, AI assistant and Android app

[![CI](https://github.com/ranastudent/school-erp-frontend/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/ranastudent/school-erp-frontend/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Android](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)

</div>

## 🔗 Live links

| | Link |
| --- | --- |
| 🌐 **Website (frontend)** | https://school-erp-frontend-lvyo.onrender.com |
| ⚙️ **Backend API** | https://school-erp-backend-s5ix.onrender.com ([health](https://school-erp-backend-s5ix.onrender.com/api/health)) |
| 📱 **Android app (APK)** | [Download school-erp.apk](https://school-erp-frontend-lvyo.onrender.com/downloads/school-erp.apk) · v1.0.0 · Android 8.0+ |
| 🧩 **Backend repository** | [ranastudent/school-erp-backend](https://github.com/ranastudent/school-erp-backend) |

> The app runs on Render's free plan. After ~15 idle minutes the server sleeps; the first visit shows a wake-up
> screen for about a minute while it starts.

**Try it:** open the website → **ডেমো দেখুন / Try the demo** → pick a role on the login page. Demo accounts exist
for every role and are read-mostly (no payments, password changes or website edits).

## 📖 About

School ERP is an education management system for a Bangladeshi school, built so it can later serve colleges and
universities. One platform covers the public website, day-to-day academics, fees and results. It also enforces
the school's rules automatically. For example, a student with unpaid dues cannot see their admit card or result
until the dues are cleared.

This repository is the **web frontend and Android app**. Data, business rules and authentication live in the
[backend API](https://github.com/ranastudent/school-erp-backend).

## ✨ Features

### Available now
- **Public website:** school profile on the home page, available without login.
- **Secure login:** an httpOnly session cookie, with every role sent to its own dashboard.
- **Role-based dashboards:**

  | Role | Dashboard |
  | --- | --- |
  | Super admin | School overview and users by role |
  | Headmaster | School totals, and the teachers with their class-teacher duties |
  | Teacher | Subjects taught and the class they look after |
  | Accounts | Fee and student summary |
  | Student | Profile, class, section, roll and guardian |
  | Guardian | All their children in one place |
- **Class-teacher recognition:** a teacher assigned to a section is automatically treated as its class teacher.
- **AI support assistant (সহায়ক):** answers questions in Bangla, English or Banglish from live school data.
  - **Visitors** use it on the website.
  - **Students and guardians** can ask about their own dues, attendance and results.
  - **Questions it cannot answer** go to staff. The staff support inbox sends each question to the right person: headmaster, accounts, or class teacher.
- **Bangla / English switch and light / dark theme** on every page, remembered per device.
- **How-to-use video tour** on the home page, with Bangla and English voice-over.
- **Android app:** a native app that wraps the live site, with offline retry, back-button support, and a
  "Download for Android" button on the website.
- **Wake-up screen:** a friendly loading screen while the free-tier API starts.
- **Demo mode:** one-click demo login for every role, with a banner and safe read-only limits.

### Backend ready, screens in progress
The [backend API](https://github.com/ranastudent/school-erp-backend#endpoints) already provides these. The
matching pages are being built phase by phase:

| Phase | Module | Backend | Frontend screens |
| --- | --- | :---: | :---: |
| 1 | Login, roles, dashboards | ✅ | ✅ |
| 2 | Public website: about, teachers and qualifications, classes, notices, past results, admission, gallery, inquiry form; admin content management | ✅ | ⏳ |
| 3 | Class routine, teacher schedule, yearly academic calendar, attendance | ✅ | ⏳ |
| 4 | Fees: fee structure, invoices, payments, receipts, waivers, dues | ✅ | ⏳ |
| 5 | Exams and results: marks entry → class-teacher verification → headmaster publishes; GPA, admit card, marksheet; **automatic lock while dues are unpaid** | ✅ | ⏳ |
| 6 | Leave applications with headmaster approval, targeted notices, guardian portal, password change | ✅ | ⏳ |

## 🧱 Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, server components), React 19 |
| Language / styling | TypeScript 5, Tailwind CSS 4 |
| Auth | JWT from the backend in an httpOnly cookie, checked in `src/middleware.ts` (`jose`) |
| Validation | zod |
| Testing | Vitest (unit), Playwright (end-to-end, against a mock API or the real backend) |
| Android | Native Java WebView shell (`android/`), signed APK built by GitHub Actions |
| CI/CD | GitHub Actions → Render (auto-deploy) |

## 🏗️ Architecture

```
Browser / Android app
        │
        ▼
Next.js frontend (this repo, Render)  ──server-side fetch + Bearer token──▶  Express API (school-erp-backend, Render)
                                                                                    │
                                                                                    ▼
                                                                          PostgreSQL (Neon)
```

- The browser never sees the token: pages fetch from the API **on the server** (`src/lib/api.ts`).
- Middleware only routes users to pages their role can open. The backend enforces every permission again.

## 🚀 Getting started

**Requirements:** Node.js 22, a running [backend](https://github.com/ranastudent/school-erp-backend#run-locally).

```bash
git clone https://github.com/ranastudent/school-erp-frontend.git
cd school-erp-frontend
cp .env.example .env     # set API_URL and AUTH_SECRET (same value as the backend)
npm install
npm run dev              # http://localhost:3000
```

| Variable | Purpose |
| --- | --- |
| `API_URL` | Base URL of the backend API, e.g. `http://localhost:4000` |
| `AUTH_SECRET` | Same secret as the backend; used to verify the session token for routing |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) against `tests/e2e/mock-api.mjs` |
| `E2E_API_URL=http://localhost:4000 npm run test:e2e` | Same e2e suite against a real backend |

## 🔄 Development workflow

```
push to dev ──▶ GitHub Actions: lint · typecheck · unit · build · e2e ──▶ passes? ──▶ CI fast-forwards main ──▶ Render deploys
                                                                              └── fails ──▶ main stays unchanged
```

Broken code never reaches `main` or the live site. Never push to `main` directly.

## 📁 Project structure

```
src/
  app/            pages (public site, /login, /dashboard/<role>, /wake) and API routes
  components/     UI, assistant chat, language/theme switch, tutorial video, wake screen
  lib/            API client, auth, RBAC, i18n, types
  middleware.ts   session check and role routing
android/          native Android app (see android/README.md)
tests/            unit (Vitest) and e2e (Playwright) tests, mock API
```

## 🛠️ Developer notes

### AI support assistant (সহায়ক)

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

### Demo accounts

The login page lists the backend's public demo accounts (`GET /api/public/demo-accounts`): one per role, one shared
password, a one-click "ঢুকুন" button each (`src/app/login/DemoAccounts.tsx`); the home page links there ("ডেমো দেখুন").
Demo sessions carry `demo: true` and show a banner in the dashboard; the backend blocks risky writes for them
(`demo_read_only`).

### Wake screen (free Render API)

The free API sleeps after ~15 idle minutes. `src/middleware.ts` checks it (1.5 s) on `/`, `/login` and `/dashboard/*`
unless the `erp_awake` cookie (10 min, refreshed on every page) says it answered recently. If it is asleep the visitor
goes to `/wake?next=<page>`: a sleeping cartoon bear with a ringing alarm clock, a running timer ("about 1 minute") and
the reason. `src/components/wake/WakeScreen.tsx` polls `GET /api/wake` (pings `/api/health` and the AI assistant's
`/api/assistant/status`); when both answer the bear stands up and waves and the visitor is taken to the page with a
client-side navigation — no reload. The e2e mock has a `/__sleep?ms=` hook to test it.

### Language and theme

Every page has a বাং / EN switch and a light / dark switch (`src/components/prefs/Prefs.tsx`), remembered in the
`erp_lang` and `erp_theme` cookies. All UI text lives in `src/lib/i18n.ts` (Bangla default, English typed to the same
shape, so a missing translation fails the typecheck). Data from the API — names, notices, the assistant's answers —
is shown as the API sends it. Dark mode is the `dark` class on `<html>`, set before the first paint; with no saved
choice it follows the device. `globals.css` remaps the slate palette for the night theme.

### How-to-use video

The home page shows a ~1.8 min screen recording of the live site with the demo accounts, in two versions:
`public/videos/tutorial-bn.mp4` and `tutorial-en.mp4` (posters `tutorial-<lang>-poster.jpg`). In each, the site, the
captions and the voice-over (Gemini text-to-speech) are in that language. The player starts in the site's language;
"Video language: 🔊 বাংলা | 🔊 English" swaps the file and resumes at the same moment of the tour, using the segment
start times in `src/lib/tutorial.ts`. Re-record both (and update those times) when the main screens change.

### Android app

`android/` holds a small native Android shell around this site; the signed APK is served from
`public/downloads/school-erp.apk` and offered on the home page ("Download for Android", hidden inside the app).
Build steps and signing: `android/README.md`.


## 👤 Author

**Reduanul Islam** · [@ranastudent](https://github.com/ranastudent)
