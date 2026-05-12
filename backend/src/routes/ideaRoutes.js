const express = require('express');

const { submitIdea, listIdeas, getIdea } = require('../controllers/ideaController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireSubmitter } = require('../middleware/roleMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');

const router = express.Router();

// All idea routes require authentication
router.use(authMiddleware);

// POST /api/ideas  – submitter only
router.post('/', requireSubmitter, uploadSingle, submitIdea);

// GET /api/ideas  – authenticated (role-scoped in controller)
router.get('/', listIdeas);

// GET /api/ideas/:ideaId  – authenticated (ownership checked in controller)
router.get('/:ideaId', getIdea);

module.exports = router;
