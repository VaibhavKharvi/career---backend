import express from 'express';
import Resume from '../models/Resume.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { analyzeResume } from '../utils/aiMockEngine.js';

const router = express.Router();

// @route   POST /api/resume/analyze
// @desc    Analyze resume text and save report
router.post('/analyze', authenticate, async (req, res) => {
  try {
    const { fileName, resumeText } = req.body;

    if (!fileName) {
      return res.status(400).json({ message: 'A file name must be provided.' });
    }

    // Call dynamic evaluation engine
    const analysis = analyzeResume(fileName, resumeText || "");

    const newResumeReport = new Resume({
      userId: req.user.id,
      fileName,
      atsScore: analysis.atsScore,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      missingKeywords: analysis.missingKeywords,
      formattingSuggestions: analysis.formattingSuggestions,
      actionableTips: analysis.actionableTips
    });

    await newResumeReport.save();

    // Dynamically update candidate profile readiness score in user database
    // Formula: ATS Score has a strong weight on readiness
    const user = await User.findById(req.user.id);
    if (user) {
      // average of old score and new ATS score to smooth it out
      const calculatedReadiness = Math.round((user.readinessScore * 0.4) + (analysis.atsScore * 0.6));
      user.readinessScore = Math.min(Math.max(calculatedReadiness, 20), 98);
      
      // Seed missing keywords into the user's missing skills checklist if applicable
      await user.save();
    }

    return res.status(201).json({
      message: 'Resume analyzed successfully.',
      report: newResumeReport,
      updatedReadinessScore: user ? user.readinessScore : 30
    });
  } catch (error) {
    console.error('Analyze resume API error:', error);
    return res.status(500).json({ message: 'Server resume analysis failure.', error: error.message });
  }
});

// @route   GET /api/resume/history
// @desc    Get current user resume analysis history
router.get('/history', authenticate, async (req, res) => {
  try {
    const history = await Resume.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json(history);
  } catch (error) {
    console.error('Fetch resume history API error:', error);
    return res.status(500).json({ message: 'Server resume history fetch failure.', error: error.message });
  }
});

export default router;
