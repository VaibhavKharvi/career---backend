import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Import modular API routers
import authRoutes from './routes/auth.js';
import resumeRoutes from './routes/resume.js';
import careerRoutes from './routes/career.js';
import interviewRoutes from './routes/interview.js';
import jobsRoutes from './routes/jobs.js';
import chatRoutes from './routes/chat.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Apply middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Dynamic request logger for developers
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

// Root index verification route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the AI-Powered Career Counseling Platform API server!',
    status: 'online',
    timestamp: new Date()
  });
});

// Express fallback 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.url}` });
});

// Express central error handler
app.use((err, req, res, next) => {
  console.error('Fatal Server error:', err.stack);
  res.status(500).json({
    message: 'Internal Server Error. Something collapsed under the hood.',
    error: err.message
  });
});

// MongoDB Connection and Server bootstrapping
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/career_counseling';

console.log(`Initializing MongoDB connection to: ${mongoUri}...`);
mongoose.connect(mongoUri)
  .then(() => {
    console.log('MongoDB connection established successfully.');
    app.listen(PORT, () => {
      console.log(`=============================================================`);
      console.log(`   CAREER AI API SERVER ONLINE AND LISTENING ON PORT ${PORT}`);
      console.log(`   ENVIRONMENT: DEVELOPMENT`);
      console.log(`=============================================================`);
    });
  })
  .catch((err) => {
    console.error('CRITICAL: Database connection failed. Aborting bootstrap process.');
    console.error(err);
    process.exit(1);
  });
