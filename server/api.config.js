/**
 * Centralized API configuration.
 * This is the ONLY file allowed to read process.env in the server.
 * Every other file must import from here.
 */

require('dotenv').config();

// ── helpers ──────────────────────────────────────────────────────────

function required(name) {
  const val = process.env[name];
  if (!val || !val.trim()) {
    console.error(`❌  Missing required environment variable: ${name}`);
    process.exit(1);
  }
  return val.trim();
}

function optional(name, fallback = '') {
  const val = process.env[name];
  return val !== undefined && val !== '' ? val.trim() : fallback;
}

function parseList(csv) {
  if (!csv) return [];
  return csv
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

// ── validation ───────────────────────────────────────────────────────

const jwtSecret = required('JWT_SECRET');
if (jwtSecret.length < 32) {
  console.error('❌  JWT_SECRET must be at least 32 characters long.');
  process.exit(1);
}

const mongoUri = required('MONGO_URI');
const env = optional('NODE_ENV', 'development');
const port = parseInt(optional('PORT', '5000'), 10);
const trustProxy = env === 'production' ? 1 : 0;

// ── CORS ─────────────────────────────────────────────────────────────

const allowedOrigins = parseList(optional('ALLOWED_ORIGINS', 'http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:5175'));
// Reject regex-style wildcards – only exact origins
allowedOrigins.forEach(origin => {
  if (/[*?]/.test(origin) || origin.startsWith('/')) {
    console.error(`❌  ALLOWED_ORIGINS must be exact URLs, not wildcards: ${origin}`);
    process.exit(1);
  }
});

// ── AI provider ──────────────────────────────────────────────────────

const AI_PROVIDERS = {
  gemini: {
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    keyEnv: 'GEMINI_API_KEY',
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    keyEnv: 'OPENAI_API_KEY',
  },
  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1',
    keyEnv: 'OPENROUTER_API_KEY',
  },
  custom: {
    baseUrl: null, // must supply OPENAI_BASE_URL
    keyEnv: null,
  },
};

const aiProvider = optional('AI_PROVIDER', 'gemini');
if (!AI_PROVIDERS[aiProvider]) {
  console.error(`❌  AI_PROVIDER must be one of: ${Object.keys(AI_PROVIDERS).join(', ')}`);
  process.exit(1);
}

let aiBaseUrl, aiApiKey;
if (aiProvider === 'custom') {
  aiBaseUrl = required('OPENAI_BASE_URL');
  aiApiKey = required('AI_API_KEY');
} else {
  const providerDef = AI_PROVIDERS[aiProvider];
  aiBaseUrl = optional('OPENAI_BASE_URL', providerDef.baseUrl);
  aiApiKey = optional(providerDef.keyEnv, '');
  if (!aiApiKey) {
    aiApiKey = optional('AI_API_KEY', '');
  }
}
if (aiBaseUrl && aiBaseUrl.endsWith('/')) {
  aiBaseUrl = aiBaseUrl.slice(0, -1);
}

const aiModel = optional('MODEL', aiProvider === 'gemini' ? 'gemini-3.5-flash' : 'gpt-4o-mini');

const visionModelPatterns = parseList(optional('VISION_MODELS', 'vision,gpt-4o,claude-3,gemini,pixtral'));

// ── Search (Tavily & TinyFish) ────────────────────────────────────────

const searchApiKey = optional('TAVILY_API_KEY', '');
const tinyfishApiKey = optional('TINYFISH_API_KEY', '');

// ── Moderation ───────────────────────────────────────────────────────

const moderationProvider = optional('MODERATION_PROVIDER', 'none');
const moderationApiKey = optional('MODERATION_API_KEY', optional('OPENAI_API_KEY', ''));

// ── Geo tracking ─────────────────────────────────────────────────────

const geoEnabled = optional('GEO_TRACKING_ENABLED', 'false') === 'true';

// ── Google OAuth ─────────────────────────────────────────────────────

const googleClientId = optional('GOOGLE_CLIENT_ID', '');

// ── BYOK ─────────────────────────────────────────────────────────────

const byokEnabled = optional('BYOK_ENABLED', 'true') === 'true';
const serverLlmEnabled = optional('SERVER_LLM_ENABLED', 'true') === 'true';
let keyEncryptionSecret = optional('KEY_ENCRYPTION_SECRET', '');
if (byokEnabled && !keyEncryptionSecret) {
  console.error('❌  KEY_ENCRYPTION_SECRET is required when BYOK_ENABLED=true. Generate one with:');
  console.error('    node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'base64\'))"');
  process.exit(1);
}
if (keyEncryptionSecret) {
  const buf = Buffer.from(keyEncryptionSecret, 'base64');
  if (buf.length < 32) {
    console.error('❌  KEY_ENCRYPTION_SECRET must be at least 32 bytes (base64 encoded).');
    process.exit(1);
  }
}

// ── Subjects (server-side system prompts) ────────────────────────────

const { SUBJECTS } = require('./prompts');

function isVisionCapable(modelName) {
  if (!modelName || typeof modelName !== 'string') return false;
  const lower = modelName.toLowerCase();
  return visionModelPatterns.some(p => p && lower.includes(p.toLowerCase()));
}

// ── Build frozen config ──────────────────────────────────────────────

function deepFreeze(obj) {
  Object.freeze(obj);
  Object.getOwnPropertyNames(obj).forEach(prop => {
    const val = obj[prop];
    if (val && typeof val === 'object' && !Object.isFrozen(val)) {
      deepFreeze(val);
    }
  });
  return obj;
}

const config = deepFreeze({
  env,
  port,
  trustProxy,

  db: { uri: mongoUri },

  auth: {
    jwtSecret,
    jwtExpiresIn: optional('JWT_EXPIRES_IN', '7d'),
    bcryptRounds: parseInt(optional('BCRYPT_ROUNDS', '12'), 10),
    googleClientId,
  },

  cors: {
    allowedOrigins,
  },

  ai: {
    provider: aiProvider,
    baseUrl: aiBaseUrl,
    apiKey: aiApiKey,
    model: aiModel,
    visionModels: visionModelPatterns,
    maxTokens: parseInt(optional('AI_MAX_TOKENS', '8192'), 10),
    temperature: parseFloat(optional('AI_TEMPERATURE', '0.7')),
    topP: parseFloat(optional('AI_TOP_P', '1.0')),
    contextTokenBudget: parseInt(optional('AI_CONTEXT_TOKEN_BUDGET', '12000'), 10),
    idleTimeoutMs: parseInt(optional('AI_IDLE_TIMEOUT_MS', '60000'), 10),
    headersTimeoutMs: parseInt(optional('AI_HEADERS_TIMEOUT_MS', '60000'), 10),
    titleTimeoutMs: parseInt(optional('AI_TITLE_TIMEOUT_MS', '5000'), 10),
    endpoints: { chat: '/chat/completions' },
  },

  search: {
    provider: 'tavily',
    apiKey: searchApiKey,
    tinyfishApiKey,
    enabled: !!searchApiKey || !!tinyfishApiKey,
    timeoutMs: parseInt(optional('SEARCH_TIMEOUT_MS', '15000'), 10),
    maxResultsDefault: 5,
    maxRounds: parseInt(optional('SEARCH_MAX_ROUNDS', '3'), 10),
    limits: {
      perHour: parseInt(optional('SEARCH_LIMIT_PER_HOUR', '30'), 10),
      perDay: parseInt(optional('SEARCH_LIMIT_PER_DAY', '100'), 10),
    },
  },

  moderation: {
    provider: moderationProvider,
    apiKey: moderationApiKey,
    endpoint: 'https://api.openai.com/v1/moderations',
    timeoutMs: 5000,
    thresholds: {
      suspicious: parseFloat(optional('MOD_THRESHOLD_SUSPICIOUS', '0.4')),
      dangerous: parseFloat(optional('MOD_THRESHOLD_DANGEROUS', '0.7')),
      critical: parseFloat(optional('MOD_THRESHOLD_CRITICAL', '0.9')),
    },
    autoBanEnabled: optional('MOD_AUTO_BAN_ENABLED', 'false') === 'true',
  },

  geo: {
    enabled: geoEnabled,
    endpoint: 'https://ipapi.co',
    timeoutMs: parseInt(optional('GEO_TIMEOUT_MS', '3000'), 10),
  },

  limits: {
    bodyDefault: '100kb',
    bodyImages: '5mb',
    maxMessagesPerRequest: 50,
    maxMessageChars: 8000,
    maxMessagesPerSession: 500,
    maxImageBytes: 200 * 1024,
    dailyTokenQuota: parseInt(optional('DAILY_TOKEN_QUOTA', '100000'), 10),
    rate: {
      global: { windowMs: 15 * 60 * 1000, max: 300 },
      auth: { windowMs: 15 * 60 * 1000, max: 10 },
      adminLogin: { windowMs: 15 * 60 * 1000, max: 5 },
      chat: { windowMs: 60 * 1000, max: 20 },
      reports: { windowMs: 60 * 60 * 1000, max: 5 },
      publicShare: { windowMs: 60 * 1000, max: 30 },
    },
  },

  byok: {
    enabled: byokEnabled,
    allowServerDefault: serverLlmEnabled,
    encryptionKey: keyEncryptionSecret,
    maxProvidersPerUser: 5,
    allowPrivateHosts: optional('BYOK_ALLOW_PRIVATE_HOSTS', 'false') === 'true',
    presets: {
      openai:     { label: 'OpenAI',           baseUrl: 'https://api.openai.com/v1' },
      gemini:     { label: 'Google Gemini',     baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai' },
      openrouter: { label: 'OpenRouter',        baseUrl: 'https://openrouter.ai/api/v1' },
      groq:       { label: 'Groq',              baseUrl: 'https://api.groq.com/openai/v1' },
      mistral:    { label: 'Mistral',           baseUrl: 'https://api.mistral.ai/v1' },
      together:   { label: 'Together AI',       baseUrl: 'https://api.together.xyz/v1' },
      custom:     { label: 'Custom (OpenAI-compatible)', baseUrl: null },
    },
    limits: {
      testRate:   { windowMs: 60 * 1000, max: 5 },
      writeRate:  { windowMs: 60 * 60 * 1000, max: 20 },
      maxModelsReturned: 200,
      requestTimeoutMs: 30000,
    },
  },

  subjects: SUBJECTS,
  isVisionCapable,
  getPublicConfig,
});

// ── Startup log (never log secrets) ──────────────────────────────────

console.log(`[CONFIG] env=${config.env}, port=${config.port}`);
console.log(`[CONFIG] AI: ${config.ai.provider}/${config.ai.model}, search: ${config.search.enabled ? 'on' : 'off'}, moderation: ${config.moderation.provider}`);
console.log(`[CONFIG] CORS origins: ${config.cors.allowedOrigins.join(', ')}`);
console.log(`[CONFIG] Google OAuth: ${config.auth.googleClientId ? 'on' : 'off'}`);
console.log(`[CONFIG] BYOK: ${config.byok.enabled ? 'on' : 'off'}, server LLM: ${config.byok.allowServerDefault ? 'on' : 'off'}`);
if (config.geo.enabled) console.log(`[CONFIG] Geo tracking: on`);

// ── Public config helper (no secrets) ────────────────────────────────

function getPublicConfig() {
  return {
    env: config.env,
    aiProvider: config.ai.provider,
    aiModel: config.ai.model,
    searchEnabled: config.search.enabled,
    moderationProvider: config.moderation.provider,
    googleOAuthEnabled: !!config.auth.googleClientId,
    byokEnabled: config.byok.enabled,
  };
}

module.exports = config;
