import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  roleType: {
    type: String,
    required: true, // e.g. "HR", "JavaScript Developer", "Python Engineer", etc.
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 10
  },
  conversation: [
    {
      sender: {
        type: String,
        enum: ['ai', 'user'],
        required: true
      },
      text: {
        type: String,
        required: true
      },
      timestamp: {
        type: Date,
        default: Date.now
      }
    }
  ],
  feedback: {
    type: String,
    default: ''
  },
  improvements: {
    type: [String],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
