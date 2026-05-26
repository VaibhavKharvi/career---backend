import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { getCareerRecommendations, analyzeSkillGap, generateRoadmap } from '../utils/aiMockEngine.js';

const router = express.Router();

// @route   POST /api/career/recommend
// @desc    Get AI-based career recommendations
router.post('/recommend', authenticate, async (req, res) => {
  try {
    const { education, skills, interests, experienceLevel, preferredWorkType } = req.body;

    const skillsStr = Array.isArray(skills) ? skills.join(',') : (skills || '');
    const interestsStr = Array.isArray(interests) ? interests.join(',') : (interests || '');

    const recommendations = getCareerRecommendations(
      education || req.user.education,
      skillsStr || (req.user.skills ? req.user.skills.join(',') : ''),
      interestsStr || '',
      experienceLevel || req.user.experienceLevel,
      preferredWorkType || 'remote'
    );

    return res.status(200).json(recommendations);
  } catch (error) {
    console.error('Career recommendations API error:', error);
    return res.status(500).json({ message: 'Server career recommendations failure.', error: error.message });
  }
});

// @route   POST /api/career/skill-gap
// @desc    Analyze gaps between user skills and target role
router.post('/skill-gap', authenticate, async (req, res) => {
  try {
    const { targetRole, userSkills } = req.body;

    if (!targetRole) {
      return res.status(400).json({ message: 'Target career path role must be provided.' });
    }

    const skillsArray = Array.isArray(userSkills) 
      ? userSkills 
      : (userSkills ? userSkills.split(',').map(s => s.trim()) : req.user.skills);

    const gapReport = analyzeSkillGap(skillsArray || [], targetRole);

    return res.status(200).json(gapReport);
  } catch (error) {
    console.error('Skill gap API error:', error);
    return res.status(500).json({ message: 'Server skill gap analysis failure.', error: error.message });
  }
});

// @route   POST /api/career/roadmap
// @desc    Generate personalized learning roadmap
router.post('/roadmap', authenticate, async (req, res) => {
  try {
    const { targetRole } = req.body;

    if (!targetRole) {
      return res.status(400).json({ message: 'Target role is required for roadmap generation.' });
    }

    const roadmapData = generateRoadmap(targetRole);

    return res.status(200).json(roadmapData);
  } catch (error) {
    console.error('Roadmap generator API error:', error);
    return res.status(500).json({ message: 'Server roadmap generation failure.', error: error.message });
  }
});

export default router;
