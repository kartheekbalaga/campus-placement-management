import Application from '../models/Application.js';
import Company from '../models/Company.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

/**
 * @route   POST /api/applications
 * @desc    Apply to a job (student only)
 */
export const applyToJob = async (req, res) => {
  try {
    const { companyId } = req.body;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide companyId (job id).',
      });
    }

    const job = await Company.findById(companyId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (job.status !== 'Active') {
      return res.status(400).json({
        success: false,
        message: 'This job is no longer accepting applications.',
      });
    }

    if (job.applicationType === 'external') {
      return res.status(400).json({
        success: false,
        message: 'This job uses external application. Please use the provided application link.',
      });
    }

    const student = await User.findById(req.user.id);
    if (student.cgpa != null && student.cgpa < job.minCGPA) {
      return res.status(400).json({
        success: false,
        message: `Minimum CGPA required is ${job.minCGPA}.`,
      });
    }

    // At least one skill must match requiredSkills (if company has required skills)
    const requiredSkills = (job.requiredSkills || []).map((s) => String(s).toLowerCase());
    const studentSkills = (student.skills || []).map((s) => String(s).toLowerCase());
    if (requiredSkills.length > 0) {
      const hasMatch = requiredSkills.some((r) => studentSkills.includes(r));
      if (!hasMatch) {
        return res.status(400).json({
          success: false,
          message: 'You do not meet the required skills for this job.',
        });
      }
    }

    // Prevent duplicate applications (also enforced by unique index on Application)
    const existing = await Application.findOne({
      studentId: req.user.id,
      companyId,
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this job.',
      });
    }

    const application = await Application.create({
      studentId: req.user.id,
      companyId,
      status: 'Applied',
    });

    const populated = await Application.findById(application._id)
      .populate('studentId', 'name email branch cgpa skills')
      .populate('companyId', 'companyName jobRole openings minCGPA');

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: { application: populated },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this job.',
      });
    }
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit application.',
    });
  }
};

/**
 * @route   GET /api/applications
 * @desc    List applications - student: own; recruiter/admin: filter by companyId or all
 */
export const getApplications = async (req, res) => {
  try {
    const { companyId, status } = req.query;
    const filter = {};

    if (req.user.role === 'student') {
      filter.studentId = req.user.id;
    } else {
      if (companyId) filter.companyId = companyId;
    }
    if (status) filter.status = status;

    const applications = await Application.find(filter)
      .populate('studentId', 'name email branch cgpa skills')
      .populate('companyId', 'companyName jobRole openings minCGPA status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: { applications },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch applications.',
    });
  }
};

/**
 * @route   GET /api/applications/:id
 * @desc    Get single application by ID
 */
export const getApplicationById = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('studentId', 'name email branch cgpa skills')
      .populate('companyId', 'companyName jobRole openings minCGPA createdBy');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const isStudent = req.user.role === 'student' && application.studentId._id.toString() === req.user.id;
    const job = await Company.findById(application.companyId._id);
    const isRecruiterOwner = job && job.createdBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isRecruiterOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application.',
      });
    }

    res.status(200).json({
      success: true,
      data: { application },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch application.',
    });
  }
};

/**
 * @route   PATCH /api/applications/:id
 * @desc    Update application status (recruiter who owns the job or admin)
 */
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, interviewDate } = req.body;

    const application = await Application.findById(req.params.id).populate('companyId');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const job = application.companyId;
    const isRecruiterOwner = job.createdBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isRecruiterOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this application.',
      });
    }

    const validStatuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
    if (status !== undefined) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Status must be one of: ${validStatuses.join(', ')}.`,
        });
      }
      application.status = status;
    }
    if (interviewDate !== undefined) application.interviewDate = interviewDate;

    await application.save();

    const populated = await Application.findById(application._id)
      .populate('studentId', 'name email branch cgpa skills')
      .populate('companyId', 'companyName jobRole openings minCGPA');

    const studentId = populated.studentId._id || populated.studentId;
    const companyName = populated.companyId?.companyName || 'Company';
    const jobRole = populated.companyId?.jobRole || 'Role';

    let message = '';
    if (status === 'Shortlisted') message = `Your application for ${companyName} ${jobRole} has been shortlisted`;
    else if (status === 'Interview') message = `Interview scheduled for ${companyName} ${jobRole}`;
    else if (status === 'Selected') message = `Congratulations! You have been selected for ${companyName} ${jobRole}`;
    else if (status === 'Rejected') message = `Your application for ${companyName} ${jobRole} was not successful`;

    if (message) {
      await Notification.create({
        userId: studentId,
        relatedType: status === 'Interview' ? 'interview' : 'application',
        relatedId: application._id,
        message,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully.',
      data: { application: populated },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update application.',
    });
  }
};

/**
 * @route   DELETE /api/applications/:id
 * @desc    Delete application (recruiter who owns job, admin, or student who applied)
 */
export const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate('companyId');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const isStudent = req.user.role === 'student' && application.studentId.toString() === req.user.id;
    const job = application.companyId;
    const isRecruiterOwner = job && job.createdBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isRecruiterOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this application.',
      });
    }

    await Application.findByIdAndDelete(application._id);

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete application.',
    });
  }
};
