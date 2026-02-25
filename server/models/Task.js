/**
 * Task model.
 * description is stored AES-256 encrypted; decryption happens in the service layer.
 * Soft delete via isDeleted flag keeps data recoverable.
 */
const mongoose = require('mongoose');

const TASK_STATUS = ['pending', 'in-progress', 'completed'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
      index: true, // Supports case-insensitive search
    },
    // Stored as encrypted ciphertext
    description: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUS,
        message: `Status must be one of: ${TASK_STATUS.join(', ')}`,
      },
      default: 'pending',
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

/* ─── Compound indexes for common query patterns ─────────────────────────── */
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, title: 'text' }); // Full-text search on title
taskSchema.index({ userId: 1, createdAt: -1 });
taskSchema.index({ userId: 1, isDeleted: 1 });

const Task = mongoose.model('Task', taskSchema);
module.exports = Task;
