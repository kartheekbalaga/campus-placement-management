import User from '../models/User.js';
import Company from '../models/Company.js';
import Application from '../models/Application.js';

/**
 * @route   GET /api/admin/students
 * @desc    List all students (admin only)
 */
export const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password -__v')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: { students },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch students.',
    });
  }
};

/**
 * @route   GET /api/admin/students/:id
 * @desc    Get single student profile (admin only)
 */
export const getStudentById = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' })
      .select('-password -__v');

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    res.status(200).json({
      success: true,
      data: { student },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch student.',
    });
  }
};

/**
 * @route   DELETE /api/admin/students/:id
 * @desc    Delete student (admin only). Also deletes their applications.
 */
export const deleteStudent = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    await Application.deleteMany({ studentId: student._id });
    await User.findByIdAndDelete(student._id);

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete student.',
    });
  }
};

/**
 * @route   GET /api/admin/stats
 * @desc    Admin dashboard: total students, total companies (jobs), placement rate.
 *          Placement rate = (students with at least one Selected application / total students) * 100.
 */
export const getStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalCompanies = await Company.countDocuments();
    const activeOpenings = await Company.countDocuments({ status: 'Active' });
    const totalApplications = await Application.countDocuments();

    // Placed = distinct students who have at least one application with status 'Selected'
    const placedStudentIds = await Application.distinct('studentId', {
      status: 'Selected',
    });
    const placedCount = placedStudentIds.length;

    const placementRate =
      totalStudents > 0
        ? Math.round((placedCount / totalStudents) * 100)
        : 0;

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalCompanies,
        activeOpenings,
        totalApplications,
        placedStudents: placedCount,
        placementRate,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch admin stats.',
    });
  }
};
