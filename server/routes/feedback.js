const express = require('express');
const router = express.Router();
const { z } = require('zod');
const Feedback = require('../models/Feedback');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const { validate, validateParamId } = require('../middleware/validate');

const feedbackSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Rating must be 1-5').max(5, 'Rating must be 1-5'),
  comment: z.string().trim().min(1, 'Comment is required').max(500, 'Comment must be at most 500 characters'),
});

const feedbackQuerySchema = z.object({
  rating: z.coerce.number().int().min(1).max(5).optional(),
});

// POST /api/feedback - Submit feedback (Authenticated)
router.post('/', auth, validate(feedbackSchema), async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const feedback = await Feedback.create({
      userId: req.user._id,
      name: req.user.name,
      rating,
      comment
    });

    res.status(201).json({ message: 'Feedback submitted successfully', feedback });
  } catch (err) {
    console.error('Submit feedback error:', err);
    res.status(500).json({ message: 'Failed to submit feedback' });
  }
});

// GET /api/feedback/stats - Get average rating (Public)
router.get('/stats', async (req, res) => {
  try {
    const stats = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalFeedback: { $sum: 1 }
        }
      }
    ]);

    const result = stats.length > 0 ? {
      averageRating: parseFloat(stats[0].averageRating.toFixed(1)),
      totalFeedback: stats[0].totalFeedback
    } : { averageRating: 0, totalFeedback: 0 };

    res.json(result);
  } catch (err) {
    console.error('Feedback stats error:', err);
    res.status(500).json({ message: 'Failed to fetch feedback stats' });
  }
});

// GET /api/feedback/public - Get feedback entries publicly (with star filter)
router.get('/public', validate(feedbackQuerySchema, 'query'), async (req, res) => {
  try {
    const { rating } = req.query;
    const query = {};
    if (rating) {
      query.rating = rating;
    }
    const feedbackList = await Feedback.find(query)
      .sort({ createdAt: -1 })
      .limit(30)
      .select('name rating comment createdAt');
    res.json({ feedbackList });
  } catch (err) {
    console.error('Public feedback list error:', err);
    res.status(500).json({ message: 'Failed to fetch public feedback list' });
  }
});

// GET /api/feedback - Get all feedback (Admin only)
router.get('/', auth, adminAuth, async (req, res) => {
  try {
    const feedbackList = await Feedback.find().sort({ createdAt: -1 }).populate('userId', 'name email');
    res.json({ feedbackList });
  } catch (err) {
    console.error('Admin feedback list error:', err);
    res.status(500).json({ message: 'Failed to fetch feedback list' });
  }
});

// DELETE /api/feedback/:id - Delete a feedback entry (Admin only)
router.delete('/:id', auth, adminAuth, validateParamId, async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }
    res.json({ message: 'Feedback deleted successfully' });
  } catch (err) {
    console.error('Delete feedback error:', err);
    res.status(500).json({ message: 'Failed to delete feedback' });
  }
});

module.exports = router;
