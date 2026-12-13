# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `1.0.x` (`main`) | Yes |

## Reporting a Vulnerability

If you discover a security vulnerability in Clipo AI, **please do not report it through public GitHub issues**.

Instead, send a detailed report to **routrvaishnav@gmail.com** with:

- A description of the vulnerability and its potential impact
- Steps to reproduce or a minimal proof of concept
- Affected file paths, endpoints, or configuration options (if known)

You should receive an acknowledgment within **48 hours**, and we will work with you to validate and remediate the issue before any public disclosure.

---

## Security Architecture & Best Practices

Clipo AI includes the following safeguards out of the box:

- **Centralized Secret Loading**: Only `server/api.config.js` reads `process.env`, enforcing minimum `JWT_SECRET` length (>= 32 chars), exact CORS origin matching (wildcards disallowed), and 32-byte base64 `KEY_ENCRYPTION_SECRET` validation when BYOK is enabled.
- **Token Revocation & Password Hashing**: User passwords and admin security keys are hashed with `bcryptjs` (cost factor 12). JWTs embed `tokenVersion` so password/role changes or bans immediately invalidate active tokens and Socket.io sessions.
- **Request Validation & Rate Limiting**: Routes validate payloads and MongoDB ObjectIds via Zod (`server/middleware/validate.js`), and `express-rate-limit` guards authentication, admin login, chat, report, and global traffic.
- **Prompt Injection Defense for Web Search**: External search snippets are HTML-stripped, URL-scheme-validated (`http:`/`https:` only), length-capped, and injected strictly as untrusted tool data (`UNTRUSTED_RESULTS_RULE`) isolated from system instructions.

### Operator Checklist

- Never commit `.env`, `.env.production`, or API keys to Git.
- Always generate strong, unique `JWT_SECRET` and `KEY_ENCRYPTION_SECRET` values in production.
- Set `ALLOWED_ORIGINS` to your exact production frontend domain(s).
- Enforce HTTPS in production so `trustProxy` and cookies/headers behave securely.
