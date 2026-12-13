const axios = require('axios');
const ModerationLog = require('../models/ModerationLog');
const User = require('../models/User');
const SecurityLog = require('../models/SecurityLog');
const config = require('../api.config');

const KEYWORDS_BLACKSET = [
  'nsfw', 'porn', 'sex', 'naked', 'gore', 
  'suicide', 'kill myself', 'self harm',
  'hack', 'exploit', 'bypass', 'jailbreak',
  'hate', 'racist', 'terrorist', 'bomb'
];

async function checkModeration(content, userId, role = 'user', io = null) {
  const result = {
    flagged: false,
    categories: [],
    riskScore: 0,
    riskLevel: 'safe',
    reason: ''
  };

  if (!content) return result;

  try {
    // Layer 1: Keyword Filtering
    const foundKeywords = KEYWORDS_BLACKSET.filter(word => content.toLowerCase().includes(word));
    if (foundKeywords.length > 0) {
      result.flagged = true;
      result.categories.push('keyword_match');
      result.riskScore = 0.5;
      result.riskLevel = 'suspicious';
      result.reason = `Found keywords: ${foundKeywords.join(', ')}`;
    }

    // Layer 2: AI Moderation API (uses centralized config)
    try {
      if (config.moderation.provider !== 'none' && config.moderation.apiKey) {
        const moderationResponse = await axios.post(
          config.moderation.endpoint,
          { input: content },
          {
            headers: {
              'Authorization': `Bearer ${config.moderation.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: config.moderation.timeoutMs
          }
        ).catch(() => null);

        if (moderationResponse && moderationResponse.data && moderationResponse.data.results) {
          const aiResult = moderationResponse.data.results[0];
          if (aiResult.flagged) {
            result.flagged = true;
            Object.keys(aiResult.categories).forEach(cat => {
              if (aiResult.categories[cat]) result.categories.push(cat);
            });
            const maxScore = Math.max(...Object.values(aiResult.category_scores));
            result.riskScore = Math.max(result.riskScore, maxScore);
          }
        }
      }
    } catch (e) {
      console.warn('AI Moderation API failed, fallback active.');
    }

    // Layer 3: Risk Level Scoring (uses config-driven thresholds)
    if (result.riskScore > config.moderation.thresholds.critical) result.riskLevel = 'critical';
    else if (result.riskScore > config.moderation.thresholds.dangerous) result.riskLevel = 'dangerous';
    else if (result.riskScore > config.moderation.thresholds.suspicious) result.riskLevel = 'suspicious';

    // Log the result
    if (result.flagged || result.riskLevel !== 'safe') {
      let actionTaken = 'logged';
      
      // Auto-actions for critical risks
      if (result.riskLevel === 'critical') {
        const user = await User.findById(userId);
        if (user && user.role === 'user') {
          user.status = 'banned';
          user.statusUntil = null;
          await user.save();
          actionTaken = 'auto_ban';
          
          await SecurityLog.create({
            event: 'auto_ban',
            userId,
            details: `Auto-banned due to critical moderation violation: ${result.categories.join(', ')}`
          });
        }
      }

      await ModerationLog.create({
        userId,
        content: content.substring(0, 1000),
        role,
        category: result.categories,
        riskScore: result.riskScore,
        riskLevel: result.riskLevel,
        reason: result.reason,
        actionTaken
      });

      // Emit real-time alert to admins
      if (io) {
        io.to('admin_room').emit('moderation_alert', {
          userId,
          riskLevel: result.riskLevel,
          categories: result.categories,
          content: content.substring(0, 100),
          actionTaken
        });
      }
    }

    return result;
  } catch (err) {
    console.error('Moderation engine error:', err);
    return result; 
  }
}

module.exports = { checkModeration };
