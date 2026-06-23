# Developer Portfolio CMS

A no-code portfolio builder for developers. Sign up, fill in your bio/projects/skills through forms, pick a theme, and get a live, shareable portfolio page at `/yourusername`.

## Stack

- **Client:** React + Vite (authenticated dashboard, SPA)
- **Server:** Node.js + Express (API + server-rendered public portfolio pages via EJS)
- **Database:** PostgreSQL

## Project structure

```
portfolio-cms/
├── client/                  # React + Vite dashboard
│   └── src/
│       ├── api/             # axios client
│       ├── context/         # AuthContext
│       ├── components/      # ProfileTab, ProjectsTab, SkillsTab, ThemeTab, ProtectedRoute
│       └── pages/            # Landing, Login, Signup, Dashboard
│
└── server/                  # Express API + public page renderer
    ├── db/
    │   ├── schema.sql        # table definitions
    │   ├── pool.js           # pg connection pool
    │   └── setup.js          # run schema.sql against your DB
    ├── middleware/auth.js     # JWT auth
    ├── routes/
    │   ├── auth.js            # signup / login / username availability
    │   ├── portfolio.js       # authenticated CRUD for profile/projects/skills
    │   └── public.js          # GET /:username — server-rendered public page
    ├── views/themes/          # EJS templates, one folder per theme
    │   ├── terminal/          # cyberpunk command-console
    │   ├── minimal/           # editorial / quiet
    │   └── brutalist/         # raw, oversized, thick borders
    └── public/themes/         # CSS for each theme (served statically)
```

## Local setup

### 1. Database

Make sure PostgreSQL is running locally (same setup you used for Threshold), then create the database:

```bash
createdb portfolio_cms
```

### 2. Server

```bash
cd server
npm install
cp .env.example .env
# edit .env with your actual DB credentials and a real JWT_SECRET
npm run db:setup     # creates all tables from schema.sql
npm run dev          # starts on http://localhost:5000
```

### 3. Client

```bash
cd client
npm install
cp .env.example .env   # defaults already point at localhost:5000
npm run dev             # starts on http://localhost:5173
```

Visit `http://localhost:5173` to sign up and build a portfolio. Once saved, your public page is live at `http://localhost:5000/your-username`.

## How it works

- **Auth:** JWT-based. Signup creates a `users` row + an empty `portfolios` row in one transaction, so every user always has exactly one portfolio.
- **Dashboard (client):** A protected SPA route (`/dashboard`) with four tabs — Profile, Projects, Skills, Theme — each calling the API directly. Changes save immediately (no separate "publish" step for v1).
- **Public page (server):** `GET /:username` is **not** part of the React app. It's a plain Express route that queries Postgres and renders one of three EJS templates server-side, so portfolios load fast and are crawlable/shareable with no JS required to view.
- **Themes:** Each theme is a self-contained EJS template + CSS file consuming the exact same JSON shape (`portfolio`, `projects`, `skillsByCategory`). Switching themes is just a column update — no data migration needed.

## What's intentionally NOT in v1

Scoped out to keep this shippable: custom domains, analytics, billing, drag-and-drop editing, image uploads (avatar/project images currently take a URL). These are natural v2 directions once the core is live and on GitHub.

## Known constraints carried over from past projects

- No payment-card-required services used anywhere in this stack.
- Built to run fully locally first (consistent with your Threshold setup) before considering deployment.
