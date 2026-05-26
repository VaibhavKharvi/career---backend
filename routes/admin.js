import express from 'express';
import { authenticate, adminOnly } from '../middleware/auth.js';
import User from '../models/User.js';
import Job from '../models/Job.js';
import Resume from '../models/Resume.js';
import Interview from '../models/Interview.js';

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, adminOnly);

// @route   GET /api/admin/stats
// @desc    Get aggregate dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'candidate' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalJobs = await Job.countDocuments();
    const totalResumes = await Resume.countDocuments();
    const totalInterviews = await Interview.countDocuments();

    // Average readiness score
    const readinessAgg = await User.aggregate([
      { $match: { role: 'candidate' } },
      { $group: { _id: null, avgScore: { $avg: '$readinessScore' } } }
    ]);
    const avgReadiness = readinessAgg.length > 0 ? Math.round(readinessAgg[0].avgScore) : 0;

    // Recent registrations (last 5)
    const recentUsers = await User.find({ role: 'candidate' })
      .select('name email createdAt readinessScore targetRole')
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      totalUsers,
      totalAdmins,
      totalJobs,
      totalResumes,
      totalInterviews,
      avgReadiness,
      recentUsers
    });
  } catch (error) {
    console.error('Admin stats API error:', error);
    return res.status(500).json({ message: 'Failed to fetch admin stats.', error: error.message });
  }
});

// @route   GET /api/admin/resumes
// @desc    Get all resume analyses across all users
router.get('/resumes', async (req, res) => {
  try {
    const resumes = await Resume.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    return res.status(200).json(resumes);
  } catch (error) {
    console.error('Admin resumes API error:', error);
    return res.status(500).json({ message: 'Failed to fetch resumes.', error: error.message });
  }
});

// @route   GET /api/admin/interviews
// @desc    Get all interview sessions across all users
router.get('/interviews', async (req, res) => {
  try {
    const interviews = await Interview.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    return res.status(200).json(interviews);
  } catch (error) {
    console.error('Admin interviews API error:', error);
    return res.status(500).json({ message: 'Failed to fetch interviews.', error: error.message });
  }
});

// @route   GET /api/admin/recent-activity
// @desc    Get latest 5 resumes + 5 interviews combined
router.get('/recent-activity', async (req, res) => {
  try {
    const recentResumes = await Resume.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const recentInterviews = await Interview.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const activity = [
      ...recentResumes.map(r => ({ type: 'resume', user: r.userId?.name || 'Unknown', email: r.userId?.email || '', detail: `ATS Score: ${r.atsScore}`, fileName: r.fileName, date: r.createdAt })),
      ...recentInterviews.map(i => ({ type: 'interview', user: i.userId?.name || 'Unknown', email: i.userId?.email || '', detail: `Score: ${i.score}/10`, roleType: i.roleType, date: i.createdAt }))
    ];

    activity.sort((a, b) => new Date(b.date) - new Date(a.date));

    return res.status(200).json(activity.slice(0, 10));
  } catch (error) {
    console.error('Admin recent activity API error:', error);
    return res.status(500).json({ message: 'Failed to fetch activity.', error: error.message });
  }
});

export default router;
