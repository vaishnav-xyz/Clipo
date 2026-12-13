const config = require('../api.config');

const usageMap = new Map();

/**
 * Clean up timestamps older than 24 hours for a user.
 */
function cleanupOldEntries(timestamps, now) {
  const oneDayAgo = now - 24 * 60 * 60 * 1000;
  return timestamps.filter(ts => ts > oneDayAgo);
}

/**
 * Check if the user has search quota remaining.
 *
 * @param {string} userId
 * @returns {{ allowed: boolean, reason?: 'hourly' | 'daily', limit?: number, count?: number }}
 */
function checkLimit(userId) {
  if (!userId) return { allowed: true };

  const limits = config.search?.limits || { perHour: 30, perDay: 100 };
  const perHour = limits.perHour || 30;
  const perDay = limits.perDay || 100;

  const now = Date.now();
  let timestamps = usageMap.get(String(userId)) || [];
  timestamps = cleanupOldEntries(timestamps, now);
  usageMap.set(String(userId), timestamps);

  const oneHourAgo = now - 60 * 60 * 1000;
  const hourCount = timestamps.filter(ts => ts > oneHourAgo).length;
  if (hourCount >= perHour) {
    return {
      allowed: false,
      reason: 'hourly',
      limit: perHour,
      count: hourCount,
    };
  }

  const dayCount = timestamps.length;
  if (dayCount >= perDay) {
    return {
      allowed: false,
      reason: 'daily',
      limit: perDay,
      count: dayCount,
    };
  }

  return { allowed: true };
}

/**
 * Records a completed search event for a user.
 *
 * @param {string} userId
 */
function recordSearch(userId) {
  if (!userId) return;
  const key = String(userId);
  const now = Date.now();
  let timestamps = usageMap.get(key) || [];
  timestamps = cleanupOldEntries(timestamps, now);
  timestamps.push(now);
  usageMap.set(key, timestamps);
}

/**
 * Reset rate limit tracker (useful for testing or admin reset).
 */
function reset(userId) {
  if (userId) {
    usageMap.delete(String(userId));
  } else {
    usageMap.clear();
  }
}

module.exports = {
  checkLimit,
  recordSearch,
  reset,
};
