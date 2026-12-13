# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-13

### Added
- Full-stack open-source release of **Clipo AI** (React 19 + Vite 7 frontend and Express + Socket.io + MongoDB backend).
- SSE streaming chat endpoint (`/api/chat/stream`) with idle timeouts, abort support, and context token budgeting.
- Multi-provider AI configuration supporting Google Gemini, OpenAI, OpenRouter, and custom OpenAI-compatible endpoints (Groq, Together AI, Ollama).
- Model-driven web search (Tavily) and deep research (TinyFish) with Zod argument validation, HTML sanitization, prompt-injection isolation, and hourly/daily user rate limits.
- JWT + Google OAuth authentication, RBAC (`user`, `moderator`, `admin`, `superadmin`), and Socket.io real-time presence.
- Public read-only chat sharing (`/share/:shareId`), user feedback & reporting, and an integrated admin analytics/moderation dashboard.
- Open-source documentation (`README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `LICENSE`), GitHub issue/PR templates, and CI workflow.
