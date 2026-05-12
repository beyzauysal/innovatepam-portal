import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getIdeaRequest } from '../api/ideaApi';
import { evaluateIdeaRequest } from '../api/evaluationApi';
import { validateEvaluation, EVAL_STATUSES, STATUS_LABELS, STATUS_COLORS } from '../utils/evaluationValidation';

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

      const payload = { status };
      if (feedback && feedback.trim()) {
        payload.feedback = feedback.trim();
      }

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

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-gray-600">Loading idea...</p>
      </div>
    );
  }

  if (error && !idea) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="mt-4 px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-gray-600">No idea to evaluate.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Evaluate Idea</h1>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Idea Summary (Read-Only) */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h2 className="text-2xl font-bold mb-2">{idea.title}</h2>
            <div className="mb-4 space-y-2">
              <p className="text-sm text-gray-600">
                <strong>Submitted by:</strong> {idea.creator}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Category:</strong> {idea.category}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Created:</strong> {new Date(idea.createdAt).toLocaleDateString()} at{' '}
                {new Date(idea.createdAt).toLocaleTimeString()}
              </p>
            </div>

            <div className="mb-4">
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{idea.description}</p>
            </div>

            {idea.attachment && (
              <div className="mb-4 p-4 bg-gray-50 rounded border border-gray-200">
                <h3 className="font-semibold mb-2">Attachment</h3>
                <a
                  href={`http://localhost:5000${idea.attachment.relativePath}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {idea.attachment.originalName}
                </a>
              </div>
            )}

            {idea.feedback && (
              <div className="mb-4 p-4 bg-blue-50 rounded border border-blue-200">
                <h3 className="font-semibold mb-2">Previous Feedback</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{idea.feedback}</p>
              </div>
            )}
          </div>
        </div>

        {/* Evaluation Form */}
        <div className="lg:col-span-1">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-gray-200 rounded-lg p-6 sticky top-4"
          >
            <h3 className="font-bold text-lg mb-4">Evaluation</h3>

            {/* Status Dropdown */}
            <div className="mb-4">
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Status *
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setFormErrors({ ...formErrors, status: '' });
                }}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  formErrors.status ? 'border-red-500' : 'border-gray-300'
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
                <p className="text-red-500 text-sm mt-1">{formErrors.status}</p>
              )}
            </div>

            {/* Feedback Textarea */}
            <div className="mb-6">
              <label htmlFor="feedback" className="block text-sm font-medium text-gray-700 mb-2">
                Feedback
              </label>
              <textarea
                id="feedback"
                value={feedback}
                onChange={(e) => {
                  setFeedback(e.target.value);
                  setFormErrors({ ...formErrors, feedback: '' });
                }}
                placeholder="Add feedback for the submitter..."
                rows="6"
                maxLength="1000"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  formErrors.feedback ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <p className="text-xs text-gray-500 mt-1">
                {feedback.length}/1000
              </p>
              {formErrors.feedback && (
                <p className="text-red-500 text-sm mt-1">{formErrors.feedback}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-2 px-4 rounded-lg font-medium ${
                submitting
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {submitting ? 'Submitting...' : 'Submit Evaluation'}
            </button>

            {/* Cancel Button */}
            <button
              type="button"
              onClick={() => navigate('/admin/dashboard')}
              className="w-full py-2 px-4 rounded-lg font-medium mt-2 bg-gray-200 text-gray-800 hover:bg-gray-300"
            >
              Cancel
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
