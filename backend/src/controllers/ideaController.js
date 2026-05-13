const { Idea, CATEGORIES } = require('../models/Idea');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/ideas  – submitter only
const submitIdea = asyncHandler(async (req, res) => {
  const { title, description, category } = req.body;

  // Field validation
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
    const error = new Error(
      `category must be one of: ${CATEGORIES.join(', ')}`
    );
    error.statusCode = 400;
    throw error;
  }
  if (!req.file) {
    const error = new Error('attachment file is required');
    error.statusCode = 400;
    throw error;
  }

  const attachment = {
    originalName: req.file.originalname,
    storedName: req.file.filename,
    relativePath: req.file.filename,
    mimeType: req.file.mimetype,
  };

  const idea = await Idea.create({
    title: String(title).trim(),
    description: String(description).trim(),
    category,
    attachment,
    creatorId: req.user._id,
    creatorNameSnapshot: req.user.name,
  });

  res.status(201).json({ idea });
});

// GET /api/ideas  – admin sees all; submitter sees own
// Supports: ?search=...&category=...&status=...
const listIdeas = asyncHandler(async (req, res) => {
  const { search, category, status } = req.query;
  const filter = req.user.role === 'admin' ? {} : { creatorId: req.user._id };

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

  const summaries = ideas.map((idea) => ({
    id: idea._id,
    title: idea.title,
    category: idea.category,
    status: idea.status,
    creator: idea.creatorNameSnapshot,
    createdAt: idea.createdAt,
  }));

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

  res.status(200).json({
    id: idea._id,
    title: idea.title,
    category: idea.category,
    status: idea.status,
    creator: idea.creatorNameSnapshot,
    createdAt: idea.createdAt,
    description: idea.description,
    attachment: {
      originalName: idea.attachment.originalName,
      relativePath: idea.attachment.relativePath,
      mimeType: idea.attachment.mimeType,
    },
    feedback: idea.feedback ?? null,
  });
});

module.exports = { submitIdea, listIdeas, getIdea };
