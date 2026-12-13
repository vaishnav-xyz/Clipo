// src/utils/chatStream.js
// Client-side chat stream consumer

/**
 * Streams chat responses from the Clipo backend (/api/chat/stream).
 * System prompts are built and managed strictly on the server.
 * Uses an idle-based timeout (60s without a chunk) instead of a hard total wall-clock cutoff.
 */
export const streamChatResponse = ({
  messages,
  subject = 'General',
  model,
  searchMode,
  onChunk,
  onSources,
  onImages,
  onStatus,
  onSearchQuery,
  onFinishReason,
  onDone,
  onError,
  abortSignal,
}) => {
  const token = localStorage.getItem('clipo_token');
  const internalController = new AbortController();

  // If external abort signal provided, listen to it
  if (abortSignal) {
    if (abortSignal.aborted) {
      internalController.abort();
    } else {
      abortSignal.addEventListener('abort', () => internalController.abort(), { once: true });
    }
  }

  // Idle timeout: resets on every chunk received
  const IDLE_TIMEOUT_MS = 60000;
  let idleTimeoutId = null;

  const resetIdleTimer = () => {
    if (idleTimeoutId) clearTimeout(idleTimeoutId);
    idleTimeoutId = setTimeout(() => {
      internalController.abort();
      onError?.('Stream idle timeout. The server took too long between chunks.');
    }, IDLE_TIMEOUT_MS);
  };

  resetIdleTimer();

  return (async () => {
    try {
      const payload = {
        messages: messages.map(m => ({
          role: m.role,
          content: typeof m.content === 'string' ? m.content : '',
          imageUrl: m.imageUrl || undefined,
          tool_call_id: m.tool_call_id || undefined,
          tool_calls: m.tool_calls || undefined,
        })),
        subject,
      };

      if (model) payload.model = model;
      if (searchMode !== undefined) payload.searchMode = searchMode;

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
        signal: internalController.signal,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        onError?.(err?.message || `API error: ${response.status}`);
        return false;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullContent = '';
      let streamError = null;
      let detectedFinishReason = null;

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
          const dataStr = trimmed.slice(6);
          if (dataStr === '[DONE]') continue;

          try {
            const json = JSON.parse(dataStr);

            if (json.error) {
              streamError = json.error;
              continue;
            }

            if (json.type === 'sources') {
              onSources?.(json.sources);
              continue;
            }

            if (json.type === 'images') {
              onImages?.(json.images);
              continue;
            }

            if (json.type === 'status') {
              onStatus?.(json.message);
              continue;
            }

            if (json.type === 'search_query') {
              onSearchQuery?.(json.query);
              continue;
            }

            if (json.type === 'finish_reason') {
              detectedFinishReason = json.reason;
              onFinishReason?.(json.reason);
              continue;
            }

            const finishReason = json.choices?.[0]?.finish_reason;
            if (finishReason) {
              detectedFinishReason = finishReason;
              onFinishReason?.(finishReason);
            }

            const delta = json.choices?.[0]?.delta?.content || '';
            if (delta) {
              fullContent += delta;
              onChunk?.(delta, fullContent);
            }
          } catch (_) {
            // ignore malformed chunk
          }
        }
      }

      if (streamError) {
        onError?.(typeof streamError === 'string' ? streamError : 'AI provider error.');
        return false;
      }

      await onDone?.(fullContent, { finishReason: detectedFinishReason });
      return true;
    } catch (err) {
      if (err.name === 'AbortError' || internalController.signal.aborted) {
        // If aborted by user / signal, still finalize partial response
        return false;
      }
      onError?.(err.message || 'Network error. Please check your connection.');
      return false;
    } finally {
      if (idleTimeoutId) clearTimeout(idleTimeoutId);
    }
  })();
};
