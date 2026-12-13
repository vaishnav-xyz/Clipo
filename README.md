# Clipo AI

A full-stack, open-source conversational AI assistant and research engine featuring real-time Server-Sent Events (SSE) streaming, model-driven web search, multimodal vision, public chat sharing, and an integrated admin & moderation dashboard.

---

## Features

- **Streaming AI Chat (SSE)** — Real-time token streaming with idle timeouts, abort/stop controls, and automatic conversation context trimming (`AI_CONTEXT_TOKEN_BUDGET`).
- **Multi-Provider LLM Support** — Works out of the box with **Google Gemini**, **OpenAI**, **OpenRouter**, or any **OpenAI-compatible endpoint** (Groq, Together AI, Ollama) via a single configuration file ([`server/api.config.js`](server/api.config.js)).
- **Model-Driven Web Search & Deep Research** — Three chat modes:
  - **Normal** — Direct LLM response.
  - **Web Search** — Live web retrieval and citations via [Tavily](https://tavily.com/).
  - **Deep Web Search** — Multi-source research via [TinyFish](https://tinyfish.ai/).
  - Includes Zod-validated tool arguments, HTML sanitization, untrusted-data prompt isolation, and per-user hourly/daily rate limits.
- **Tutoring & Subject Modes** — Switch between `General` and `Educational` system prompt personas, enriched with user timezone and custom instructions.
- **Rich Markdown, Math & Code Rendering** — Supports GitHub-flavored Markdown, KaTeX math formulas, and syntax-highlighted code blocks.
- **Authentication & RBAC** — Email/password registration and login (`bcryptjs` + JWT with `tokenVersion` revocation), optional Google OAuth 2.0, and role-based access (`user`, `moderator`, `admin`, `superadmin`).
- **Public Chat Sharing** — Generate read-only share links (`/share/:shareId`) for any chat session.
- **Moderation & Security** — Layered keyword + optional AI moderation, automated risk-level scoring, security/moderation audit logs, and Express rate limiters.
- **Admin Dashboard & Real-Time Presence** — Live online user counter via Socket.io, user management (ban/mute/role), chat monitoring, usage analytics with Recharts, report resolution, and global announcement banners.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, React Router 7, Tailwind CSS 4, Framer Motion, Lucide React, Recharts, React Markdown (`remark-gfm`, `remark-math`, `rehype-katex`, `rehype-sanitize`), Socket.io Client, Axios |
| **Backend** | Node.js, Express 4, MongoDB & Mongoose 8, Socket.io 4, Zod 4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, `@tavily/core`, `express-rate-limit` |
| **Testing & Linting** | Node.js built-in test runner (`node --test`), ESLint 9 |

---

## Project Structure

```text
Clipo/
├── .github/                  # CI workflow, issue & PR templates
├── public/                   # Static assets, fonts, logos, robots.txt, sitemap.xml
├── src/                      # React frontend
│   ├── components/           # UI components & admin dashboard sections
│   ├── context/              # AuthContext & ThemeContext
│   ├── pages/                # Application routes (Landing, Chat, Dashboard, Admin, Docs, etc.)
│   └── utils/                # Axios client, SSE chatStream consumer, Socket.io client
├── server/                   # Express + Socket.io backend
│   ├── middleware/           # Auth, adminAuth, RBAC, tracking, Zod validation
│   ├── models/               # Mongoose schemas (User, ChatSession, Analytics, Report, etc.)
│   ├── prompts/              # System prompts (General, Educational)
│   ├── routes/               # API routes (auth, chat, admin, reports, feedback, public)
│   ├── scripts/              # Maintenance scripts (hashAdminKeys.js)
│   ├── services/             # Search client (Tavily/TinyFish) & rate limiter
│   ├── tests/                # Backend unit & integration tests
│   ├── utils/                # Conversation trimmer, moderation engine, analytics aggregator
│   ├── api.config.js         # Centralized validated environment configuration
│   ├── ENV_SETUP.md          # Detailed backend environment guide
│   ├── index.js              # Express & Socket.io server entry point
│   ├── promote_admin.js      # CLI helper to promote a user to admin
│   └── seed_analytics.js     # Sample analytics/log seeder for local testing
├── .env.example              # Frontend environment template
├── DEPLOYMENT.md             # Production deployment guide
├── CONTRIBUTING.md           # Contribution guidelines
├── CODE_OF_CONDUCT.md        # Community standards
├── SECURITY.md               # Security & vulnerability disclosure policy
├── CHANGELOG.md              # Release history
└── LICENSE                   # MIT License
```

---

## Quick Start

### Prerequisites

- **Node.js** 20+ and **npm**
- **MongoDB** (local instance or [MongoDB Atlas](https://www.mongodb.com/atlas))
- At least one LLM API key (e.g., Gemini, OpenAI, OpenRouter, or a local Ollama instance)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/vaishnav-xyz/Clipo.git
cd Clipo
npm run install:all
```

### 2. Configure Environment Variables

**Frontend (`.env` in project root):**

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your-google-client-id-here
```

**Backend (`server/.env`):**

```bash
cp server/.env.example server/.env
```

Edit `server/.env` and set at minimum:

```env
PORT=5000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
MONGO_URI=mongodb://localhost:27017/clipo
JWT_SECRET=replace_with_a_random_string_at_least_32_characters_long

AI_PROVIDER=gemini
MODEL=gemini-3.5-flash
GEMINI_API_KEY=your_gemini_api_key_here

BYOK_ENABLED=false
SERVER_LLM_ENABLED=true
```

> See [`server/ENV_SETUP.md`](server/ENV_SETUP.md) for all providers (OpenAI, OpenRouter, Groq, Ollama), Tavily/TinyFish search keys, timeouts, and security options.

### 3. Run Locally

Start the backend API server:

```bash
npm run server:dev
```

In a second terminal, start the frontend dev server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Admin Setup & Utilities

1. Register a standard user account through the UI.
2. Promote that account to an admin with a hashed security key (minimum 12 characters):

```bash
cd server
node promote_admin.js user@example.com your-strong-admin-key
```

3. Sign in at `/admin/login` using the promoted email and security key.

Optional development helpers inside `server/`:

- `node seed_analytics.js` — Seeds 14 days of sample analytics, moderation, and security logs.
- `node scripts/hashAdminKeys.js` — One-time migration to bcrypt-hash any legacy plaintext `adminSecurityKey` values.

---

## Scripts, Linting & Tests

From the repository root:

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite frontend dev server |
| `npm run build` | Build production frontend bundle to `dist/` |
| `npm run lint` | Run ESLint across `src/` |
| `npm run preview` | Preview built frontend bundle locally |
| `npm run server:dev` | Start backend with `nodemon` |
| `npm run server:start` | Start backend with `node` |
| `npm run server:test` | Run backend `node --test` suite |

> **Note on running backend tests without `server/.env`:** `server/api.config.js` validates required startup config. In a fresh environment without `server/.env`, supply test values inline:
> ```bash
> JWT_SECRET="test_jwt_secret_at_least_32_chars_long" MONGO_URI="mongodb://localhost:27017/clipo_test" BYOK_ENABLED=false npm run server:test
> ```

---

## API Overview

| Prefix | Purpose |
| :--- | :--- |
| `/api/health` | Service health check and online user count |
| `/api/auth` | Registration, login, Google OAuth, current user (`/me`), profile updates |
| `/api/chat` | Session CRUD, stats, public sharing, SSE streaming (`/stream`) |
| `/api/public` | Read-only shared chat lookup (`/chat/:shareId`) |
| `/api/reports` | Authenticated user report submission (`/submit`) |
| `/api/feedback` | Public feedback stats/list and authenticated submission |
| `/api/admin` | Admin login, stats, user management, chat monitoring, analytics, logs, reports, site config |

---

## Documentation

- [Environment Setup Guide](server/ENV_SETUP.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Changelog](CHANGELOG.md)

---

## License

Clipo AI is open-source software licensed under the [MIT License](LICENSE).
