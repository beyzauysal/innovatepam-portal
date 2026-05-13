const mongoose = require('mongoose');

const CATEGORIES = [
  'Technical Innovation',
  'Process Improvement',
  'Client Solution',
  'Cost Saving',
  'Other',
];

const STATUSES = ['draft', 'submitted', 'under review', 'accepted', 'rejected'];

const REVIEW_STAGES = ['initial screening', 'technical review', 'business impact assessment', 'final decision'];

const attachmentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    storedName: { type: String, required: true },
    relativePath: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, default: 0 },
    url: { type: String, default: null },
  },
  { _id: false }
);

const reviewStageHistorySchema = new mongoose.Schema(
  {
    stage: {
      type: String,
      enum: {
        values: REVIEW_STAGES,
        message: 'Invalid review stage',
      },
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    comment: {
      type: String,
      trim: true,
      default: null,
    },
    reviewedById: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  { _id: false }
);

const ideaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title must be 200 characters or fewer'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: CATEGORIES,
        message: 'Invalid category',
      },
      required: [true, 'Category is required'],
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Invalid status',
      },
      default: 'submitted',
    },
    attachment: {
      type: attachmentSchema,
      default: null,
    },
    attachments: [
      {
        type: attachmentSchema,
        default: [],
      },
    ],
    feedback: {
      type: String,
      trim: true,
      default: null,
    },
    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator is required'],
    },
    creatorNameSnapshot: {
      type: String,
      required: [true, 'Creator name snapshot is required'],
      trim: true,
    },
    reviewedById: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    currentReviewStage: {
      type: String,
      enum: {
        values: REVIEW_STAGES,
        message: 'Invalid review stage',
      },
      default: null,
    },
    reviewStageHistory: [
      {
        type: reviewStageHistorySchema,
        default: [],
      },
    ],
  },
  { timestamps: true }
);

const Idea = mongoose.model('Idea', ideaSchema);

module.exports = { Idea, CATEGORIES, STATUSES, REVIEW_STAGES };
