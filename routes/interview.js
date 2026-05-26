import express from 'express';
import { authenticate } from '../middleware/auth.js';
import Interview from '../models/Interview.js';
import User from '../models/User.js';
import { INTERVIEW_QUESTIONS, evaluateInterviewAnswer } from '../utils/aiMockEngine.js';

const router = express.Router();

// @route   GET /api/interview/questions
// @desc    Get mock questions based on type and role
router.get('/questions', authenticate, async (req, res) => {
  try {
    const { type, role } = req.query; // type: "HR" or "Technical", role: "Software Engineer (Full Stack)", etc.

    if (type === 'HR') {
      return res.status(200).json({ questions: INTERVIEW_QUESTIONS.HR });
    }

    if (type === 'Technical') {
      const techRole = role || req.user.targetRole || "Software Engineer (Full Stack)";
      const questions = INTERVIEW_QUESTIONS.Technical[techRole] || INTERVIEW_QUESTIONS.Technical["Software Engineer (Full Stack)"];
      return res.status(200).json({ questions });
    }

    return res.status(400).json({ message: 'Type query parameter must be either HR or Technical.' });
  } catch (error) {
    console.error('Fetch interview questions API error:', error);
    return res.status(500).json({ message: 'Server fetch questions failure.', error: error.message });
  }
});

// @route   POST /api/interview/evaluate
// @desc    Evaluate single question answer
router.post('/evaluate', authenticate, async (req, res) => {
  try {
    const { question, answer } = req.body;

    if (!question || !answer) {
      return res.status(400).json({ message: 'Please supply a question and a candidate answer.' });
    }

    const evaluation = evaluateInterviewAnswer(question, answer);
    return res.status(200).json(evaluation);
  } catch (error) {
    console.error('Evaluate answer API error:', error);
    return res.status(500).json({ message: 'Server answer evaluation failure.', error: error.message });
  }
});

// @route   POST /api/interview/save
// @desc    Save mock interview session report
router.post('/save', authenticate, async (req, res) => {
  try {
    const { roleType, score, conversation, feedback, improvements } = req.body;

    if (!roleType || score === undefined) {
      return res.status(400).json({ message: 'Missing core interview details (roleType, score).' });
    }

    const newSession = new Interview({
      userId: req.user.id,
      roleType,
      score,
      conversation: conversation || [],
      feedback: feedback || '',
      improvements: improvements || []
    });

    await newSession.save();

    // Increment readiness score slightly on successful interviews!
    const user = await User.findById(req.user.id);
    if (user) {
      // successful session gives positive bump
      const bump = score >= 8 ? 5 : (score >= 5 ? 2 : 0);
      user.readinessScore = Math.min(user.readinessScore + bump, 98);
      await user.save();
    }

    return res.status(201).json({
      message: 'Interview session saved successfully.',
      session: newSession,
      updatedReadinessScore: user ? user.readinessScore : 30
    });
  } catch (error) {
    console.error('Save session API error:', error);
    return res.status(500).json({ message: 'Server save session failure.', error: error.message });
  }
});

// @route   GET /api/interview/history
// @desc    Get user interview practice history
router.get('/history', authenticate, async (req, res) => {
  try {
    const history = await Interview.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json(history);
  } catch (error) {
    console.error('Fetch interview history API error:', error);
    return res.status(500).json({ message: 'Server interview history fetch failure.', error: error.message });
  }
});

export default router;
