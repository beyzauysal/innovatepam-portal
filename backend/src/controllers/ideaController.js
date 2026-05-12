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

module.exports = { submitIdea };
