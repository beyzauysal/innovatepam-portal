const express = require('express');
const { getDashboardSummary } = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/roleMiddleware');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware, requireAdmin);

// GET /api/admin/dashboard
router.get('/dashboard', getDashboardSummary);

module.exports = router;
