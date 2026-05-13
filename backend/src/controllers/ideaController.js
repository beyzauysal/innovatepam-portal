


// ...existing code...

const { Idea, CATEGORIES, REVIEW_STAGES } = require('../models/Idea');
const asyncHandler = require('../utils/asyncHandler');

const normalizeAttachmentFromFile = (file) => ({
  originalName: file.originalname,
  storedName: file.filename,
  relativePath: file.filename,
  mimeType: file.mimetype,
  size: file.size,
});

const buildAttachmentsFromRequest = (req) => {
  const hasFile = req.file !== undefined;
  const hasFiles = req.files && req.files.length > 0;

  if (hasFiles) {
    const attachments = req.files.map((f) => normalizeAttachmentFromFile(f));
    return {
      attachment: attachments[0] || null,
      attachments,
      hasAny: attachments.length > 0,
    };
  }

  if (hasFile) {
    const attachment = normalizeAttachmentFromFile(req.file);
    return {
      attachment,
      attachments: [attachment],
      hasAny: true,
    };
  }

  return {
    attachment: null,
    attachments: [],
    hasAny: false,
  };
};

const ensureRequiredForSubmission = ({ title, description, category, hasAttachment }) => {
  if (!title || String(title).trim() === '') {
    const error = new Error('title is required');
    error.statusCode = 400;
    throw error;
  }
  if (!description || String(description).trim() === '') {
    const error = new Error('description is required');
    error.statusCode = 400;
    throw error;
  }
  if (!category || !CATEGORIES.includes(category)) {
    const error = new Error(`category must be one of: ${CATEGORIES.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }
  if (!hasAttachment) {
    const error = new Error('At least one attachment file is required for submission');
    error.statusCode = 400;
    throw error;
  }
};

// POST /api/ideas  – submitter only (supports draft and final submission)
const submitIdea = asyncHandler(async (req, res) => {
  const { title, description, category, saveAsDraft } = req.body;
  const attachmentsPayload = buildAttachmentsFromRequest(req);
  const shouldSaveAsDraft = String(saveAsDraft) === 'true';

  if (!shouldSaveAsDraft) {
    ensureRequiredForSubmission({
      title,
      description,
      category,
      hasAttachment: attachmentsPayload.hasAny,
    });
  }

  const idea = await Idea.create({
    title: String(title || '').trim(),
    description: String(description || '').trim(),
    category: category || CATEGORIES[0],
    status: shouldSaveAsDraft ? 'draft' : 'submitted',
    attachment: attachmentsPayload.attachment,
    attachments: attachmentsPayload.attachments,
    creatorId: req.user._id,
    creatorNameSnapshot: req.user.name,
  });

  res.status(201).json({ idea });
});

// PATCH /api/ideas/:ideaId/draft  – submitter only (edit draft / submit draft)
const updateDraftIdea = asyncHandler(async (req, res) => {
  const { title, description, category, submitDraft } = req.body;
  const shouldSubmitDraft = String(submitDraft) === 'true';

  const idea = await Idea.findById(req.params.ideaId);

  if (!idea) {
    const error = new Error('Idea not found');
    error.statusCode = 404;
    throw error;
  }

  if (String(idea.creatorId) !== String(req.user._id)) {
    const error = new Error('You do not have permission to edit this draft');
    error.statusCode = 403;
    throw error;
  }

  if (idea.status !== 'draft') {
    const error = new Error('Only draft ideas can be edited');
    error.statusCode = 400;
    throw error;
  }

  if (title !== undefined) {
    idea.title = String(title).trim();
  }
  if (description !== undefined) {
    idea.description = String(description).trim();
  }
  if (category !== undefined) {
    if (!CATEGORIES.includes(category)) {
      const error = new Error(`category must be one of: ${CATEGORIES.join(', ')}`);
      error.statusCode = 400;
      throw error;
    }
    idea.category = category;
  }

  const attachmentsPayload = buildAttachmentsFromRequest(req);
  if (attachmentsPayload.hasAny) {
    idea.attachment = attachmentsPayload.attachment;
    idea.attachments = attachmentsPayload.attachments;
  }

  if (shouldSubmitDraft) {
    ensureRequiredForSubmission({
      title: idea.title,
      description: idea.description,
      category: idea.category,
      hasAttachment: Boolean(idea.attachment) || (idea.attachments || []).length > 0,
    });
    idea.status = 'submitted';
  }

  await idea.save();

  res.status(200).json({ idea });
});

// GET /api/ideas  – admin sees all; submitter sees own
// Supports: ?search=...&category=...&status=...
const listIdeas = asyncHandler(async (req, res) => {
  const { search, category, status } = req.query;
  const filter = req.user.role === 'admin'
    ? { status: { $ne: 'draft' } }
    : { creatorId: req.user._id };

  // Add category filter if present
  if (category) {
    filter.category = category;
  }
  // Add status filter if present
  if (status) {
    filter.status = status;
  }
  // Add text search if present (case-insensitive, title/description)
  if (search && search.trim() !== '') {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const ideas = await Idea.find(filter).sort({ createdAt: -1 }).lean();

  const summaries = ideas.map((idea) => {
    const isBlindReview =
      req.user.role === 'admin' &&
      Boolean(idea.currentReviewStage) &&
      idea.status === 'under review';

    return {
      id: idea._id,
      title: idea.title,
      category: idea.category,
      status: idea.status,
      creator: isBlindReview ? 'Anonymous Submitter' : idea.creatorNameSnapshot,
      createdAt: idea.createdAt,
      isBlindReview,
      totalScore: idea.totalScore ?? null,
      averageScore: idea.averageScore ?? null,
      maxPossibleScore: idea.maxPossibleScore ?? 30,
      percentageScore: idea.percentageScore ?? null,
    };
  });

  res.status(200).json(summaries);
});

// GET /api/ideas/:ideaId  – admin sees any; submitter sees own only
const getIdea = asyncHandler(async (req, res) => {
  const idea = await Idea.findById(req.params.ideaId).lean();

  if (!idea) {
    const error = new Error('Idea not found');
    error.statusCode = 404;
    throw error;
  }

  if (
    req.user.role !== 'admin' &&
    String(idea.creatorId) !== String(req.user._id)
  ) {
    const error = new Error('You do not have permission to view this idea');
    error.statusCode = 403;
    throw error;
  }

  // Helper to compute attachment URL
  const getAttachmentUrl = (relativePath) => {
    const safeRelativePath = String(relativePath || '').replace(/\\/g, '/');
    return safeRelativePath
      ? `${req.protocol}://${req.get('host')}/uploads/${encodeURIComponent(safeRelativePath)}`
      : null;
  };

  // Phase 2: backward compatibility for single attachment
  const attachmentResponse = idea.attachment
    ? {
        originalName: idea.attachment.originalName,
        relativePath: idea.attachment.relativePath,
        mimeType: idea.attachment.mimeType,
        size: idea.attachment.size || 0,
        url: getAttachmentUrl(idea.attachment.relativePath),
      }
    : null;

  // Phase 3: multiple attachments
  const attachmentsResponse = (idea.attachments || []).map((att) => ({
    originalName: att.originalName,
    relativePath: att.relativePath,
    mimeType: att.mimeType,
    size: att.size || 0,
    url: getAttachmentUrl(att.relativePath),
  }));

  // Blind review: hide creator info for admin/jury during review stages
  let creatorField = idea.creatorNameSnapshot;
  let hideIdentity = false;
  // Only hide if user is admin/jury and idea is in review (not draft/submitted)
  if (
    req.user.role === 'admin' &&
    idea.currentReviewStage &&
    ['under review'].includes(idea.status)
  ) {
    creatorField = 'Anonymous Submitter';
    hideIdentity = true;
  }

  res.status(200).json({
    id: idea._id,
    title: idea.title,
    category: idea.category,
    status: idea.status,
    creator: creatorField,
    createdAt: idea.createdAt,
    description: idea.description,
    attachment: attachmentResponse,
    attachments: attachmentsResponse,
    feedback: idea.feedback ?? null,
    currentReviewStage: idea.currentReviewStage ?? null,
    reviewStageHistory: idea.reviewStageHistory ?? [],
    scores: idea.scores ?? [],
    totalScore: idea.totalScore ?? null,
    averageScore: idea.averageScore ?? null,
    maxPossibleScore: idea.maxPossibleScore ?? 30,
    percentageScore: idea.percentageScore ?? null,
    scoreDistribution: idea.scoreDistribution ?? [],
    isBlindReview: hideIdentity,
  });
});

// PATCH /api/ideas/:ideaId/review  – admin only (move to next review stage)
const moveToNextStage = asyncHandler(async (req, res) => {
  const { comment } = req.body;
  const ideaId = req.params.ideaId;

  const idea = await Idea.findById(ideaId);

  if (!idea) {
    const error = new Error('Idea not found');
    error.statusCode = 404;
    throw error;
  }

  // Draft ideas cannot enter review stages
  if (idea.status === 'draft') {
    const error = new Error('Draft ideas cannot enter review stages');
    error.statusCode = 400;
    throw error;
  }

  // Ensure idea is submitted or in review
  if (!['submitted', 'under review', 'accepted', 'rejected'].includes(idea.status)) {
    const error = new Error('Idea must be submitted or in review to move through stages');
    error.statusCode = 400;
    throw error;
  }

  // Determine next stage
  let nextStage;
  if (!idea.currentReviewStage) {
    nextStage = REVIEW_STAGES[0]; // 'initial screening'
  } else {
    const currentIndex = REVIEW_STAGES.indexOf(idea.currentReviewStage);
    if (currentIndex < 0) {
      const error = new Error('Invalid current review stage');
      error.statusCode = 500;
      throw error;
    }
    if (currentIndex >= REVIEW_STAGES.length - 1) {
      const error = new Error('Idea is already at the final stage');
      error.statusCode = 400;
      throw error;
    }
    nextStage = REVIEW_STAGES[currentIndex + 1];
  }

  // Add to history
  if (!idea.reviewStageHistory) {
    idea.reviewStageHistory = [];
  }

  idea.reviewStageHistory.push({
    stage: nextStage,
    action: `Moved to ${nextStage}`,
    comment: comment || null,
    reviewedById: req.user._id,
    reviewedAt: new Date(),
  });

  // Update current stage
  idea.currentReviewStage = nextStage;

  // If not yet in a review status, update status to 'under review'
  if (idea.status === 'submitted') {
    idea.status = 'under review';
  }

  await idea.save();

  res.status(200).json({
    id: idea._id,
    currentReviewStage: idea.currentReviewStage,
    reviewStageHistory: idea.reviewStageHistory,
  });
});

// GET /api/ideas/top-rated – admin only, sorted by score
const getTopRatedIdeas = asyncHandler(async (req, res) => {
  // Only non-draft ideas
  const ideas = await Idea.find({ status: { $ne: 'draft' }, averageScore: { $ne: null } })
    .sort({ averageScore: -1, percentageScore: -1, createdAt: 1 })
    .lean();

  // Assign ranking
  ideas.forEach((idea, idx) => {
    idea.ranking = idx + 1;
  });

  res.status(200).json(
    ideas.map((idea) => {
      // Blind review: hide creator info for admin/jury during review stages
      const isBlindReview =
        Boolean(idea.currentReviewStage) &&
        idea.status === 'under review';

      return {
        id: idea._id,
        title: idea.title,
        category: idea.category,
        status: idea.status,
        creator: isBlindReview ? 'Anonymous Submitter' : idea.creatorNameSnapshot,
        createdAt: idea.createdAt,
        averageScore: idea.averageScore,
        percentageScore: idea.percentageScore,
        ranking: idea.ranking,
        totalScore: idea.totalScore,
        scoreDistribution: idea.scoreDistribution || [],
        currentReviewStage: idea.currentReviewStage || null,
        isBlindReview,
      };
    })
  );
});

module.exports = { submitIdea, updateDraftIdea, listIdeas, getIdea, moveToNextStage, getTopRatedIdeas };
