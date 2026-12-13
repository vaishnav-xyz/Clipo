const { z } = require('zod');
const mongoose = require('mongoose');

/**
 * Escape special regex characters in a user-supplied string.
 * Prevents NoSQL injection and ReDoS via $regex operators.
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Zod refinement: validates a string is a valid MongoDB ObjectId.
 */
const objectIdString = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: 'Invalid ID format' }
);

/**
 * Express middleware factory that validates req.body, req.query, or req.params
 * against a Zod schema.
 *
 * @param {z.ZodType} schema  – Zod schema
 * @param {'body'|'query'|'params'} source – which part of the request to validate
 * @returns {Function} Express middleware
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      return res.status(400).json({
        message: `Validation error: ${firstIssue.path.join('.')} — ${firstIssue.message}`
      });
    }
    // Replace the source with parsed (coerced/trimmed) values
    req[source] = result.data;
    next();
  };
}

/**
 * Middleware that validates req.params.id is a valid MongoDB ObjectId.
 */
function validateParamId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: 'Invalid ID format' });
  }
  next();
}

module.exports = {
  validate,
  validateParamId,
  escapeRegex,
  objectIdString,
};
