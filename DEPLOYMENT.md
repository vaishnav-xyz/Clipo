# Deployment Guide — Clipo AI

This guide covers deploying both the **Clipo frontend** (Vite + React) and **Clipo backend** (`server/`, Express + Socket.io + MongoDB).

---

## Pre-Deployment Checklist

- [ ] MongoDB database provisioned (e.g., MongoDB Atlas)
- [ ] Backend deployed and reachable over HTTPS
- [ ] `VITE_API_URL` configured for production frontend builds
- [ ] `ALLOWED_ORIGINS` on backend includes your exact production frontend URL(s)
- [ ] Google OAuth Client ID and authorized origins/redirect URIs configured (if using Google login)
- [ ] No `.env` or secret files committed to Git

---

## Deploying the Frontend

### Option 1: Vercel (Recommended)

1. Import the repository at [vercel.com](https://vercel.com) with the repository root as the project root.
2. Configure build settings:
   - **Framework Preset**: `Vite` (or `Other`)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add environment variables in the Vercel dashboard:
   ```env
   VITE_API_URL=https://your-clipo-server.example.com/api
   VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
   ```
4. Deploy.

### Option 2: Netlify

1. Install the Netlify CLI and build:
   ```bash
   npm install -g netlify-cli
   npm run build
   netlify deploy --prod --dir=dist
   ```
2. Set `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID` in **Site configuration -> Environment variables**.

### Option 3: Render (Static Site)

1. Create a new **Static Site** connected to your repository.
2. Set:
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
3. Add `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID` under **Environment**.

---

## Deploying the Backend (`server/`)

The backend runs a persistent HTTP + WebSocket (`socket.io`) server and is best hosted on a Node.js service platform such as **Render**, **Railway**, **Fly.io**, or a VPS.

1. Set the root directory to `server`.
2. **Build Command**: `npm install`
3. **Start Command**: `npm start`
4. Configure production environment variables (see [`server/ENV_SETUP.md`](server/ENV_SETUP.md)):
   ```env
   NODE_ENV=production
   PORT=5000
   ALLOWED_ORIGINS=https://your-frontend-domain.com
   MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/clipo
   JWT_SECRET=generate_a_strong_random_secret_at_least_32_characters
   AI_PROVIDER=gemini
   MODEL=gemini-3.5-flash
   GEMINI_API_KEY=your_provider_api_key
   BYOK_ENABLED=false
   SERVER_LLM_ENABLED=true
   ```
   > **Important:** `ALLOWED_ORIGINS` must list exact origin URLs separated by commas (wildcards like `*` are rejected by `server/api.config.js`).

5. Verify health check after deployment:
   ```bash
   curl https://your-clipo-server.example.com/api/health
   ```

---

## Local Production Preview

```bash
npm install
npm run build
npm run preview
```

---

## Google OAuth Setup (Optional)

If you enable Google Sign-In:

1. Open [Google Cloud Console](https://console.cloud.google.com/) -> **APIs & Services -> Credentials**.
2. Create or edit an **OAuth 2.0 Client ID** (Web application).
3. Add your frontend URLs (e.g., `http://localhost:5173` and `https://your-frontend-domain.com`) to **Authorized JavaScript origins** and **Authorized redirect URIs**.
4. Set the same Client ID in both root `.env` (`VITE_GOOGLE_CLIENT_ID`) and `server/.env` (`GOOGLE_CLIENT_ID`).

---

## Troubleshooting

- **API calls fail or CORS errors in production**: Verify `VITE_API_URL` includes `/api` and that your frontend origin exactly matches an entry in backend `ALLOWED_ORIGINS` (no trailing slash).
- **Socket.io fails to connect**: Confirm your hosting provider supports WebSockets and check `VITE_SOCKET_URL` if your API and WebSocket host differ.
- **Server exits immediately on boot**: Check logs for missing required variables (`JWT_SECRET` >= 32 chars, `MONGO_URI`, or `KEY_ENCRYPTION_SECRET` if `BYOK_ENABLED=true`).
