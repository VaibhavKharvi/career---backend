import express from 'express';
import Job from '../models/Job.js';
import User from '../models/User.js';
import { authenticate, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/jobs
// @desc    Get all jobs with search and filter capabilities
router.get('/', authenticate, async (req, res) => {
  try {
    const { search } = req.query;
    
    let query = {};
    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } },
          { requiredSkills: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });
    return res.status(200).json(jobs);
  } catch (error) {
    console.error('Fetch jobs API error:', error);
    return res.status(500).json({ message: 'Server fetch jobs failure.', error: error.message });
  }
});

// @route   GET /api/jobs/recommendations
// @desc    Get custom job recommendations based on user skills
router.get('/recommendations', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const userSkills = user.skills.map(s => s.toLowerCase().trim());

    const allJobs = await Job.find({});
    
    // Compute matching score for each job
    const recommendedJobs = allJobs.map(job => {
      if (job.requiredSkills.length === 0) {
        return { ...job._doc, matchPercentage: 40 }; // baseline if no skills specified
      }

      const matchingSkills = job.requiredSkills.filter(skill =>
        userSkills.some(us => us.includes(skill.toLowerCase()) || skill.toLowerCase().includes(us))
      );

      const matchPercent = Math.round((matchingSkills.length / job.requiredSkills.length) * 100);
      
      // return detailed payload
      return {
        ...job._doc,
        matchPercentage: Math.max(matchPercent, 10) // minimum baseline of 10%
      };
    });

    // Sort by high match percentage
    recommendedJobs.sort((a, b) => b.matchPercentage - a.matchPercentage);

    // Limit to top 15 jobs
    return res.status(200).json(recommendedJobs.slice(0, 15));
  } catch (error) {
    console.error('Job recommendations API error:', error);
    return res.status(500).json({ message: 'Server job recommendations failure.', error: error.message });
  }
});

// @route   POST /api/jobs/save/:id
// @desc    Toggle save/unsave job for user
router.post('/save/:id', authenticate, async (req, res) => {
  try {
    const jobId = req.params.id;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job listing not found.' });
    }

    const isSaved = user.savedJobs.includes(jobId);
    if (isSaved) {
      // Unsave
      user.savedJobs = user.savedJobs.filter(id => id.toString() !== jobId);
      await user.save();
      return res.status(200).json({ message: 'Job unsaved successfully.', saved: false, savedJobs: user.savedJobs });
    } else {
      // Save
      user.savedJobs.push(jobId);
      await user.save();
      return res.status(200).json({ message: 'Job saved successfully.', saved: true, savedJobs: user.savedJobs });
    }
  } catch (error) {
    console.error('Toggle save job API error:', error);
    return res.status(500).json({ message: 'Server bookmark operation failure.', error: error.message });
  }
});

// ================= ADMIN CREDENTIALED CRUD ENDPOINTS =================

// @route   POST /api/jobs
// @desc    Admin only: Create a new job listing
router.post('/', authenticate, adminOnly, async (req, res) => {
  try {
    const { title, company, location, type, salaryRange, requiredSkills, description, externalApplyLink } = req.body;

    if (!title || !company || !location || !salaryRange || !description) {
      return res.status(400).json({ message: 'Please supply title, company, location, salaryRange, and description.' });
    }

    const newJob = new Job({
      title,
      company,
      location,
      type: type || 'remote',
      salaryRange,
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
      description,
      externalApplyLink: externalApplyLink || 'https://linkedin.com/jobs'
    });

    await newJob.save();
    return res.status(201).json({ message: 'New job created successfully.', job: newJob });
  } catch (error) {
    console.error('Admin create job API error:', error);
    return res.status(500).json({ message: 'Server failed to write job.', error: error.message });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Admin only: Update a job listing
router.put('/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const jobId = req.params.id;
    const { title, company, location, type, salaryRange, requiredSkills, description, externalApplyLink } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job listing not found.' });
    }

    if (title !== undefined) job.title = title;
    if (company !== undefined) job.company = company;
    if (location !== undefined) job.location = location;
    if (type !== undefined) job.type = type;
    if (salaryRange !== undefined) job.salaryRange = salaryRange;
    if (requiredSkills !== undefined) job.requiredSkills = Array.isArray(requiredSkills) ? requiredSkills : requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
    if (description !== undefined) job.description = description;
    if (externalApplyLink !== undefined) job.externalApplyLink = externalApplyLink;

    await job.save();
    return res.status(200).json({ message: 'Job updated successfully.', job });
  } catch (error) {
    console.error('Admin update job API error:', error);
    return res.status(500).json({ message: 'Server failed to modify job.', error: error.message });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Admin only: Delete a job listing
router.delete('/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const jobId = req.params.id;
    const job = await Job.findByIdAndDelete(jobId);

    if (!job) {
      return res.status(404).json({ message: 'Job listing not found.' });
    }

    return res.status(200).json({ message: 'Job deleted successfully.', jobId });
  } catch (error) {
    console.error('Admin delete job API error:', error);
    return res.status(500).json({ message: 'Server failed to erase job.', error: error.message });
  }
});

export default router;
