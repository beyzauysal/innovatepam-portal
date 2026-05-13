import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getIdeaRequest, moveToNextStageRequest } from '../api/ideaApi';
import { evaluateIdeaRequest } from '../api/evaluationApi';
import {
  validateEvaluation,
  EVAL_STATUSES,
  STATUS_LABELS,
  STATUS_COLORS,
  REVIEW_STAGES,
  STAGE_LABELS,
  STAGE_COLORS,
  getNextStage,
} from '../utils/evaluationValidation';

export default function AdminEvaluationPage() {
  const { ideaId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [stageComment, setStageComment] = useState('');
  const [movingStage, setMovingStage] = useState(false);

  // Fetch idea details
  useEffect(() => {
    const fetchIdea = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getIdeaRequest(ideaId);
        setIdea(data);
        // Pre-populate form with current values
        setStatus(data.status || 'submitted');
        setFeedback(data.feedback || '');
      } catch (err) {
        if (err.response?.status === 403) {
          setError('You do not have permission to evaluate this idea.');
        } else if (err.response?.status === 404) {
          setError('Idea not found.');
        } else {
          setError(err.response?.data?.message || 'Failed to load idea.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (ideaId) {
      fetchIdea();
    }
  }, [ideaId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    const validation = validateEvaluation(status, feedback);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }
    setFormErrors({});

    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        status,
        feedback: feedback.trim(),
      };

      const updated = await evaluateIdeaRequest(ideaId, payload);
      setIdea(updated);

      // Redirect back to admin dashboard
      navigate('/admin/dashboard');
    } catch (err) {
      if (err.response?.status === 403) {
        setError('You do not have permission to evaluate ideas.');
      } else if (err.response?.status === 404) {
        setError('Idea not found.');
      } else {
        setError(err.response?.data?.message || 'Failed to evaluate idea.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleMoveToNextStage = async () => {
    try {
      setMovingStage(true);
      setError(null);

      await moveToNextStageRequest(ideaId, stageComment.trim());

      // Refresh idea to show updated stage
      const updated = await getIdeaRequest(ideaId);
      setIdea(updated);
      setStageComment('');
    } catch (err) {
      if (err.response?.status === 403) {
        setError('You do not have permission to move ideas through stages.');
      } else if (err.response?.status === 404) {
        setError('Idea not found.');
      } else if (err.response?.status === 400) {
        setError(err.response?.data?.message || 'Cannot move to next stage.');
      } else {
        setError(err.response?.data?.message || 'Failed to move to next stage.');
      }
    } finally {
      setMovingStage(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (error && !idea) {
    return (
      <div className="rounded-xl bg-white p-8 shadow-sm">
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="text-sm text-slate-600">No idea to evaluate.</div>
    );
  }

  if (idea.status === 'draft') {
    return (
      <div className="rounded-xl bg-white p-8 shadow-sm">
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Draft ideas cannot be evaluated until the submitter submits them.
        </p>
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Evaluate Idea</h1>
        <button
          type="button"
          onClick={() => navigate('/admin/dashboard')}
          className="text-sm text-slate-500 hover:text-slate-900"
        >
          ← Dashboard
        </button>
      </div>

      {error && (
        <p className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Idea Summary (Read-Only) */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-1 flex flex-wrap items-start gap-3">
              <h2 className="flex-1 text-xl font-semibold text-slate-900">{idea.title}</h2>
              <span className={`inline-block shrink-0 rounded-full px-3 py-1 text-xs font-medium ${STATUS_COLORS[idea.status]}`}>
                {STATUS_LABELS[idea.status]}
              </span>
            </div>
            <p className="mb-4 text-sm text-slate-500">
              {idea.creator} &middot; {idea.category} &middot;{' '}
              {new Date(idea.createdAt).toLocaleDateString()}
            </p>

            <div className="mb-4">
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Description</h3>
              <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{idea.description}</p>
            </div>

            {idea.attachment && (
              <div className="mb-4">
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Attachment</h3>
                <a
                  href={`http://localhost:5000${idea.attachment.relativePath}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  📎 {idea.attachment.originalName}
                </a>
              </div>
            )}

            {idea.feedback && (
              <div>
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Current Feedback</h3>
                <div className="rounded-lg border-l-4 border-indigo-400 bg-indigo-50 px-4 py-3 text-sm text-slate-700 whitespace-pre-wrap">
                  {idea.feedback}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Evaluation Form */}
        <div className="lg:col-span-1">
          <form
            onSubmit={handleSubmit}
            className="sticky top-4 space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">Evaluation</h3>

            {/* Review Stage Section */}
            {!idea.currentReviewStage ? (
              <div>
                <h4 className="mb-2 text-sm font-medium text-slate-700">Review Stages</h4>
                <p className="mb-3 text-sm text-slate-600">Move this idea through the review stages:</p>
                <button
                  type="button"
                  onClick={handleMoveToNextStage}
                  disabled={movingStage}
                  className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {movingStage ? 'Moving...' : `Start Review (${STAGE_LABELS[REVIEW_STAGES[0]]})`}
                </button>
              </div>
            ) : idea.currentReviewStage === REVIEW_STAGES[REVIEW_STAGES.length - 1] ? (
              <div>
                <div className="rounded-lg bg-slate-50 px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-600 mb-2">Current Stage</p>
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${STAGE_COLORS[idea.currentReviewStage]}`}>
                    {STAGE_LABELS[idea.currentReviewStage]}
                  </span>
                  <p className="mt-2 text-xs text-slate-600">At final stage - use Status dropdown to accept/reject</p>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-3 rounded-lg bg-slate-50 px-4 py-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-600 mb-2">Current Stage</p>
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${STAGE_COLORS[idea.currentReviewStage]}`}>
                    {STAGE_LABELS[idea.currentReviewStage]}
                  </span>
                </div>

                <div className="mb-3">
                  <label htmlFor="stageComment" className="mb-1 block text-sm font-medium text-slate-700">
                    Stage Comment (Optional)
                  </label>
                  <textarea
                    id="stageComment"
                    value={stageComment}
                    onChange={(e) => setStageComment(e.target.value)}
                    placeholder="Add a comment for this stage..."
                    rows="3"
                    maxLength="500"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  />
                  <p className="mt-1 text-right text-xs text-slate-400">{stageComment.length}/500</p>
                </div>

                <button
                  type="button"
                  onClick={handleMoveToNextStage}
                  disabled={movingStage}
                  className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {movingStage ? 'Moving...' : `Move to ${STAGE_LABELS[getNextStage(idea.currentReviewStage)]}`}
                </button>
              </div>
            )}

            <div className="border-t border-slate-200 pt-4" />

            {/* Status Dropdown */}
            <div>
              <label htmlFor="status" className="mb-1 block text-sm font-medium text-slate-700">
                Final Status <span className="text-rose-500">*</span>
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setFormErrors({ ...formErrors, status: '' });
                }}
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200 ${
                  formErrors.status ? 'border-rose-400' : 'border-slate-300 focus:border-slate-400'
                }`}
              >
                <option value="">-- Select Status --</option>
                {EVAL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
              {formErrors.status && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.status}</p>
              )}
            </div>

            {/* Feedback Textarea */}
            <div>
              <label htmlFor="feedback" className="mb-1 block text-sm font-medium text-slate-700">
                Feedback
              </label>
              <textarea
                id="feedback"
                value={feedback}
                onChange={(e) => {
                  setFeedback(e.target.value);
                  setFormErrors({ ...formErrors, feedback: '' });
                }}
                placeholder="Add feedback visible to the submitter..."
                rows="6"
                maxLength="1000"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200 ${
                  formErrors.feedback ? 'border-rose-400' : 'border-slate-300 focus:border-slate-400'
                }`}
              />
              <p className="mt-1 text-right text-xs text-slate-400">{feedback.length}/1000</p>
              {formErrors.feedback && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.feedback}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Evaluation'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/dashboard')}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
