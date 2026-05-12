const express = require('express');

const { evaluateIdea } = require('../controllers/evaluationController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/roleMiddleware');

const router = express.Router({ mergeParams: true });

// All evaluation routes require authentication + admin role
router.use(authMiddleware, requireAdmin);

// PATCH /api/ideas/:ideaId/evaluation
router.patch('/', evaluateIdea);

module.exports = router;
