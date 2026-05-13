/**
 * Shared validation rules for idea evaluation
 */

export const EVAL_STATUSES = ['submitted', 'under review', 'accepted', 'rejected'];

export const STATUS_LABELS = {
  draft: 'Draft',
  submitted: 'Submitted',
  'under review': 'Under Review',
  accepted: 'Accepted',
  rejected: 'Rejected',
};

export const STATUS_COLORS = {
  draft: 'bg-slate-100 text-slate-700',
  submitted: 'bg-gray-100 text-gray-800',
  'under review': 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

/**
 * Validate evaluation form inputs
 * @param {string} status - New status value
 * @param {string} feedback - Feedback text (optional)
 * @returns {object} { isValid: boolean, errors: object }
 */
export const validateEvaluation = (status, feedback) => {
  const errors = {};

  if (!status || !status.trim()) {
    errors.status = 'Status is required';
  } else if (!EVAL_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${EVAL_STATUSES.join(', ')}`;
  }

  if (feedback && feedback.length > 1000) {
    errors.feedback = 'Feedback must be 1000 characters or fewer';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export default {
  EVAL_STATUSES,
  STATUS_LABELS,
  STATUS_COLORS,
  validateEvaluation,
};
