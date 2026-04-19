const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['seeker', 'recruiter', 'admin'], default: 'seeker' },
  
  // Job Seeker Fields
  skills: [{ type: String }],
  education: { type: String },
  experience: { type: String },
  resume: { type: String }, // Path or URL to the resume file
  
  // Recruiter Fields
  companyName: { type: String },
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
