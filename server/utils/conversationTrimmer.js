// server/utils/conversationTrimmer.js
const { isVisionCapable } = require('../api.config');

/**
 * Estimates tokens using chars / 3.5 heuristic.
 * Safe, fast, zero external dependencies.
 */
function estimateTokens(text) {
  if (!text || typeof text !== 'string') return 0;
  return Math.ceil(text.length / 3.5);
}

/**
 * Estimates tokens for an individual chat message object.
 */
function estimateMessageTokens(msg) {
  if (!msg) return 0;
  let tokens = 4; // overhead for message boundary & role

  if (typeof msg.content === 'string') {
    tokens += estimateTokens(msg.content);
  } else if (Array.isArray(msg.content)) {
    for (const part of msg.content) {
      if (part.type === 'text') {
        tokens += estimateTokens(part.text);
      } else if (part.type === 'image_url') {
        tokens += 250; // standard low/medium detail image token estimate
      }
    }
  }

  if (msg.tool_calls) {
    tokens += estimateTokens(JSON.stringify(msg.tool_calls));
  }

  return tokens;
}

/**
 * Cleans message history:
 * - Drops empty/whitespace-only messages (except assistant with tool_calls or tool outputs).
 * - Merges consecutive messages with the exact same role.
 */
function sanitizeAndMergeMessages(messages) {
  if (!Array.isArray(messages)) return [];

  const cleaned = [];

  for (const m of messages) {
    if (!m) continue;
    const role = m.role;

    // Check if message is essentially empty
    const hasText = typeof m.content === 'string' && m.content.trim().length > 0;
    const hasArrayContent = Array.isArray(m.content) && m.content.length > 0;
    const hasImage = Boolean(m.imageUrl);
    const hasToolCalls = Boolean(m.tool_calls && (!Array.isArray(m.tool_calls) || m.tool_calls.length > 0));
    const isTool = role === 'tool';

    if (!hasText && !hasArrayContent && !hasImage && !hasToolCalls && !isTool) {
      continue; // Skip empty message
    }

    // Merge consecutive same-role text messages (user with user, assistant with assistant)
    const prev = cleaned[cleaned.length - 1];
    if (
      prev &&
      prev.role === role &&
      !prev.tool_calls &&
      !m.tool_calls &&
      !prev.imageUrl &&
      !m.imageUrl &&
      typeof prev.content === 'string' &&
      typeof m.content === 'string'
    ) {
      prev.content = `${prev.content}\n\n${m.content.trim()}`;
    } else {
      cleaned.push({ ...m });
    }
  }

  return cleaned;
}

/**
 * Formats a message for the upstream model (handling vision if applicable).
 */
function formatSingleMessage(m, isVision) {
  if (m.role === 'tool') {
    return {
      role: 'tool',
      tool_call_id: m.tool_call_id || '',
      content: m.content || '',
    };
  }

  if (m.role === 'assistant' && m.tool_calls) {
    return {
      role: 'assistant',
      content: m.content || null,
      tool_calls: m.tool_calls,
    };
  }

  if (m.imageUrl && isVision) {
    return {
      role: m.role,
      content: [
        { type: 'text', text: m.content || 'What is in this image?' },
        { type: 'image_url', image_url: { url: m.imageUrl } },
      ],
    };
  }

  return {
    role: m.role,
    content: typeof m.content === 'string' ? m.content : '',
  };
}

/**
 * Prepares the conversation array trimmed to fit the token budget:
 * - Always keeps system prompt at index 0.
 * - Always keeps the first user message for initial intent/context.
 * - Fits the most recent messages up to the token budget.
 * - Inserts a condensed note if middle messages were omitted.
 */
function prepareModelConversation({
  messages,
  systemPrompt,
  modelName,
  tokenBudget = 12000,
}) {
  const isVision = isVisionCapable(modelName);
  const sanitized = sanitizeAndMergeMessages(messages);

  const systemMsg = { role: 'system', content: systemPrompt };
  const systemTokens = estimateMessageTokens(systemMsg);

  if (sanitized.length === 0) {
    return [systemMsg];
  }

  // Find first user message
  const firstUserIdx = sanitized.findIndex(m => m.role === 'user');
  let firstUserMsg = null;
  let remainingSanitized = [...sanitized];

  if (firstUserIdx !== -1) {
    firstUserMsg = sanitized[firstUserIdx];
    // Remaining messages after removing the first user message
    remainingSanitized.splice(firstUserIdx, 1);
  }

  const firstUserTokens = firstUserMsg ? estimateMessageTokens(firstUserMsg) : 0;
  let availableBudget = tokenBudget - systemTokens - firstUserTokens - 50; // 50 margin

  // Work backwards from the newest message to collect recent messages that fit
  const collectedRecent = [];
  let middleDropped = false;

  for (let i = remainingSanitized.length - 1; i >= 0; i--) {
    const msg = remainingSanitized[i];
    const msgTokens = estimateMessageTokens(msg);

    if (availableBudget - msgTokens < 0) {
      middleDropped = true;
      break;
    }

    availableBudget -= msgTokens;
    collectedRecent.unshift(msg);
  }

  // Check if any messages between first user message and collected recent were dropped
  if (remainingSanitized.length > collectedRecent.length) {
    middleDropped = true;
  }

  const result = [systemMsg];

  if (firstUserMsg) {
    result.push(formatSingleMessage(firstUserMsg, isVision));
  }

  if (middleDropped) {
    result.push({
      role: 'system',
      content: '[Earlier conversation condensed for length]',
    });
  }

  for (const m of collectedRecent) {
    result.push(formatSingleMessage(m, isVision));
  }

  return result;
}

module.exports = {
  estimateTokens,
  estimateMessageTokens,
  sanitizeAndMergeMessages,
  formatSingleMessage,
  prepareModelConversation,
};
