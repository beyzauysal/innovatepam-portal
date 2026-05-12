import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { getIdeaRequest } from '../api/ideaApi';
import { STATUS_LABELS, STATUS_COLORS } from '../utils/evaluationValidation';

function IdeaDetailPage() {
  const { ideaId } = useParams();
  const navigate = useNavigate();

  const [idea, setIdea] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchIdea = async () => {
      if (!ideaId) {
        setError('Idea ID is missing.');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const data = await getIdeaRequest(ideaId);
        setIdea(data);
      } catch (requestError) {
        if (requestError?.response?.status === 404) {
          setError('Idea not found.');
        } else if (requestError?.response?.status === 403) {
          setError('You do not have permission to view this idea.');
        } else {
          setError(
            requestError?.response?.data?.message ||
              'Unable to load idea. Please try again.'
          );
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchIdea();
  }, [ideaId]);

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      const data = await getIdeaRequest(ideaId);
      setIdea(data);
      setError('');
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message || 'Failed to refresh idea.'
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <p className="rounded border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
        <button
          type="button"
          onClick={() => navigate('/ideas')}
          className="mt-4 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Back to Ideas
        </button>
      </div>
    );
  }

  if (!idea) {
    return null;
  }

  const attachmentUrl = idea.attachment?.relativePath
    ? `/uploads/${idea.attachment.relativePath}`
    : null;

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/ideas')}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
        >
          ← Back to Ideas
        </button>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="mb-1 flex flex-wrap items-start gap-3">
        <h1 className="flex-1 text-2xl font-semibold text-slate-900">{idea.title}</h1>
        <span className={`inline-block shrink-0 rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLORS[idea.status]}`}>
          {STATUS_LABELS[idea.status] || idea.status}
        </span>
      </div>
      <p className="text-sm text-slate-500">
        By {idea.creator} &middot; {idea.category}
      </p>

      <div className="mt-6 space-y-5 border-t border-slate-100 pt-5">
        <div>
          <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Description</h2>
          <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{idea.description}</p>
        </div>

        {idea.feedback ? (
          <div>
            <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Admin Feedback</h2>
            <div className="rounded-lg border-l-4 border-indigo-400 bg-indigo-50 px-4 py-3 text-sm text-slate-700 whitespace-pre-wrap">
              {idea.feedback}
            </div>
          </div>
        ) : null}

        {attachmentUrl ? (
          <div>
            <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Attachment</h2>
            <a
              href={attachmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              📎 {idea.attachment?.originalName}
            </a>
          </div>
        ) : null}

        <div className="border-t border-slate-100 pt-3">
          <p className="text-xs text-slate-400">
            Submitted {new Date(idea.createdAt).toLocaleDateString()} at{' '}
            {new Date(idea.createdAt).toLocaleTimeString()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default IdeaDetailPage;
