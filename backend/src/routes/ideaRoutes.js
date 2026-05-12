const express = require('express');

const { submitIdea } = require('../controllers/ideaController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireSubmitter } = require('../middleware/roleMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');

const router = express.Router();

// All idea routes require authentication
router.use(authMiddleware);

// POST /api/ideas  – submitter only
router.post('/', requireSubmitter, uploadSingle, submitIdea);

module.exports = router;
