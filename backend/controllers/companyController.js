import Company from '../models/Company.js';
import Application from '../models/Application.js';

/**
 * @route   POST /api/companies
 * @desc    Post a new job (recruiter only)
 */
export const postJob = async (req, res) => {
  try {
    const { companyName, minCGPA, requiredSkills, jobRole, openings, status, applicationType, applicationLink } = req.body;

    if (!companyName || minCGPA == null || !jobRole || openings == null) {
      return res.status(400).json({
        success: false,
        message: 'Please provide companyName, minCGPA, jobRole, and openings.',
      });
    }

    const appType = applicationType === 'external' ? 'external' : 'internal';
    const job = await Company.create({
      companyName,
      minCGPA: Number(minCGPA),
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : requiredSkills ? [requiredSkills] : [],
      jobRole,
      openings: Number(openings),
      status: status || 'Active',
      applicationType: appType,
      applicationLink: appType === 'external' ? (applicationLink || '').trim() || null : null,
      createdBy: req.user.id,
    });

    const populated = await Company.findById(job._id).populate('createdBy', 'name email companyName');

    res.status(201).json({
      success: true,
      message: 'Job posted successfully.',
      data: { job: populated },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to post job.',
    });
  }
};

/**
 * @route   GET /api/companies
 * @desc    List jobs with applicant counts. Students see eligible jobs.
 *          Recruiters use ?my=true. Optional ?status=Active|Closed.
 */
export const getJobs = async (req, res) => {
  try {
    const { status, my } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (req.user.role === 'recruiter' && my === 'true') {
      filter.createdBy = req.user.id;
    }

    if (req.user.role === 'student') {
      const studentCgpa = req.user.cgpa;
      if (typeof studentCgpa !== 'number') {
        return res.status(200).json({
          success: true,
          count: 0,
          data: { jobs: [] },
          message: 'Update your CGPA in profile to see eligible companies.',
        });
      }
      filter.minCGPA = { $lte: studentCgpa };
    }

    const jobs = await Company.find(filter)
      .populate('createdBy', 'name email companyName')
      .sort({ createdAt: -1 })
      .lean();

    const jobIds = jobs.map((j) => j._id);

    const counts = await Application.aggregate([
      { $match: { companyId: { $in: jobIds } } },
      {
        $group: {
          _id: '$companyId',
          applicantCount: { $sum: 1 },
          appliedCount: { $sum: { $cond: [{ $eq: ['$status', 'Applied'] }, 1, 0] } },
          shortlistedCount: { $sum: { $cond: [{ $in: ['$status', ['Shortlisted', 'Interview']] }, 1, 0] } },
          selectedCount: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
        },
      },
    ]);

    const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c]));

    let result = jobs.map((job) => {
      const c = countMap[job._id.toString()] || { applicantCount: 0, appliedCount: 0, shortlistedCount: 0, selectedCount: 0 };
      return {
        ...job,
        applicantCount: c.applicantCount,
        appliedCount: c.appliedCount,
        shortlistedCount: c.shortlistedCount,
        selectedCount: c.selectedCount,
      };
    });

    if (req.user.role === 'student') {
      const studentSkills = req.user.skills || [];
      const studentSkillsLower = studentSkills.map((s) => String(s).toLowerCase());
      result = result.filter((job) => {
        const required = job.requiredSkills || [];
        if (required.length === 0) return true;
        return required.some((r) => {
          const rLower = String(r).toLowerCase();
          return studentSkillsLower.includes(rLower) || studentSkills.includes(r);
        });
      });
    }

    res.status(200).json({
      success: true,
      count: result.length,
      data: { jobs: result },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch jobs.',
    });
  }
};

/**
 * @route   GET /api/companies/:id
 * @desc    Get single job by ID (with applicant counts)
 */
export const getJobById = async (req, res) => {
  try {
    const job = await Company.findById(req.params.id).populate('createdBy', 'name email companyName').lean();
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    const counts = await Application.aggregate([
      { $match: { companyId: job._id } },
      {
        $group: {
          _id: null,
          applicantCount: { $sum: 1 },
          appliedCount: { $sum: { $cond: [{ $eq: ['$status', 'Applied'] }, 1, 0] } },
          shortlistedCount: { $sum: { $cond: [{ $in: ['$status', ['Shortlisted', 'Interview']] }, 1, 0] } },
          selectedCount: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
        },
      },
    ]);
    const c = counts[0] || {};
    const jobWithCounts = {
      ...job,
      applicantCount: c.applicantCount ?? 0,
      appliedCount: c.appliedCount ?? 0,
      shortlistedCount: c.shortlistedCount ?? 0,
      selectedCount: c.selectedCount ?? 0,
    };
    res.status(200).json({
      success: true,
      data: { job: jobWithCounts },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch job.',
    });
  }
};

/**
 * @route   PATCH /api/companies/:id
 * @desc    Update job (e.g. status Active/Closed). Only the recruiter who created the job can update it.
 */
export const updateJob = async (req, res) => {
  try {
    let job = await Company.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const isRecruiterOwner = job.createdBy.toString() === req.user.id;
    if (!isRecruiterOwner) {
      return res.status(403).json({
        success: false,
        message: 'Only the recruiter who created this job can update it.',
      });
    }

    const allowed = ['companyName', 'minCGPA', 'requiredSkills', 'jobRole', 'openings', 'status', 'applicationType', 'applicationLink'];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) job[key] = req.body[key];
    });

    await job.save();
    job = await Company.findById(job._id).populate('createdBy', 'name email companyName');

    res.status(200).json({
      success: true,
      message: 'Job updated successfully.',
      data: { job },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update job.',
    });
  }
};

/**
 * @route   DELETE /api/companies/:id
 * @desc    Delete job (recruiter who created only). Also deletes related applications.
 */
export const deleteJob = async (req, res) => {
  try {
    const job = await Company.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const isRecruiterOwner = job.createdBy.toString() === req.user.id;
    if (!isRecruiterOwner) {
      return res.status(403).json({
        success: false,
        message: 'Only the recruiter who created this job can delete it.',
      });
    }

    await Application.deleteMany({ companyId: job._id });
    await Company.findByIdAndDelete(job._id);

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete job.',
    });
  }
};

/**
 * @route   GET /api/companies/:id/applications
 * @desc    List applications for a job (recruiter who created or admin)
 */
export const getJobApplications = async (req, res) => {
  try {
    const job = await Company.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const isRecruiterOwner = job.createdBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isRecruiterOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view applications for this job.',
      });
    }

    const applications = await Application.find({ companyId: req.params.id })
      .populate('studentId', 'name email branch cgpa skills')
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
