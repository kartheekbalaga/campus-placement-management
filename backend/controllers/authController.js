import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (admin, student, or recruiter)
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, role, branch, cgpa, skills, companyName } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, password, and role.',
      });
    }

    const validRoles = ['admin', 'student', 'recruiter'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be admin, student, or recruiter.',
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists.',
      });
    }

    const userData = {
      name,
      email,
      password,
      role,
      skills: Array.isArray(skills) ? skills : skills ? [skills] : [],
    };

    if (role === 'student') {
      if (branch) userData.branch = branch;
      if (cgpa != null) userData.cgpa = cgpa;
    }

    if (role === 'recruiter' && companyName) {
      userData.companyName = companyName;
    }

    const user = await User.create(userData);

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          branch: user.branch,
          cgpa: user.cgpa,
          skills: user.skills,
          companyName: user.companyName,
        },
        token,
        expiresIn: process.env.JWT_EXPIRE || '7d',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Registration failed.',
    });
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Login user and return JWT
 */
export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Optional: validate that login role matches user role (for role-specific login UI)
    if (role && role !== user.role) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This account is registered as ${user.role}.`,
      });
    }

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          branch: user.branch,
          cgpa: user.cgpa,
          skills: user.skills,
          companyName: user.companyName,
        },
        token,
        expiresIn: process.env.JWT_EXPIRE || '7d',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Login failed.',
    });
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged-in user (protected)
 */
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch user.',
    });
  }
};
