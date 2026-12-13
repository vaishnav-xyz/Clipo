const { tavily } = require('@tavily/core');
const config = require('../api.config');

let tvly = null;
if (config.search?.apiKey) {
  try {
    tvly = tavily({ apiKey: config.search.apiKey });
  } catch (err) {
    console.error('[SearchClient] Failed to initialize Tavily client:', err.message);
  }
}

/**
 * Strips HTML tags and entities from raw snippet/title text.
 */
function stripHtml(input) {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Validates that a string is a valid http or https URL.
 */
function isValidHttpUrl(string) {
  if (!string || typeof string !== 'string') return false;
  try {
    const parsed = new URL(string);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

/**
 * Normalizes and filters image results.
 */
function normalizeImages(rawImages = []) {
  const seen = new Set();
  const normalized = [];

  for (const item of rawImages) {
    const url = typeof item === 'string' ? item : item?.url;
    if (!isValidHttpUrl(url)) continue;
    if (seen.has(url)) continue;
    seen.add(url);

    normalized.push({
      url,
      description: typeof item === 'object' && item?.description ? stripHtml(item.description) : '',
    });

    if (normalized.length >= 8) break;
  }

  return normalized;
}

/**
 * Formats search results into numbered XML-like <result index url title> blocks.
 * HTML stripped, each snippet cut to ~1200 chars, total text capped at ~8000 chars.
 */
function formatResults(rawResults = []) {
  const validResults = [];
  const resultBlocks = [];
  let currentTotalLength = 0;
  const MAX_SNIPPET_LENGTH = 1200;
  const MAX_TOTAL_LENGTH = 8000;

  let index = 1;
  for (const item of rawResults) {
    if (!item || !isValidHttpUrl(item.url)) continue;

    const title = stripHtml(item.title || 'Untitled');
    const rawContent = item.content || item.snippet || '';
    const snippet = stripHtml(rawContent).slice(0, MAX_SNIPPET_LENGTH);

    const block = `<result index="${index}" url="${item.url}" title="${title}">\n${snippet}\n</result>`;

    if (currentTotalLength + block.length > MAX_TOTAL_LENGTH && resultBlocks.length > 0) {
      break;
    }

    resultBlocks.push(block);
    currentTotalLength += block.length;

    validResults.push({
      index,
      url: item.url,
      title,
      content: snippet,
    });

    index++;
  }

  const content = resultBlocks.length > 0 ? resultBlocks.join('\n\n') : 'No results found.';
  return { content, validResults };
}

/**
 * Performs deep web research using TinyFish API.
 *
 * @param {string} query
 * @param {object} options
 * @returns {Promise<{ success: boolean, content: string, results: Array, images: Array }>}
 */
async function searchTinyFish(query, options = {}) {
  const apiKey = options.apiKey || config.search?.tinyfishApiKey || '';
  if (!apiKey) {
    return {
      success: false,
      content: 'Deep web search unavailable: missing search API key',
      results: [],
      images: [],
    };
  }

  const timeoutMs = parseInt(options.timeoutMs || config.search?.timeoutMs || 15000, 10);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = new URL('https://api.search.tinyfish.ai');
    url.searchParams.set('query', query);
    if (options.purpose) {
      url.searchParams.set('purpose', String(options.purpose).slice(0, 2000));
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text();
      console.error(`[SearchClient] TinyFish error: ${response.status} - ${errText}`);
      return {
        success: false,
        content: 'Deep web search failed.',
        results: [],
        images: [],
      };
    }

    const data = await response.json();
    const rawResults = Array.isArray(data.results) ? data.results : [];

    if (rawResults.length === 0) {
      return {
        success: true,
        content: 'No results found on deep web research.',
        results: [],
        images: [],
      };
    }

    const { content, validResults } = formatResults(rawResults);
    return {
      success: true,
      content,
      results: validResults,
      images: [],
    };
  } catch (err) {
    clearTimeout(timeoutId);
    console.error(`[SearchClient] TinyFish search error for "${query}":`, err.message);
    return {
      success: false,
      content: 'Deep web search unavailable',
      results: [],
      images: [],
    };
  }
}

/**
 * Performs Tavily web search with timeout and sanitization.
 */
async function searchTavily(query, options = {}) {
  if (!config.search?.enabled || !tvly) {
    return {
      success: false,
      content: 'search unavailable',
      results: [],
      images: [],
    };
  }

  const maxResults = Math.min(Math.max(parseInt(options.maxResults || config.search.maxResultsDefault || 5, 10), 1), 8);
  const topic = options.topic === 'news' ? 'news' : 'general';
  const includeImages = Boolean(options.includeImages);
  const timeoutMs = parseInt(options.timeoutMs || config.search.timeoutMs || 10000, 10);

  try {
    const searchPromise = tvly.search(query, {
      searchDepth: 'advanced',
      maxResults,
      topic,
      includeImages,
    });

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Search timed out')), timeoutMs)
    );

    const response = await Promise.race([searchPromise, timeoutPromise]);

    if (!response || !Array.isArray(response.results) || response.results.length === 0) {
      return {
        success: true,
        content: 'No results found.',
        results: [],
        images: [],
      };
    }

    const { content, validResults } = formatResults(response.results);
    const images = includeImages ? normalizeImages(response.images || []) : [];

    return {
      success: true,
      content,
      results: validResults,
      images,
    };
  } catch (err) {
    console.error(`[SearchClient] Search failed for query "${query}":`, err.message);
    return {
      success: false,
      content: 'search unavailable',
      results: [],
      images: [],
    };
  }
}

/**
 * Unified search dispatcher:
 * - If options.mode === 'deep' or options.provider === 'tinyfish': TinyFish API
 * - Otherwise: Tavily Web Search
 */
async function search(query, options = {}) {
  if (options.mode === 'deep' || options.provider === 'tinyfish') {
    return searchTinyFish(query, options);
  }
  return searchTavily(query, options);
}

module.exports = {
  search,
  searchTavily,
  searchTinyFish,
  formatResults,
  stripHtml,
  isValidHttpUrl,
  normalizeImages,
};
