import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['remote', 'hybrid', 'onsite'],
    default: 'remote'
  },
  salaryRange: {
    type: String,
    required: true
  },
  requiredSkills: {
    type: [String],
    default: []
  },
  description: {
    type: String,
    required: true
  },
  externalApplyLink: {
    type: String,
    default: 'https://linkedin.com/jobs'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Job = mongoose.model('Job', jobSchema);
export default Job;
