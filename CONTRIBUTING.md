# Contributing to Clipo AI

Thank you for your interest in contributing to Clipo AI! Whether you are fixing a bug, improving documentation, or proposing a new feature, your help is welcome.

---

## Getting Started

1. **Fork** the repository on GitHub and clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/Clipo.git
   cd Clipo
   ```
2. **Install dependencies** for both frontend and backend:
   ```bash
   npm run install:all
   ```
3. **Configure local environment files** (never commit `.env` files):
   ```bash
   cp .env.example .env
   cp server/.env.example server/.env
   ```
   See [`server/ENV_SETUP.md`](server/ENV_SETUP.md) for backend configuration details.

---

## Development Workflow

1. Create a descriptive branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   # or
   git checkout -b fix/short-bug-description
   ```
2. Run the backend (`npm run server:dev`) and frontend (`npm run dev`) locally while developing.
3. Keep changes focused and modular:
   - Read environment variables **only** in [`server/api.config.js`](server/api.config.js).
   - Validate all new request inputs with **Zod** in backend routes.
   - Follow existing React and Express patterns in `src/` and `server/`.

---

## Checks Before Submitting a PR

Please verify all checks pass before opening a pull request:

```bash
# 1. Lint frontend
npm run lint

# 2. Build frontend
npm run build

# 3. Run backend test suite
npm run server:test
```

If you are running tests in an environment without `server/.env`, pass the required test variables:

```bash
JWT_SECRET="test_jwt_secret_at_least_32_chars_long" MONGO_URI="mongodb://localhost:27017/clipo_test" BYOK_ENABLED=false npm run server:test
```

---

## Pull Request Guidelines

- Reference any related issue in your PR description (`Closes #123`).
- Explain **what** changed and **why**, along with how you tested it.
- Do not include `.env` files, API keys, tokens, or build artifacts (`dist/`, `node_modules/`).
- Update documentation (`.md` files or `.env.example`) whenever you add or change configuration options, scripts, or endpoints.

---

## Reporting Bugs & Requesting Features

- Use the [Bug Report](.github/ISSUE_TEMPLATE/bug_report.md) or [Feature Request](.github/ISSUE_TEMPLATE/feature_request.md) templates when opening a GitHub issue.
- For security vulnerabilities, **do not** open a public issue — please follow [`SECURITY.md`](SECURITY.md).
