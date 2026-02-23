import User from '../models/User.js';
import bcrypt from 'bcryptjs';

/**
 * @route   PUT /api/users/update-profile
 * @desc    Update profile (student/recruiter). JWT required.
 */
export const updateProfile = async (req, res) => {
  try {
    const { name, branch, cgpa, skills, companyName } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name !== undefined) user.name = name.trim();
    if (user.role === 'student') {
      if (branch !== undefined) user.branch = branch?.trim() || null;
      if (cgpa !== undefined) user.cgpa = cgpa === '' || cgpa == null ? null : Number(cgpa);
      if (skills !== undefined) user.skills = Array.isArray(skills) ? skills : skills ? String(skills).split(',').map((s) => s.trim()).filter(Boolean) : [];
    }
    if (user.role === 'recruiter' && companyName !== undefined) {
      user.companyName = companyName?.trim() || null;
    }

    await user.save();

    const updated = await User.findById(user._id).select('-password -__v');
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { user: updated },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update profile.',
    });
  }
};

/**
 * @route   PUT /api/users/change-password
 * @desc    Change password. JWT required.
 */
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current password and new password.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters.',
      });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to change password.',
    });
  }
};

/**
 * @route   PUT /api/users/update-email
 * @desc    Update email. JWT required.
 */
export const updateEmail = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and current password.',
      });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Password is incorrect.',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing && existing._id.toString() !== req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Email is already in use.',
      });
    }

    user.email = email.toLowerCase().trim();
    await user.save();

    const updated = await User.findById(user._id).select('-password -__v');
    res.status(200).json({
      success: true,
      message: 'Email updated successfully.',
      data: { user: updated },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update email.',
    });
  }
};
