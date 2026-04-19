const Application = require('../models/Application');
const Job = require('../models/Job');

exports.applyForJob = async (req, res) => {
  try {
    const { jobId, resume, matchScore } = req.body;
    
    // Check if already applied
    const existing = await Application.findOne({ jobId, applicantId: req.user._id });
    if (existing) {
      return res.status(400).json({ message: 'Already applied for this job' });
    }

    const application = await Application.create({
      jobId,
      applicantId: req.user._id,
      resume,
      matchScore: matchScore || 0
    });

    const job = await Job.findById(jobId);
    if (job && global.io) {
      // Notify recruiter
      global.io.to(job.recruiterId.toString()).emit('notification', {
        message: `New application received for ${job.title}`,
        jobId: job._id
      });
    }

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicantId: req.user._id })
      .populate('jobId')
      .sort({ appliedAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    
    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('applicantId', 'name email skills experience')
      .sort({ matchScore: -1 }); // sort by ATS score
      
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id).populate('jobId');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.jobId.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    application.status = status;
    await application.save();

    if (global.io) {
      // Notify applicant
      global.io.to(application.applicantId.toString()).emit('notification', {
        message: `Your application status for ${application.jobId.title} is now ${status}`,
        applicationId: application._id
      });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
