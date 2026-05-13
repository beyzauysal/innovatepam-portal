
const express = require('express');
const { submitIdea, updateDraftIdea, listIdeas, getIdea, moveToNextStage, getTopRatedIdeas } = require('../controllers/ideaController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireSubmitter, requireAdmin } = require('../middleware/roleMiddleware');
const { uploadCombined } = require('../middleware/uploadMiddleware');
const evaluationRoutes = require('./evaluationRoutes');

const router = express.Router();

// All idea routes require authentication
router.use(authMiddleware);

// GET /api/ideas/top-rated – admin only
router.get('/top-rated', requireAdmin, getTopRatedIdeas);

// POST /api/ideas  – submitter only (supports Phase 2 single + Phase 3 multiple files)
router.post('/', requireSubmitter, uploadCombined, submitIdea);

// PATCH /api/ideas/:ideaId/draft  – submitter only (save draft edits / submit draft)
router.patch('/:ideaId/draft', requireSubmitter, uploadCombined, updateDraftIdea);

const { validateIdeaListFilters } = require('../middleware/validateRequest');
// GET /api/ideas  – authenticated (role-scoped in controller)
router.get('/', validateIdeaListFilters, listIdeas);

// GET /api/ideas/:ideaId  – authenticated (ownership checked in controller)
router.get('/:ideaId', getIdea);

// PATCH /api/ideas/:ideaId/review  – admin only (move through review stages)
router.patch('/:ideaId/review', requireAdmin, moveToNextStage);

// PATCH /api/ideas/:ideaId/evaluation  – admin only
router.use('/:ideaId/evaluation', evaluationRoutes);

module.exports = router;
