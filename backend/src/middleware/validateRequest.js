const { CATEGORIES, STATUSES } = require('../models/Idea');
// Validate idea list filters (category/status)
function validateIdeaListFilters(req, res, next) {
  const { category, status } = req.query;
  if (category && !CATEGORIES.includes(category)) {
    return res.status(400).json({ message: `Invalid category filter` });
  }
  if (status && !STATUSES.includes(status)) {
    return res.status(400).json({ message: `Invalid status filter` });
  }
  next();
}
const REGISTER_REQUIRED = ['name', 'email', 'password', 'role'];
const LOGIN_REQUIRED = ['email', 'password'];

const validateRegister = (req, res, next) => {
  for (const field of REGISTER_REQUIRED) {
    if (!req.body[field] || String(req.body[field]).trim() === '') {
      return res.status(400).json({ message: `${field} is required` });
    }
  }
  const { role } = req.body;
  if (role !== 'submitter' && role !== 'admin') {
    return res.status(400).json({ message: 'role must be submitter or admin' });
  }
  next();
};

const validateLogin = (req, res, next) => {
  for (const field of LOGIN_REQUIRED) {
    if (!req.body[field] || String(req.body[field]).trim() === '') {
      return res.status(400).json({ message: `${field} is required` });
    }
  }
  next();
};

module.exports = { validateRegister, validateLogin, validateIdeaListFilters };
