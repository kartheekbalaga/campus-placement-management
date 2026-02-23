import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Resume from '../models/Resume.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOAD_DIR = path.join(__dirname, '../uploads');

const ensureUploadDir = () => {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
};

/**
 * @route   POST /api/resume/upload
 * @desc    Upload resume (student only)
 */
export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please select a file.',
      });
    }

    const doc = await Resume.create({
      userId: req.user.id,
      originalName: req.file.originalname,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
      docType: req.body.docType || 'Resume',
    });

    res.status(201).json({
      success: true,
      message: 'Resume uploaded successfully.',
      data: {
        resume: {
          _id: doc._id,
          originalName: doc.originalName,
          docType: doc.docType,
          size: doc.size,
          createdAt: doc.createdAt,
        },
      },
    });
  } catch (error) {
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload resume.',
    });
  }
};

/**
 * @route   GET /api/resume
 * @desc    List current user's resumes (student only)
 */
export const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: resumes.length,
      data: { resumes },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch resumes.',
    });
  }
};

/**
 * @route   GET /api/resume/:id/download
 * @desc    Download resume file
 */
export const downloadResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }

    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to download this file.',
      });
    }

    ensureUploadDir();
    const filePath = path.join(UPLOAD_DIR, resume.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'File not found on server.' });
    }

    res.download(filePath, resume.originalName, (err) => {
      if (err && !res.headersSent) {
        res.status(500).json({ success: false, message: 'Failed to download file.' });
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to download resume.',
    });
  }
};

/**
 * @route   DELETE /api/resume/:id
 * @desc    Delete resume
 */
export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }

    if (resume.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this file.',
      });
    }

    const filePath = path.join(UPLOAD_DIR, resume.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Resume.findByIdAndDelete(resume._id);

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete resume.',
    });
  }
};
