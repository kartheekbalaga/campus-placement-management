import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    originalName: {
      type: String,
      required: [true, 'Original filename is required'],
    },
    filename: {
      type: String,
      required: [true, 'Stored filename is required'],
      unique: true,
    },
    mimetype: {
      type: String,
      default: 'application/pdf',
    },
    size: {
      type: Number,
      required: true,
    },
    docType: {
      type: String,
      enum: ['Resume', 'Cover Letter', 'Portfolio', 'Other'],
      default: 'Resume',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export default mongoose.model('Resume', resumeSchema);
