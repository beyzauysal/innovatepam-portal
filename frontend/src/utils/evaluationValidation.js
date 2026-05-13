/**
 * Shared validation rules for idea evaluation
 */

export const EVAL_STATUSES = ['submitted', 'under review', 'accepted', 'rejected'];

export const REVIEW_STAGES = [
  'initial screening',
  'technical review',
  'business impact assessment',
  'final decision',
];

export const STAGE_LABELS = {
  'initial screening': 'Initial Screening',
  'technical review': 'Technical Review',
  'business impact assessment': 'Business Impact Assessment',
  'final decision': 'Final Decision',
};

export const STAGE_COLORS = {
  'initial screening': 'bg-blue-100 text-blue-800',
  'technical review': 'bg-indigo-100 text-indigo-800',
  'business impact assessment': 'bg-purple-100 text-purple-800',
  'final decision': 'bg-amber-100 text-amber-800',
};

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
 * Get the next review stage
 * @param {string} currentStage - Current review stage
 * @returns {string|null} Next stage or null if at final stage
 */
export const getNextStage = (currentStage) => {
  const currentIndex = REVIEW_STAGES.indexOf(currentStage);
  if (currentIndex < 0 || currentIndex >= REVIEW_STAGES.length - 1) {
    return null;
  }
  return REVIEW_STAGES[currentIndex + 1];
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
  REVIEW_STAGES,
  STAGE_LABELS,
  STAGE_COLORS,
  STATUS_LABELS,
  STATUS_COLORS,
  getNextStage,
  validateEvaluation,
};
