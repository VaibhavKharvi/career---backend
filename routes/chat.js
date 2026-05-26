import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { generateChatResponse } from '../utils/aiMockEngine.js';

const router = express.Router();

// @route   POST /api/chat/query
// @desc    Get career counselor coach dynamic chat answer
router.post('/query', authenticate, async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ message: 'A chat query input must be supplied.' });
    }

    const responseText = generateChatResponse(query);

    return res.status(200).json({
      query,
      response: responseText,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('AI chat query API error:', error);
    return res.status(500).json({ message: 'Server chat query simulation failure.', error: error.message });
  }
});

export default router;
