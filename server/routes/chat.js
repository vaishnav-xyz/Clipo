const express = require('express');
const crypto = require('crypto');
const { z } = require('zod');
const ChatSession = require('../models/ChatSession');
const authMiddleware = require('../middleware/auth');
const { validate, validateParamId, escapeRegex } = require('../middleware/validate');
const searchClient = require('../services/searchClient');
const searchRateLimiter = require('../services/searchRateLimiter');
const { checkModeration } = require('../utils/moderationEngine');
const APIUsage = require('../models/APIUsage');
const User = require('../models/User');
const config = require('../api.config');
const { buildSystemPrompt, UNTRUSTED_RESULTS_RULE } = require('../prompts');
const { prepareModelConversation, formatSingleMessage, sanitizeAndMergeMessages } = require('../utils/conversationTrimmer');

const OPENAI_BASE = config.ai.baseUrl;
const MODEL = config.ai.model;

const WEB_SEARCH_TOOL = {
  type: 'function',
  function: {
    name: 'web_search',
    description: 'Search the web for current or specific information you do not reliably know: recent events, prices, scores, weather, software versions, people/companies, links. Do NOT search for stable general knowledge, math, coding help, writing, translation or casual chat. Write a focused standalone query using the whole conversation, so follow-up questions become complete queries.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'A focused standalone query using the whole conversation context.',
        },
        max_results: {
          type: 'integer',
          minimum: 1,
          maximum: 8,
          description: 'Number of results to retrieve (1 to 8).',
        },
        topic: {
          type: 'string',
          enum: ['general', 'news'],
          description: 'Topic type: general or news.',
        },
        include_images: {
          type: 'boolean',
          description: 'Whether to include related image results.',
        },
      },
      required: ['query'],
    },
  },
};

const getWebSearchTool = (mode = 'web') => ({
  type: 'function',
  function: {
    name: 'web_search',
    description: mode === 'deep'
      ? 'Perform comprehensive deep web research to retrieve thorough, multi-source external data and detailed articles. Formulate a focused standalone query.'
      : 'Search the web for current or specific information you do not reliably know: recent events, prices, scores, weather, software versions, people/companies, links. Do NOT search for stable general knowledge, math, coding help, writing, translation or casual chat. Write a focused standalone query using the whole conversation, so follow-up questions become complete queries.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'A focused standalone query using the whole conversation context.',
        },
        max_results: {
          type: 'integer',
          minimum: 1,
          maximum: 8,
          description: 'Number of results to retrieve (1 to 8).',
        },
        topic: {
          type: 'string',
          enum: ['general', 'news'],
          description: 'Topic type: general or news.',
        },
        include_images: {
          type: 'boolean',
          description: 'Whether to include related image results.',
        },
      },
      required: ['query'],
    },
  },
});

const WebSearchArgsSchema = z.object({
  query: z.string().min(1).max(300),
  max_results: z.coerce.number().int().min(1).max(8).optional(),
  topic: z.enum(['general', 'news']).optional(),
  include_images: z.boolean().optional(),
});

async function generateSmartTitle(content) {
  try {
    const apiKey = config.ai.apiKey;
    if (!apiKey) return null;

    const response = await fetch(`${OPENAI_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(config.ai.titleTimeoutMs || 5000),
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: 'You are a helpful assistant that generates short, descriptive titles for chat conversations. Return ONLY the title (3-5 words max), no quotes, no periods, no extra text.' },
          { role: 'user', content: `Summarize this message into a 3-5 word title: "${content}"` }
        ],
        max_tokens: 100
      })
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim();
  } catch (err) {
    console.error('Title generation error:', err);
    return null;
  }
}

/**
 * Fallback router call for providers/models without tool-calling support.
 */
async function runSearchRouter(recentMessages, apiKey, signal) {
  try {
    const response = await fetch(`${OPENAI_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal,
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        max_tokens: 150,
        messages: [
          {
            role: 'system',
            content: 'You are a search router. Decide if web search is needed for current or specific information not reliably known (recent events, live data, weather, scores, software versions, people/companies, links). Do NOT search for general knowledge, math, coding help, writing, translation or casual chat. Respond in JSON only: {"search": boolean, "query": string}. If search is false, query must be empty string.'
          },
          ...recentMessages.slice(-6).map(m => ({ role: m.role, content: typeof m.content === 'string' ? m.content : '' }))
        ]
      })
    });

    if (!response.ok) return { search: false, query: '' };
    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || '';

    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return { search: false, query: '' };

    const parsed = JSON.parse(jsonMatch[0]);
    if (parsed && typeof parsed.search === 'boolean') {
      const q = typeof parsed.query === 'string' ? parsed.query.trim().slice(0, 300) : '';
      return { search: parsed.search && q.length > 0, query: q };
    }
  } catch (err) {
    console.error('Search router fallback failed:', err.message);
  }
  return { search: false, query: '' };
}

function formatMessagesForModel(messages, systemPrompt, modelName = MODEL) {
  let prompt = systemPrompt || 'You are Clipo, a helpful AI assistant.';
  if (!prompt.includes(UNTRUSTED_RESULTS_RULE)) {
    prompt = `${prompt}\n\n${UNTRUSTED_RESULTS_RULE}`;
  }
  return prepareModelConversation({
    messages,
    systemPrompt: prompt,
    modelName,
    tokenBudget: config.ai.contextTokenBudget || 12000,
  });
}


const router = express.Router();
router.use(authMiddleware);

// ── Zod Schemas ──────────────────────────────────────────────────────

const sessionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  search: z.string().max(200).optional().default(''),
});

const createSessionSchema = z.object({
  subject: z.string().trim().max(100).optional().default('General'),
  title: z.string().trim().max(200).optional().default('New Chat'),
});

const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().max(config.limits.maxMessageChars).optional().default(''),
  imageUrl: z.string().url().max(4096).optional(),
  sources: z.array(z.object({
    title: z.string().max(500).optional(),
    url: z.string().url().max(2048).optional(),
    content: z.string().max(5000).optional(),
  })).max(20).optional(),
  images: z.array(z.object({
    url: z.string().url().max(2048).optional(),
    description: z.string().max(500).optional(),
  })).max(20).optional(),
});

const updateSessionSchema = z.object({
  messages: z.array(messageSchema).min(1).max(config.limits.maxMessagesPerRequest),
});

const streamSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system', 'tool']),
    content: z.string().max(config.limits.maxMessageChars).optional().default(''),
    imageUrl: z.string().url().max(4096).optional(),
    tool_call_id: z.string().max(200).optional(),
    tool_calls: z.any().optional(),
  })).min(1).max(config.limits.maxMessagesPerRequest),
  systemPrompt: z.string().max(10000).optional(), // ignored by server
  subject: z.string().trim().max(100).optional().default('General'),
  model: z.string().trim().max(100).optional(),
  searchMode: z.union([
    z.boolean(),
    z.enum(['normal', 'web', 'web_search', 'deep', 'deep_search', 'deep_web_search'])
  ]).optional(),
});

const shareSchema = z.object({
  isPublic: z.boolean().optional().default(true),
});

const patchSessionSchema = z.object({
  title: z.string().trim().max(200).optional(),
  subject: z.string().trim().max(100).optional(),
});

// GET /api/chat/sessions/stats
router.get('/sessions/stats', async (req, res) => {
  try {
    const defaultStats = { totalSessions: 0, totalMessages: 0 };
    const stats = await ChatSession.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          totalMessages: { $sum: { $size: { $ifNull: ["$messages", []] } } }
        }
      }
    ]);
    res.json(stats[0] || defaultStats);
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ message: 'Failed to fetch overall stats' });
  }
});

// GET /api/chat/sessions
router.get('/sessions', validate(sessionsQuerySchema, 'query'), async (req, res) => {
  try {
    const { page, limit, search } = req.query;
    const skip = (page - 1) * limit;

    const matchQuery = { userId: req.user._id };
    if (search) {
      matchQuery.title = { $regex: escapeRegex(search), $options: 'i' };
    }

    const sessions = await ChatSession.aggregate([
      { $match: matchQuery },
      { $sort: { updatedAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          subject: 1,
          title: 1,
          createdAt: 1,
          updatedAt: 1,
          messageCount: { $size: { $ifNull: ["$messages", []] } },
          lastMessage: {
            $let: {
              vars: { lastMsg: { $arrayElemAt: ["$messages", -1] } },
              in: { $substrCP: ["$$lastMsg.content", 0, 100] }
            }
          }
        }
      }
    ]);

    const total = await ChatSession.countDocuments(matchQuery);
    const formatted = sessions.map(s => ({
      ...s,
      lastMessage: s.lastMessage || ''
    }));

    res.json({
      sessions: formatted,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total
      }
    });
  } catch (err) {
    console.error('Get sessions error:', err);
    res.status(500).json({ message: 'Failed to fetch sessions' });
  }
});

// POST /api/chat/sessions
router.post('/sessions', validate(createSessionSchema), async (req, res) => {
  try {
    const { subject = 'General', title = 'New Chat' } = req.body;
    const session = await ChatSession.create({
      userId: req.user._id,
      subject,
      title,
      messages: []
    });
    res.status(201).json({ session });
  } catch (err) {
    console.error('Create session error:', err);
    res.status(500).json({ message: 'Failed to create session' });
  }
});

// GET /api/chat/sessions/:id
router.get('/sessions/:id', validateParamId, async (req, res) => {
  try {
    const session = await ChatSession.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }
    res.json({ session });
  } catch (err) {
    console.error('Get session error:', err);
    res.status(500).json({ message: 'Failed to fetch session' });
  }
});

// PUT /api/chat/sessions/:id
router.put('/sessions/:id', validateParamId, validate(updateSessionSchema), async (req, res) => {
  try {
    const { messages } = req.body;

    const session = await ChatSession.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Enforce max messages per session
    if (session.messages.length + messages.length > config.limits.maxMessagesPerSession) {
      return res.status(400).json({ message: 'Session message limit reached' });
    }

    const io = req.app.get('io');
    for (const msg of messages) {
      if (msg.role === 'user' && msg.content) {
        const mod = await checkModeration(msg.content, req.user._id, 'user', io);
        if (mod.riskLevel === 'critical') {
          return res.status(403).json({
            message: 'Message blocked by moderation system. Account restricted.',
            reason: mod.reason
          });
        }
      }
    }

    session.messages.push(...messages);

    if (session.title === 'New Chat' && session.messages.length > 0) {
      const firstUser = session.messages.find(m => m.role === 'user');
      if (firstUser) {
        session.title = firstUser.content.substring(0, 40) + (firstUser.content.length > 40 ? '...' : '');
        try {
          const smartTitle = await generateSmartTitle(firstUser.content);
          if (smartTitle) session.title = smartTitle;
        } catch (err) {
          console.error('Failed to generate smart title:', err);
        }
      }
    }

    await session.save();
    res.json({ session });
  } catch (err) {
    console.error('Update session error:', err);
    res.status(500).json({ message: 'Failed to update session' });
  }
});

// DELETE /api/chat/sessions/:id
router.delete('/sessions/:id', validateParamId, async (req, res) => {
  try {
    const session = await ChatSession.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json({ message: 'Session deleted' });
  } catch (err) {
    console.error('Delete session error:', err);
    res.status(500).json({ message: 'Failed to delete session' });
  }
});

// POST /api/chat/sessions/:id/share
router.post('/sessions/:id/share', validateParamId, validate(shareSchema), async (req, res) => {
  try {
    const session = await ChatSession.findOne({ _id: req.params.id, userId: req.user._id });
    if (!session) return res.status(404).json({ message: 'Session not found' });

    if (!session.shareId) {
      session.shareId = crypto.randomBytes(8).toString('hex');
    }
    session.isPublic = req.body.isPublic;
    await session.save();

    res.json({
      shareId: session.shareId,
      isPublic: session.isPublic,
      shareUrl: `/share/${session.shareId}`
    });
  } catch (err) {
    console.error('Share error:', err);
    res.status(500).json({ message: 'Failed to share session' });
  }
});

// POST /api/chat/stream — Fully model-driven tool loop streaming
router.post('/stream', validate(streamSchema), async (req, res) => {
  const clientAbortController = new AbortController();
  req.on('close', () => {
    clientAbortController.abort();
  });

  try {
    const { messages, subject = 'General', model: clientModel, searchMode } = req.body;
    const apiKey = config.ai.apiKey;

    if (!apiKey) {
      return res.status(500).json({ message: 'Server missing AI API key' });
    }

    const activeModel = clientModel || MODEL;
    const isVision = config.isVisionCapable(activeModel);

    const lastUserMessage = messages && messages.length > 0
      ? messages.filter(m => m.role === 'user').pop()
      : null;

    // Moderation check before streaming starts
    const io = req.app.get('io');
    const modCheck = await checkModeration(lastUserMessage ? lastUserMessage.content : '', req.user._id, 'user', io);
    if (modCheck.riskLevel === 'critical') {
      return res.status(403).json({
        message: 'Content flagged as dangerous. Your account has been restricted.',
        reason: modCheck.categories.join(', ')
      });
    }

    console.log('--- AI STREAM START (MODEL-DRIVEN SEARCH) ---');
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    if (res.flush) res.flush();

    // Determine effective search mode: 'normal' | 'web' | 'deep'
    let effectiveMode = 'normal';
    if (searchMode === 'deep' || searchMode === 'deep_search' || searchMode === 'deep_web_search') {
      effectiveMode = 'deep';
    } else if (searchMode === 'web' || searchMode === 'web_search' || searchMode === true) {
      effectiveMode = 'web';
    } else if (searchMode === 'normal' || searchMode === false) {
      effectiveMode = 'normal';
    } else {
      effectiveMode = Boolean(config.search?.enabled && (config.search?.apiKey || config.search?.tinyfishApiKey)) ? 'web' : 'normal';
    }

    const searchConfigured = effectiveMode === 'deep'
      ? Boolean(config.search?.tinyfishApiKey)
      : (effectiveMode === 'web' ? Boolean(config.search?.enabled && config.search?.apiKey) : false);

    const isSearchActive = effectiveMode !== 'normal' && searchConfigured;
    const maxRounds = config.search?.maxRounds || 3;
    let round = 0;
    let currentConversation = [...(messages || [])];
    let fullResponse = '';
    const startTime = Date.now();

    // Check rate limit at outset
    let quotaCheck = searchRateLimiter.checkLimit(req.user._id);
    if (isSearchActive && !quotaCheck.allowed) {
      res.write(`data: ${JSON.stringify({ type: 'status', message: `Search limit reached (${quotaCheck.reason}). Answering with existing knowledge.` })}\n\n`);
      if (res.flush) res.flush();
    }

    // Build the server-side system prompt
    const finalSystemPrompt = buildSystemPrompt(req.user, subject, {
      searchEnabled: isSearchActive && quotaCheck.allowed,
      searchMode: effectiveMode,
      visionEnabled: isVision,
    });

    let supportsToolCalling = true;

    while (round < maxRounds) {
      if (clientAbortController.signal.aborted) break;

      quotaCheck = searchRateLimiter.checkLimit(req.user._id);
      const canSendTools = isSearchActive && quotaCheck.allowed && supportsToolCalling && round < maxRounds;

      const formattedMsgs = prepareModelConversation({
        messages: currentConversation,
        systemPrompt: finalSystemPrompt,
        modelName: activeModel,
        tokenBudget: config.ai.contextTokenBudget || 12000,
      });

      const requestPayload = {
        model: activeModel,
        stream: true,
        messages: formattedMsgs,
        temperature: config.ai.temperature ?? 0.7,
        top_p: config.ai.topP ?? 1.0,
        max_tokens: config.ai.maxTokens || 8192,
      };

      if (canSendTools) {
        requestPayload.tools = [getWebSearchTool(effectiveMode)];
      }

      let headersTimeout = setTimeout(() => {
        console.warn(`[Chat] Upstream AI headers timeout (${config.ai.headersTimeoutMs || 60000}ms)`);
        clientAbortController.abort();
      }, config.ai.headersTimeoutMs || 60000);

      let aiResponse;
      try {
        aiResponse = await fetch(`${OPENAI_BASE}/chat/completions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          signal: clientAbortController.signal,
          body: JSON.stringify(requestPayload),
        });
      } catch (fetchErr) {
        if (clientAbortController.signal.aborted) break;
        throw fetchErr;
      } finally {
        clearTimeout(headersTimeout);
      }

      if (!aiResponse.ok) {
        const errorText = await aiResponse.text();
        console.error(`AI Provider error: ${aiResponse.status} - ${errorText}`);

        // Fallback for providers without tool calling support
        if (canSendTools && (aiResponse.status === 400 || aiResponse.status === 422)) {
          supportsToolCalling = false;
          console.warn('[Chat] Model does not support tool calling; falling back to one-shot search router.');

          const routerDecision = await runSearchRouter(currentConversation, apiKey, clientAbortController.signal);
          if (routerDecision.search && routerDecision.query) {
            const statusMsg = effectiveMode === 'deep' ? 'Performing deep web research...' : 'Searching the web...';
            res.write(`data: ${JSON.stringify({ type: 'status', message: statusMsg })}\n\n`);
            res.write(`data: ${JSON.stringify({ type: 'search_query', query: routerDecision.query })}\n\n`);
            if (res.flush) res.flush();

            searchRateLimiter.recordSearch(req.user._id);
            const searchData = await searchClient.search(routerDecision.query, {
              maxResults: config.search.maxResultsDefault || 5,
              topic: 'general',
              includeImages: effectiveMode !== 'deep',
              mode: effectiveMode,
              purpose: effectiveMode === 'deep' ? routerDecision.query : undefined,
            });

            if (searchData.images?.length > 0) {
              res.write(`data: ${JSON.stringify({ type: 'images', images: searchData.images })}\n\n`);
            }
            if (searchData.results?.length > 0) {
              res.write(`data: ${JSON.stringify({ type: 'sources', sources: searchData.results })}\n\n`);
            }
            if (res.flush) res.flush();

            currentConversation.push({
              role: 'tool',
              tool_call_id: 'router_search_1',
              content: searchData.content,
            });
          }

          // Restart round without tools
          round++;
          continue;
        }

        let userMsg = 'AI provider error';
        try {
          const parsedErr = JSON.parse(errorText);
          const rawMsg = parsedErr?.error?.message || (Array.isArray(parsedErr) ? parsedErr[0]?.error?.message : null);
          if (rawMsg) userMsg = rawMsg;
        } catch (_) {}

        if (aiResponse.status === 402) {
          userMsg = 'AI provider account balance is empty (Insufficient balance). Please top up credits.';
        } else if (aiResponse.status === 401) {
          userMsg = 'Invalid API key for the chosen AI provider. Please check your credentials.';
        } else if (aiResponse.status === 429) {
          userMsg = 'AI rate limit or quota exceeded. Please try again shortly.';
        } else if (aiResponse.status === 503) {
          userMsg = 'AI service temporarily experiencing high demand. Please retry in a few moments.';
        }

        if (!res.headersSent) {
          return res.status(aiResponse.status).json({ message: userMsg });
        } else {
          res.write(`data: ${JSON.stringify({ error: userMsg })}\n\n`);
          res.end();
          return;
        }
      }

      // Stream reader with idle timeout (60s without chunk)
      const reader = aiResponse.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let isToolRound = false;
      const toolCallsMap = {}; // index -> { id, name, arguments }

      let idleTimer = null;
      const resetIdleTimer = () => {
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
          console.warn('[Chat] Stream idle timeout (60s without chunk from provider)');
          clientAbortController.abort();
        }, config.ai.idleTimeoutMs || 60000);
      };
      resetIdleTimer();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          resetIdleTimer();

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed === 'data: [DONE]') continue;
            if (!trimmed.startsWith('data: ')) continue;

            try {
              const data = JSON.parse(trimmed.slice(6));
              const choice = data.choices?.[0];
              const delta = choice?.delta;
              const finishReason = choice?.finish_reason;

              if (finishReason === 'length') {
                res.write(`data: ${JSON.stringify({ type: 'finish_reason', reason: 'length' })}\n\n`);
              }

              // Check if model returned tool_calls
              if (delta?.tool_calls && Array.isArray(delta.tool_calls)) {
                isToolRound = true;
                for (const tc of delta.tool_calls) {
                  const idx = tc.index ?? 0;
                  if (!toolCallsMap[idx]) {
                    toolCallsMap[idx] = { id: tc.id || '', name: '', arguments: '' };
                  }
                  if (tc.id) toolCallsMap[idx].id = tc.id;
                  if (tc.function?.name) toolCallsMap[idx].name = tc.function.name;
                  if (tc.function?.arguments) toolCallsMap[idx].arguments += tc.function.arguments;
                  if (tc.extra_content) toolCallsMap[idx].extra_content = tc.extra_content;
                }
              } else if (!isToolRound) {
                // Direct content stream
                const content = delta?.content || '';
                if (content) {
                  fullResponse += content;
                }
                res.write(`${line}\n\n`);
                if (res.flush) res.flush();
              }
            } catch (_) {
              // Ignore malformed JSON chunks
            }
          }
        }
      } finally {
        if (idleTimer) clearTimeout(idleTimer);
      }

      // If not a tool round, final answer was streamed!
      if (!isToolRound) {
        break;
      }

      // Handle tool execution
      round++;
      const toolCallsList = Object.values(toolCallsMap);
      const searchCall = toolCallsList.find(tc => tc.name === 'web_search' || tc.name?.startsWith('web_search'));

      if (!searchCall) {
        // Unknown tool or empty tool call, break to prevent infinite loop
        break;
      }

      let parsedArgs = null;
      try {
        parsedArgs = JSON.parse(searchCall.arguments);
      } catch (parseErr) {
        console.warn('[Chat] Failed to parse tool arguments:', searchCall.arguments);
      }

      const validated = WebSearchArgsSchema.safeParse(parsedArgs || {});
      const toolCallId = searchCall.id || `call_${Date.now()}`;

      if (!validated.success) {
        console.warn('[Chat] Tool arguments failed Zod validation:', validated.error.issues);
        currentConversation.push({
          role: 'assistant',
          content: null,
          tool_calls: [{
            id: toolCallId,
            type: 'function',
            function: { name: 'web_search', arguments: searchCall.arguments }
          }]
        });
        currentConversation.push({
          role: 'tool',
          tool_call_id: toolCallId,
          content: 'search unavailable',
        });
        continue;
      }

      const { query, max_results, topic, include_images } = validated.data;

      // Emit SSE status and search_query event
      const statusText = effectiveMode === 'deep' ? 'Performing deep web research...' : 'Searching the web...';
      res.write(`data: ${JSON.stringify({ type: 'status', message: statusText })}\n\n`);
      res.write(`data: ${JSON.stringify({ type: 'search_query', query })}\n\n`);
      if (res.flush) res.flush();

      // Quota check before actual execution
      const currentQuota = searchRateLimiter.checkLimit(req.user._id);
      let searchData;

      if (!currentQuota.allowed) {
        res.write(`data: ${JSON.stringify({ type: 'status', message: `Search limit reached (${currentQuota.reason}).` })}\n\n`);
        searchData = { success: false, content: 'search unavailable', results: [], images: [] };
      } else {
        searchRateLimiter.recordSearch(req.user._id);
        searchData = await searchClient.search(query, {
          maxResults: max_results,
          topic,
          includeImages: effectiveMode === 'deep' ? false : (include_images ?? (subject === 'General')),
          mode: effectiveMode,
          purpose: effectiveMode === 'deep' ? query : undefined,
        });
      }

      if (searchData.images?.length > 0) {
        res.write(`data: ${JSON.stringify({ type: 'images', images: searchData.images })}\n\n`);
      }
      if (searchData.results?.length > 0) {
        res.write(`data: ${JSON.stringify({ type: 'sources', sources: searchData.results })}\n\n`);
      }
      if (res.flush) res.flush();

      // Append assistant tool_call message and role:'tool' message
      const toolCallItem = {
        id: toolCallId,
        type: 'function',
        function: { name: 'web_search', arguments: JSON.stringify(validated.data) }
      };
      if (searchCall.extra_content) {
        toolCallItem.extra_content = searchCall.extra_content;
      }

      currentConversation.push({
        role: 'assistant',
        content: null,
        tool_calls: [toolCallItem]
      });

      currentConversation.push({
        role: 'tool',
        tool_call_id: toolCallId,
        content: searchData.content || 'search unavailable',
      });
    }

    res.write(`data: ${JSON.stringify({ type: 'status', message: '' })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
    console.log('--- AI STREAM END ---');

    // Usage logging
    const endTime = Date.now();
    const promptText = messages.map(m => m.content).join(' ');
    const promptTokens = Math.ceil(promptText.length / 4);
    const completionTokens = Math.ceil(fullResponse.length / 4);

    APIUsage.create({
      userId: req.user._id,
      model: activeModel,
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens,
      responseTime: endTime - startTime,
      estimatedCost: (promptTokens + completionTokens) * 0.000002
    }).catch(err => console.error('API Usage log error:', err));

    User.findByIdAndUpdate(req.user._id, {
      $inc: { 'tokenUsage.total': promptTokens + completionTokens, 'tokenUsage.today': promptTokens + completionTokens },
      $set: { 'tokenUsage.lastUpdated': new Date() }
    }).catch(() => null);

    if (io) {
      io.to('admin_room').emit('live_chat', {
        userId: req.user._id,
        userName: req.user.name,
        prompt: lastUserMessage?.content?.substring(0, 50),
        tokens: promptTokens + completionTokens
      });
    }

  } catch (err) {
    if (clientAbortController.signal.aborted) {
      console.log('Client aborted request.');
      return;
    }
    console.error('Stream error:', err);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Failed to stream response' });
    } else {
      res.write(`data: ${JSON.stringify({ error: err.name === 'TimeoutError' ? 'Connection timed out. Please try again.' : 'Network error occurred.' })}\n\n`);
      res.end();
    }
  }
});

// PATCH /api/chat/sessions/:id
router.patch('/sessions/:id', validateParamId, validate(patchSessionSchema), async (req, res) => {
  try {
    const { title, subject } = req.body;
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (subject !== undefined) updateData.subject = subject;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    const session = await ChatSession.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updateData,
      { new: true }
    );

    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json({ session });
  } catch (err) {
    console.error('Update session error:', err);
    res.status(500).json({ message: 'Failed to update session' });
  }
});

module.exports = router;
module.exports.WEB_SEARCH_TOOL = WEB_SEARCH_TOOL;
module.exports.WebSearchArgsSchema = WebSearchArgsSchema;
module.exports.formatMessagesForModel = formatMessagesForModel;
