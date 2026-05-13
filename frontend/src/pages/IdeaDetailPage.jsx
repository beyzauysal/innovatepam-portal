import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { getIdeaRequest } from '../api/ideaApi';
import { STATUS_LABELS, STATUS_COLORS, STAGE_LABELS, STAGE_COLORS } from '../utils/evaluationValidation';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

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

  // Handle both Phase 2 (single attachment) and Phase 3 (multiple attachments)
  const renderAttachments = () => {
    const allAttachments = [];

    // Phase 2: single attachment
    if (idea.attachment) {
      allAttachments.push({
        ...idea.attachment,
        phase: 'single',
      });
    }

    // Phase 3: multiple attachments
    if (idea.attachments && idea.attachments.length > 0) {
      allAttachments.push(
        ...idea.attachments.map((att) => ({
          ...att,
          phase: 'multiple',
        }))
      );
    }

    if (allAttachments.length === 0) return null;

    return (
      <div>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          {allAttachments.length === 1 ? 'Attachment' : 'Attachments'}
        </h2>
        <div className="space-y-2">
          {allAttachments.map((att, idx) => {
            const attachmentUrl =
              att.url ||
              (att.relativePath
                ? `${BACKEND_ORIGIN}/uploads/${encodeURIComponent(att.relativePath)}`
                : null);

            if (!attachmentUrl) return null;

            return (
              <a
                key={idx}
                href={attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
              >
                <span>📎</span>
                <span className="truncate flex-1">{att.originalName}</span>
                {att.size ? (
                  <span className="text-xs text-slate-500 shrink-0">
                    {(att.size / 1024).toFixed(1)} KB
                  </span>
                ) : null}
              </a>
            );
          })}
        </div>
      </div>
    );
  };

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
        {idea.status === 'draft' ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            This idea is saved as a draft and has not been submitted for admin evaluation yet.
          </div>
        ) : null}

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

        {idea.reviewStageHistory && idea.reviewStageHistory.length > 0 ? (
          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Review Stage History</h2>
            <div className="space-y-3">
              {idea.reviewStageHistory.map((entry, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold text-white ${
                      idx === idea.reviewStageHistory.length - 1 
                        ? 'bg-slate-500' 
                        : 'bg-slate-300'
                    }`}>
                      {idx + 1}
                    </div>
                    {idx < idea.reviewStageHistory.length - 1 && (
                      <div className="w-0.5 h-12 bg-slate-200 mt-2" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2">
                      <span className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${STAGE_COLORS[entry.stage]}`}>
                        {STAGE_LABELS[entry.stage] || entry.stage}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(entry.reviewedAt).toLocaleDateString()} at {new Date(entry.reviewedAt).toLocaleTimeString()}
                      </span>
                    </div>
                    {entry.comment ? (
                      <p className="mt-2 text-sm text-slate-700 rounded bg-slate-50 px-3 py-2 border border-slate-200">
                        {entry.comment}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {renderAttachments()}

        <div className="border-t border-slate-100 pt-3">
          <p className="text-xs text-slate-400">
            {idea.status === 'draft' ? 'Saved' : 'Submitted'} {new Date(idea.createdAt).toLocaleDateString()} at{' '}
            {new Date(idea.createdAt).toLocaleTimeString()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default IdeaDetailPage;
