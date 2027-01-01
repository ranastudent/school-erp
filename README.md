<div align="center">

# 🏫 School ERP — Frontend

**স্কুল ম্যানেজমেন্ট ইআরপি** · Public school website, role-based dashboards, online fee payment with SSLCommerz, an AI assistant and an Android app

[![CI](https://github.com/ranastudent/school-erp-frontend/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/ranastudent/school-erp-frontend/actions/workflows/ci.yml)
[![Android APK](https://github.com/ranastudent/school-erp-frontend/actions/workflows/android-apk.yml/badge.svg)](https://github.com/ranastudent/school-erp-frontend/actions/workflows/android-apk.yml)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Android](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)

**[🌐 Live website](https://school-erp-home.onrender.com)** ·
**[📱 Download the Android app](https://school-erp-frontend-lvyo.onrender.com/downloads/school-erp.apk)** ·
**[⚙️ Backend repository](https://github.com/ranastudent/school-erp-backend)**

<img src="docs/screenshots/home-dark-en-chat.jpg" alt="Home page in English, dark theme, with the AI assistant answering an admission question" width="860">

</div>

---

## 📑 Contents

- [Live links](#-live-links)
- [Try the demo](#-try-the-demo)
- [About the project](#-about-the-project)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [How it works](#%EF%B8%8F-how-it-works)
- [Design](#-design)
- [Tech stack](#-tech-stack)
- [Run it on your computer](#-run-it-on-your-computer)
- [Testing](#-testing)
- [Development workflow and deployment](#-development-workflow-and-deployment)
- [Android app](#-android-app)
- [Project structure](#-project-structure)
- [Developer notes](#%EF%B8%8F-developer-notes)

## 🔗 Live links

| | Link |
| --- | --- |
| ⚡ **Home page (instant)** | https://school-erp-home.onrender.com: static, never sleeps, wakes the app, API and AI in the background (`static-home/`) |
| 🌐 **Web app (this repo)** | https://school-erp-frontend-lvyo.onrender.com · [health](https://school-erp-frontend-lvyo.onrender.com/api/health) |
| 📱 **Android app (APK)** | [school-erp.apk](https://school-erp-frontend-lvyo.onrender.com/downloads/school-erp.apk) · v1.0.0 · Android 8.0+ · 13 KB |
| ⚙️ **Backend API** | https://school-erp-backend-s5ix.onrender.com · [health](https://school-erp-backend-s5ix.onrender.com/api/health) |
| 🧩 **Backend repository** | [ranastudent/school-erp-backend](https://github.com/ranastudent/school-erp-backend) |

> **Free hosting:** both services run on Render's free plan and sleep after ~15 idle minutes. The first visit
> shows a wake-up screen (a sleeping bear with an alarm clock) for about a minute, then the page opens by itself.

## 🎭 Try the demo

1. Open the [website](https://school-erp-frontend-lvyo.onrender.com) and press **ডেমো দেখুন / View demo**.
2. Pick a role on the login page and press **Enter**. No personal details are needed.

All demo accounts share the password **`demo1234`**:

| Username | Role | What to look at |
| --- | --- | --- |
| `demo.admin` | Super admin | Sees everything |
| `demo.headmaster` | Headmaster | Approvals, attendance, results, the support inbox |
| `demo.teacher` | Teacher | Class teacher of Class 8-A; questions from guardians |
| `demo.accountant` | Accounts | Collections and dues |
| `demo.student` | Student | Class 8-A, no dues, published result |
| `demo.guardian` | Guardian | Two children; one has unpaid dues, so that child's result is locked. **Pay it online (sandbox)** |

Demo accounts can look around, talk to the assistant and make a **sandbox** online payment. Staff-side payments,
password changes and website edits are turned off.

### 💳 Pay a fee online (SSLCommerz sandbox)

Online fee payment through **[SSLCommerz](https://www.sslcommerz.com/)**, Bangladesh's largest payment gateway, is
live on the demo. It runs in the SSLCommerz **sandbox**, so no real money moves.

1. Sign in as **অভিভাবক / Guardian** on the login page and open **ফি ও পেমেন্ট / Fees & payment**.
2. Sumaiya's January invoice is unpaid, so her admit card and result show 🔒. Press **৯০০ টাকা পরিশোধ করুন / Pay ৳900**.
3. The SSLCommerz checkout opens with bKash, Nagad, cards and internet banking. Use the test details SSLCommerz shows
   on its page.
4. You come back to the site with a receipt number. The due drops to ৳0 and the lock turns 🔓 straight away.
   Press cancel on the checkout instead and the site tells you the payment was cancelled.

How it stays safe:

- The browser's "success" is never trusted. The backend asks SSLCommerz's **validation API** to confirm the
  transaction id, the amount and the currency before it records anything.
- Each payment is recorded **exactly once**, whether the browser return or the gateway's IPN call arrives first.
- An amount larger than the due is refused, and the checkout link is only followed if it points to SSLCommerz.
- Payments made from a demo account are undone after 30 minutes, so the next visitor can try it too.

## 📖 About the project

School ERP is an education management system for a Bangladeshi school, designed so it can later serve colleges and
universities. One platform covers the public website, daily academics, fees, exams and results. It also enforces the
school's rules automatically: a student with unpaid dues cannot see their admit card or result until the dues are
cleared, and no staff member has to remember to lock it.

The system has two parts:

| Part | Repository | Responsibility |
| --- | --- | --- |
| **Frontend** | this repo | Website, login, dashboards, AI chat, language and theme, Android app |
| **Backend** | [school-erp-backend](https://github.com/ranastudent/school-erp-backend) | Database, authentication, permissions, every business rule, the AI assistant's logic |

The frontend holds no data and no business rules. It shows what the API returns and sends what the user does.

## ✨ Features

### For everyone
- 🌐 **Public website**: school profile, a how-to-use video and the Android app download, all without login.
- 🤖 **AI assistant (সহায়ক)**: a chat on every page. It understands Bangla, English and Banglish, and answers from the
  school's live data: admission, fees, holidays, exams, notices, contact. If it doesn't know, it offers a form that
  sends the question to the office.
- 🌗 **Light and dark theme**: switch with ☀️/🌙; the choice is remembered, and with no choice it follows the device.
- 🔤 **Bangla and English**: switch with **বাং | EN**. Every page, the assistant's answers and the video change language.
- 🎬 **Video tour**: a detailed step-by-step tour (about 3 min 25 s, now with admissions and online payment) with captions and a Bangla or English voice-over; switching keeps the place in the video.
- 📱 **Android app**: the same site as a phone app, with an offline retry page and back-button support.

### After login (role-based)

| Role | Dashboard | The assistant can tell them |
| --- | --- | --- |
| Super admin | School overview, users by role | Everything the headmaster can see |
| Headmaster | Students, teachers, sections, class-teacher duties | Pending approvals, today's attendance, collections, dues, new inquiries, open questions |
| Teacher | Subjects taught, the section they are class teacher of | Today's classes, attendance still to take, marks still to enter, approvals for their section |
| Accounts | Fee and student summary | Today's and this month's collection, largest dues, pending waivers |
| Student | Profile, class, section, roll, guardian | Own dues, attendance, routine, exams, admit card, result (locked while dues are unpaid) |
| Guardian | All their children | The same for each child, plus leave applications for a child |

- 🎫 **Support questions**: anything the assistant can't answer becomes a question for the right person. Fee questions
  go to accounts, study questions to the class teacher, and the headmaster sees everything. Replies appear on the
  asker's **Support** page.
- 👥 **Students and teachers** (admin and headmaster, **শিক্ষার্থী ও শিক্ষক**): enrol a student into a section with
  their guardian (a guardian already on file is matched by phone, so siblings share one account), **import a whole
  class list from Excel/CSV** with a row-by-row check before anything is saved, add and deactivate teachers, issue a
  new password, and promote a section into the next academic year in roll order. Every new account gets a one-time
  password, shown once with download and print buttons, and must set its own password at first sign-in.
- 💳 **Online fee payment** (students and guardians, **ফি ও পেমেন্ট**): every invoice with its due and the admit-card/result
  lock status, and a pay button that opens **SSLCommerz** (bKash, Nagad, cards, internet banking). The backend records
  the payment only after SSLCommerz's validation API confirms it, so the dues lock opens right away. Runs in the
  SSLCommerz **sandbox** (no real money); demo-account payments are undone after 30 minutes.
- 🔑 **Change password** for every signed-in user.
- 🎓 **Class-teacher recognition**: a teacher assigned to a section is treated as its class teacher automatically.
- 🛡️ **Demo mode**: a banner on every dashboard, and risky actions are refused by the server.

### Backend ready, screens in progress

The [backend API](https://github.com/ranastudent/school-erp-backend#endpoints) already provides all of these modules,
and the assistant already answers from them. The matching screens are being built phase by phase.

| Phase | Module | Backend | Frontend screens |
| --- | --- | :---: | :---: |
| 1 | Login, roles, dashboards, AI assistant, support inbox | ✅ | ✅ |
| – | Students, guardians and teachers: add, CSV import, promotion, password reset, first-login password change | ✅ | ✅ |
| – | Online fee payment (SSLCommerz sandbox) for students and guardians | ✅ | ✅ |
| 2 | Public website pages: about, teachers, classes, notices, past results, admission, gallery, inquiry form; content management for admins | ✅ | ⏳ |
| 3 | Class routine, teacher schedule, academic calendar, attendance | ✅ | ⏳ |
| 4 | Fees: structure, invoices, payments, receipts, waivers, dues (the student/guardian fee page and online payment are live; staff screens in progress) | ✅ | ⏳ |
| 5 | Exams: marks entry → class-teacher verification → headmaster publishes; GPA, admit card, marksheet, **dues lock** | ✅ | ⏳ |
| 6 | Leave approval, targeted notices, guardian portal, password change | ✅ | ⏳ |

## 📸 Screenshots

| | |
| :---: | :---: |
| <img src="docs/screenshots/home-light-bn.jpg" alt="Home page in Bangla, light theme" width="420"><br>Home page · Bangla · light | <img src="docs/screenshots/login-demo-en.jpg" alt="Login page with demo accounts" width="420"><br>Login with one-click demo accounts |
| <img src="docs/screenshots/guardian-en-dues.jpg" alt="Guardian dashboard with the assistant showing dues" width="420"><br>Guardian asks "How much is due?" | <img src="docs/screenshots/student-dark-en-result.jpg" alt="Student dashboard, dark theme, with the result" width="420"><br>Student result · dark theme |
| <img src="docs/screenshots/headmaster-dark-bn-approvals.jpg" alt="Headmaster dashboard in Bangla, dark theme, with pending approvals" width="420"><br>Headmaster: pending approvals · Bangla | <img src="docs/screenshots/wake-en.jpg" alt="Wake-up screen with a sleeping bear" width="420"><br>Wake-up screen while the free server starts |

## ⚙️ How it works

### Architecture

```
  Browser                    Android app (WebView)
     │                               │
     └──────────────┬────────────────┘
                    ▼
   ┌──────────────────────────────────────────┐
   │  Next.js frontend  (this repo, Render)   │
   │  • server components render every page  │
   │  • middleware: session + role routing   │
   │  • /api/assistant/* proxy for the chat  │
   └──────────────────┬───────────────────────┘
                      │  server-side fetch, Authorization: Bearer <JWT>
                      ▼
   ┌──────────────────────────────────────────┐
   │  Express API  (school-erp-backend)       │
   │  auth · RBAC · record-level access ·     │──── Google Gemini (optional, topic only)
   │  business rules · AI assistant · audit   │
   └──────────────────┬───────────────────────┘
                      ▼
               PostgreSQL (Neon)
```

### What happens when someone signs in

1. The login form is a **server action**. It posts the username and password to the backend's `POST /api/auth/login`.
2. The backend checks the password (bcrypt) and returns a signed **JWT** (8 hours) with the user's id and role.
3. The frontend stores the token in an **httpOnly cookie**, so browser JavaScript can never read it.
4. On every request `src/middleware.ts` verifies the token with the shared `AUTH_SECRET` and sends each role to its
   own dashboard (`/dashboard/headmaster`, `/dashboard/guardian`, …). A guardian opening a teacher page is redirected.
5. Dashboard pages are **server components**: they call the API from the server with the token
   (`src/lib/api.ts`) and send finished HTML to the browser.
6. The backend checks every permission again. It decides which records a user may see from the database,
   never from IDs sent by the browser. A guardian can only ever receive their own children's data.

### How the assistant chat works

```
ChatWidget (browser) ──▶ /api/assistant/chat (this app) ──adds token + site language──▶ backend /api/assistant/chat
                                                                                            │
     cards, suggestions, forms ◀── reply: text + cards + sources ◀── topic (Gemini or rules) → handler reads live data
```

- The browser talks only to this app's proxy. The proxy adds the session token and the site language (`lang`) on the
  server, so the token never reaches client code.
- The backend picks the topic (with Gemini if configured, otherwise a keyword engine), then **code** builds the answer
  from live data. Personal records are never sent to the AI model.
- Answers can carry cards: tables, lists, links, and forms (inquiry, support question, leave application). A form is
  only sent when the user presses its button; the assistant never submits anything by itself.

### The wake-up screen

On free hosting the API sleeps. The middleware pings it (1.5 s) on `/`, `/login` and `/dashboard/*`. If it doesn't
answer, the visitor sees `/wake`: a sleeping bear, a timer, and the reason. The page polls `GET /api/wake` until both
the API and the assistant answer, then the bear wakes up and the visitor is taken to the page they asked for. An
`erp_awake` cookie skips the check for 10 minutes after a successful answer.

## 🎨 Design

- **Bilingual first.** Bangla is the default; English has the same structure. All text lives in `src/lib/i18n.ts`,
  and the English dictionary is typed to the Bangla one, so a missing translation fails the build. Numbers and dates
  use Bangla digits in Bangla.
- **Two themes, "bottle green and marigold".** Light: warm ivory paper (`#fbf7ee`), deep bottle-green ink and buttons
  (`#0f5c4d`) and marigold highlights (`#e9a23b`). Dark: deep ink-green night (`#0a1916`), mint-green actions
  (`#4cc29a`) and the same marigold glow. Colours are CSS variables in `globals.css`, exposed to Tailwind as
  `bg-canvas`, `bg-surface`, `text-ink`, `bg-primary`, `bg-accent` and so on. The theme is applied before the first
  paint, so there is no flash of the wrong theme.
- **Clear signals.** Amber marks demo mode and warnings, green marks paid and positive states, red marks dues and
  errors, green buttons mark actions and marigold marks what needs attention.
- **Accessible.** Every control has a label in the current language, the chat is a labelled dialog, toggle buttons
  expose `aria-pressed`, and the end-to-end tests find elements by role and name the way a screen reader does.
- **Responsive.** The layout works from phone width up, which is also what the Android app shows.

## 🧱 Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, server components, server actions), React 19 |
| Language and styling | TypeScript 5, Tailwind CSS 4 |
| Auth | Backend JWT in an httpOnly cookie, verified in `src/middleware.ts` with `jose` |
| Validation | zod |
| Testing | Vitest (unit), Playwright (end-to-end against a mock API, and live smoke tests) |
| Android | Native Java WebView shell (`android/`), signed APK built by GitHub Actions |
| Hosting and CI/CD | GitHub Actions → Render (auto-deploy from `main`) |

## 💻 Run it on your computer

You run three things: a PostgreSQL database, the backend API and this frontend.

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js 22](https://nodejs.org/) or newer
- PostgreSQL 15+, either installed locally or through [Docker](https://www.docker.com/)

### 1. Start a database

With Docker:

```bash
docker run -d --name school-erp-db -e POSTGRES_USER=erp -e POSTGRES_PASSWORD=erp -e POSTGRES_DB=erp -p 5432:5432 postgres:17
```

Without Docker, create a database named `erp` in your local PostgreSQL.

### 2. Start the backend

```bash
git clone https://github.com/ranastudent/school-erp-backend.git
cd school-erp-backend
npm install
cp .env.example .env
```

Generate a secret for `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Edit `.env`:

```dotenv
DATABASE_URL="postgresql://erp:erp@localhost:5432/erp"
AUTH_SECRET="<the secret you generated>"
SEED_DEMO_PASSWORD="any-password-for-the-sample-staff-accounts"
CORS_ORIGINS="http://localhost:3000"
PORT=4000
```

Create the tables, load the sample school, and start the API:

```bash
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Check http://localhost:4000/api/health; it should answer `{"ok":true,"db":"up",...}`.

### 3. Start the frontend

In a second terminal:

```bash
git clone https://github.com/ranastudent/school-erp-frontend.git
cd school-erp-frontend
npm install
cp .env.example .env
```

Edit `.env` (use the **same** `AUTH_SECRET` as the backend):

```dotenv
API_URL="http://localhost:4000"
AUTH_SECRET="<the same secret as the backend>"
```

```bash
npm run dev
```

Open http://localhost:3000, press **ডেমো দেখুন / View demo**, and sign in with any demo account (password `demo1234`).

### Optional: the AI model

Without a key, the assistant uses its built-in keyword engine, which needs no internet access. For better
understanding of free-form questions, set `GEMINI_API_KEY` in the **backend** `.env` (a key from
[Google AI Studio](https://aistudio.google.com/apikey)).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` · `npm start` | Production build · production server |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript check |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) against the mock API |

### Environment variables

| Variable | Purpose |
| --- | --- |
| `API_URL` | Base URL of the backend API, e.g. `http://localhost:4000` |
| `AUTH_SECRET` | Must equal the backend's `AUTH_SECRET`; used to verify the session token for routing |

## 🧪 Testing

| Suite | Where | What it covers |
| --- | --- | --- |
| Unit | `tests/unit/` | RBAC rules, session handling, the video time mapping, CSV import/export |
| End-to-end | `tests/e2e/` | Login, every role's dashboard, demo accounts, the assistant, support inbox, wake screen, language and theme switches, the video player; with a real backend also enrolment, class-list import, adding a teacher and the first-login password change (`people.spec.ts`) |
| Live smoke | `tests/live/` | The main flows against the deployed site with the demo accounts |

The end-to-end tests run against `tests/e2e/mock-api.mjs`, a small fake of the backend, so they need no database:

```bash
npx playwright install chromium
npm run test:e2e
```

Against a real backend: `E2E_API_URL=http://localhost:4000 npm run test:e2e` (the backend and this app must share
`AUTH_SECRET`, and `SEED_DEMO_PASSWORD` must match the seed).
Against the live site: `npx playwright test -c playwright.live.config.ts`.

## 🔄 Development workflow and deployment

```
push to dev ──▶ GitHub Actions: lint · typecheck · unit · build · e2e ──▶ all green? ──▶ CI fast-forwards main ──▶ Render deploys
                                                                              └── fails ──▶ main stays unchanged
```

- All work goes to the `dev` branch; nobody pushes to `main`. CI moves `main` only to a commit that passed every
  check, so broken code never reaches the live site.
- Render deploys `main` automatically. `GET /api/health` reports the deployed commit and whether the backend and
  database are up.

## 📱 Android app

**Install:** download [school-erp.apk](https://school-erp-frontend-lvyo.onrender.com/downloads/school-erp.apk) on an
Android 8.0+ phone, open it, and allow "Install unknown apps" for your browser when asked. It is also linked from the
website's **Download for Android** button.

**What it is:** a small native Java app (no extra libraries) that opens the live site in a WebView. It adds an offline
page with retry and back-button history, opens phone and email links in the right apps, and hides the website's
download button inside the app. Every website update reaches the app immediately.

**Build:** GitHub Actions builds and signs the APK (**Actions → Android APK → Run workflow**), or build it locally with
JDK 17 and the Android SDK. Details: [`android/README.md`](android/README.md).

## 📁 Project structure

```
src/
  app/
    page.tsx                  home page (public)
    login/                    login form (server action) and demo accounts
    dashboard/<role>/         one dashboard per role, plus its Support page
    wake/                     wake-up screen
    api/assistant/[action]/   chat proxy (adds token and language on the server)
    api/health, api/wake      health and wake checks
  components/
    assistant/                chat widget, support inbox, question list
    prefs/                    language and theme switches, i18n provider
    wake/                     sleeping bear animation
    TutorialVideo, TutorialPlayer, AndroidDownload
  lib/                        API client, session, RBAC, i18n dictionary, types
  middleware.ts               session check, role routing, wake check
android/                      native Android app
docs/screenshots/             images used in this README
tests/                        unit, e2e (with mock API) and live tests
```

## 🛠️ Developer notes

<details>
<summary><b>AI assistant: files and flows</b></summary>

The floating chat is `src/components/assistant/ChatWidget.tsx`. It posts to this app's proxy
`POST /api/assistant/{chat|inquiry|ticket|leave}` (`src/app/api/assistant/[action]/route.ts`), which adds the httpOnly
session token and the `erp_lang` language server-side and forwards to the backend (`/api/assistant/chat` when signed
in, `/api/assistant/public/chat` otherwise). Reply and card shapes: `src/lib/assistant.ts`.

In dashboards the widget greets each role (`assistantIntro` in `src/lib/i18n.ts`). Guardians get a child picker (the
backend re-checks ownership). Students and guardians see their questions and replies on
`/dashboard/{student|guardian}/support`. Staff get an inbox on `/dashboard/{admin|headmaster|teacher|accounts}/support`
(headmaster and admin: all; accountant: fee questions; class teacher: own sections) with reply and close.
</details>

<details>
<summary><b>Demo accounts</b></summary>

The login page lists the backend's public demo accounts (`GET /api/public/demo-accounts`) with a one-click button each
(`src/app/login/DemoAccounts.tsx`). Demo sessions carry `demo: true` and show a banner; the backend refuses risky
writes for them with `demo_read_only`.
</details>

<details>
<summary><b>Language and theme</b></summary>

`src/components/prefs/Prefs.tsx` renders both switches and stores the choice in the `erp_lang` and `erp_theme`
cookies (one year). Server components read the language with `getT()` from `src/lib/i18n-server.ts`; client components
use `useT()`. Dark mode is the `dark` class on `<html>`, set by an inline script before the first paint.
`globals.css` remaps the slate colour scale for the dark theme, so components need no separate dark styles.
Data from the API (names, notices) is shown as stored.
</details>

<details>
<summary><b>How-to-use video</b></summary>

`public/videos/tutorial-bn.mp4` and `tutorial-en.mp4` (posters `tutorial-<lang>-poster.jpg`) are screen recordings of
the live site with the demo accounts (about 3 minutes 25 seconds, 20 captioned steps, including enrolling students, importing
a class list and paying a fee through SSLCommerz). In each, the site, the captions and the
voice-over (Microsoft neural voices through `edge-tts`) are in that language. The player starts in the site's language
and switches with **🔊 বাংলা | 🔊 English**, resuming at the same moment using the segment start times in
`src/lib/tutorial.ts`.

Re-record both when the main screens change:

```bash
pip install edge-tts           # voice-over
npx playwright install chromium
FFMPEG=/path/to/ffmpeg node scripts/video/record-tutorial.mjs bn
FFMPEG=/path/to/ffmpeg node scripts/video/record-tutorial.mjs en
```

Each run prints the segment start times; copy them into `src/lib/tutorial.ts` (and the times in
`tests/unit/tutorial.test.ts`). Scenes, captions and narration live in the script.
</details>

## 👤 Author

**Reduanul Islam** · [@ranastudent](https://github.com/ranastudent)
