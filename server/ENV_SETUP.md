# Clipo Environment Configuration Guide (`.env`)

This guide explains all environment variables used by the Clipo backend server, how to switch AI and Search providers, and recommended settings.

---

## 1. Quick Provider Switch Cheat-Sheet

To change providers, edit `AI_PROVIDER`, `MODEL`, and the corresponding API key in `server/.env`.

### A. Google Gemini (Default)
```env
AI_PROVIDER=gemini
MODEL=gemini-3.5-flash
GEMINI_API_KEY=your_gemini_api_key_here
```
* **Supported Models**: `gemini-3.5-flash`, `gemini-3.5-flash-lite`, `gemini-2.5-flash`
* **Get API Key**: [Google AI Studio](https://aistudio.google.com/)

---

### B. OpenAI (ChatGPT)
```env
AI_PROVIDER=openai
MODEL=gpt-4o-mini
OPENAI_API_KEY=sk-proj-your_openai_api_key_here
```
* **Supported Models**: `gpt-4o-mini`, `gpt-4o`, `o3-mini`
* **Get API Key**: [OpenAI Platform](https://platform.openai.com/api-keys)

---

### C. OpenRouter (Claude, DeepSeek, Llama, Mistral)
```env
AI_PROVIDER=openrouter
MODEL=anthropic/claude-3.5-sonnet
OPENROUTER_API_KEY=sk-or-v1-your_openrouter_api_key_here
```
* **Popular Models**:
  * `anthropic/claude-3.5-sonnet`
  * `deepseek/deepseek-chat`
  * `meta-llama/llama-3.3-70b-instruct`
  * `mistralai/mistral-large`
* **Get API Key**: [OpenRouter Keys](https://openrouter.ai/keys)

---

### D. Custom OpenAI-Compatible Endpoints (Groq, Together AI, Ollama)
```env
AI_PROVIDER=custom
OPENAI_BASE_URL=https://api.groq.com/openai/v1
AI_API_KEY=gsk_your_groq_api_key_here
MODEL=llama-3.3-70b-versatile
```

#### Local Ollama Example:
```env
AI_PROVIDER=custom
OPENAI_BASE_URL=http://localhost:11434/v1
AI_API_KEY=ollama
MODEL=llama3.2
```

---

## 2. Web Search APIs

Clipo supports 3 chat modes selected from the dropdown next to the microphone icon:

| Mode | Provider | Environment Variable | Purpose |
| :--- | :--- | :--- | :--- |
| **Normal** | None | — | Direct LLM output with no web retrieval |
| **Web Search** | Tavily | `TAVILY_API_KEY` | Fast real-time web facts & citations |
| **Deep Web Search** | TinyFish | `TINYFISH_API_KEY` | In-depth multi-source research & synthesis |

```env
TAVILY_API_KEY=tvly-your_key_here
TINYFISH_API_KEY=sk-tinyfish-your_key_here
```

### Search Rate Limits (Cost Guard)
To prevent unexpected API billing spikes:
```env
SEARCH_LIMIT_PER_HOUR=30    # Maximum searches per hour per user
SEARCH_LIMIT_PER_DAY=100     # Maximum searches per day per user
```

---

## 3. Server & Network Settings

```env
PORT=5000                   # Port for the Node.js Express server
NODE_ENV=development       # 'development' or 'production'
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```
> **Note**: `ALLOWED_ORIGINS` must be exact URLs separated by commas. Wildcards (like `*`) are disallowed for security.

---

## 4. Database & Authentication

```env
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/clipo
JWT_SECRET=super_secret_jwt_random_key_min_32_chars
GOOGLE_CLIENT_ID=optional_oauth_client_id.apps.googleusercontent.com
```

* **`MONGO_URI`**: Connection string to your MongoDB Atlas cluster or local MongoDB instance (`mongodb://localhost:27017/clipo`).
* **`JWT_SECRET`**: Used to sign and verify authentication tokens.
* **`GOOGLE_CLIENT_ID`**: Optional. When set, enables the "Continue with Google" OAuth button on login and registration pages.

---

## 5. Timeouts & Token Management

```env
AI_HEADERS_TIMEOUT_MS=60000   # 60 seconds: Max wait time for model to start streaming
AI_IDLE_TIMEOUT_MS=60000      # 60 seconds: Max idle time between streamed chunks
AI_CONTEXT_TOKEN_BUDGET=12000 # Max token window for prior messages in conversation
```

---

## 6. Bring Your Own Key (BYOK) & Security

```env
BYOK_ENABLED=false
SERVER_LLM_ENABLED=true
KEY_ENCRYPTION_SECRET=base64_encoded_32_byte_secret
MODERATION_PROVIDER=none
```

* **`BYOK_ENABLED`**: Allows end-users to input their own OpenAI/Gemini keys in their profile.
* **`KEY_ENCRYPTION_SECRET`**: A 32-byte base64 encryption key used to encrypt stored BYOK keys using AES-256-GCM.
  * Generate a new key: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
* **`MODERATION_PROVIDER`**: Optional automated content safety checker (`none` or `openai`).
