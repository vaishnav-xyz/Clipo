const express = require('express');
const router = express.Router();
const { z } = require('zod');
const mongoose = require('mongoose');
const Report = require('../models/Report');
const auth = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const reportSchema = z.object({
  type: z.enum(['abuse', 'harmful_ai', 'bug', 'other']),
  content: z.string().trim().min(1, 'Content is required').max(2000, 'Content must be at most 2000 characters'),
  chatId: z.string().refine(
    (val) => !val || mongoose.Types.ObjectId.isValid(val),
    { message: 'Invalid chatId format' }
  ).optional(),
});

// POST /api/reports/submit — User submitting a report (accessible by all authenticated users)
// This route is mounted at /api/reports in index.js, outside the admin middleware.
router.post('/submit', auth, validate(reportSchema), async (req, res) => {
  try {
    const { type, content, chatId } = req.body;

    const report = await Report.create({
      reporterId: req.user._id,
      type,
      content,
      chatId: (chatId && mongoose.Types.ObjectId.isValid(chatId)) ? chatId : undefined,
      status: 'pending'
    });

    // Emit event to admins if online
    const io = req.app.get('io');
    if (io) {
      io.to('admin_room').emit('new_report', {
        id: report._id,
        type: report.type,
        reporter: req.user.name
      });
    }

    res.status(201).json({ message: 'Report submitted successfully', reportId: report._id });
  } catch (err) {
    console.error('Report submission error:', err);
    res.status(500).json({ message: 'Failed to submit report' });
  }
});

module.exports = router;
