import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticate, adminOnly } from '../middleware/auth.js';

const router = express.Router();

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId }, 
    process.env.JWT_SECRET || 'super_secret_jwt_key_career_ai_2026', 
    { expiresIn: '7d' }
  );
};

// @route   POST /api/auth/register
// @desc    Register a new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please supply name, email, and password.' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'A user with that email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: 'candidate',
      readinessScore: 30
    });

    await newUser.save();
    
    // Auto-login upon registration
    const token = generateToken(newUser._id);
    
    // Strip password from returned user details
    const userResponse = await User.findById(newUser._id).select('-password');

    return res.status(201).json({
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Registration API error:', error);
    return res.status(500).json({ message: 'Server registration failure.', error: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user and get token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please supply email and password.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Incorrect password.' });
    }

    const token = generateToken(user._id);
    const userResponse = await User.findById(user._id).select('-password');

    return res.status(200).json({
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Login API error:', error);
    return res.status(500).json({ message: 'Server login failure.', error: error.message });
  }
});

// @route   GET /api/auth/profile
// @desc    Get user profile data
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password').populate('savedJobs');
    return res.status(200).json(user);
  } catch (error) {
    console.error('Fetch profile API error:', error);
    return res.status(500).json({ message: 'Server profile fetch error.', error: error.message });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile data
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { name, targetRole, skills, experienceLevel, education, bio, theme, readinessScore } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User profile not found.' });
    }

    // Assign properties safely
    if (name !== undefined) user.name = name;
    if (targetRole !== undefined) user.targetRole = targetRole;
    if (skills !== undefined) user.skills = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim()).filter(Boolean);
    if (experienceLevel !== undefined) user.experienceLevel = experienceLevel;
    if (education !== undefined) user.education = education;
    if (bio !== undefined) user.bio = bio;
    if (theme !== undefined) user.theme = theme;
    if (readinessScore !== undefined) user.readinessScore = readinessScore;

    await user.save();

    const updatedUser = await User.findById(user._id).select('-password').populate('savedJobs');
    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile API error:', error);
    return res.status(500).json({ message: 'Server profile update error.', error: error.message });
  }
});

// @route   PUT /api/auth/change-password
// @desc    Change password
router.put('/change-password', authenticate, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Supply old and new passwords.' });
    }

    const user = await User.findById(req.user.id);
    
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect existing password.' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({ message: 'Password modified successfully.' });
  } catch (error) {
    console.error('Password change API error:', error);
    return res.status(500).json({ message: 'Server password update error.', error: error.message });
  }
});

// @route   GET /api/auth/users
// @desc    Admin only: fetch all registered candidates
router.get('/users', authenticate, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'candidate' }).select('-password').sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (error) {
    console.error('Fetch users list API error:', error);
    return res.status(500).json({ message: 'Server user lists fetch error.', error: error.message });
  }
});

// @route   GET /api/auth/users/:id
// @desc    Admin only: get single user details
router.get('/users/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').populate('savedJobs');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.status(200).json(user);
  } catch (error) {
    console.error('Fetch single user API error:', error);
    return res.status(500).json({ message: 'Server user fetch error.', error: error.message });
  }
});

// @route   PUT /api/auth/users/:id/role
// @desc    Admin only: update a user's role
router.put('/users/:id/role', authenticate, adminOnly, async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !['candidate', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Valid role required: candidate or admin.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.role = role;
    await user.save();

    const updatedUser = await User.findById(user._id).select('-password');
    return res.status(200).json({ message: 'User role updated.', user: updatedUser });
  } catch (error) {
    console.error('Update user role API error:', error);
    return res.status(500).json({ message: 'Server role update error.', error: error.message });
  }
});

// @route   DELETE /api/auth/users/:id
// @desc    Admin only: delete a user account
router.delete('/users/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Prevent deleting yourself
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account.' });
    }

    await User.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'User deleted successfully.', userId: req.params.id });
  } catch (error) {
    console.error('Delete user API error:', error);
    return res.status(500).json({ message: 'Server user delete error.', error: error.message });
  }
});

export default router;
