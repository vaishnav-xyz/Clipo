/**
 * Re-exports search from services/searchClient.js.
 * All pattern matching, regexes, and legacy heuristics have been removed in Phase 3B.
 */
const searchClient = require('../services/searchClient');

module.exports = searchClient;
