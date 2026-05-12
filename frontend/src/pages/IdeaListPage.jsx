import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { listIdeasRequest } from '../api/ideaApi';
import { useAuth } from '../context/AuthContext';
import { STATUS_LABELS, STATUS_COLORS } from '../utils/evaluationValidation';

function IdeaListPage() {
  const { role } = useAuth();
  const [ideas, setIdeas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchIdeas = async () => {
      try {
        setIsLoading(true);
        const data = await listIdeasRequest();
        setIdeas(Array.isArray(data) ? data : []);
      } catch (requestError) {
        setError(
          requestError?.response?.data?.message ||
            'Unable to load ideas. Please try again.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchIdeas();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-20 animate-pulse rounded-lg bg-slate-200" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {error}
      </p>
    );
  }

  if (ideas.length === 0) {
    return (
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Ideas</h1>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <p className="text-sm text-slate-500">
            {role === 'submitter' ? 'No ideas yet.' : 'No ideas to review.'}
          </p>
          {role === 'submitter' ? (
            <Link
              to="/ideas/create"
              className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              Submit your first idea
            </Link>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Ideas</h1>
        {role === 'submitter' ? (
          <Link
            to="/ideas/create"
            className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            + New Idea
          </Link>
        ) : null}
      </div>

      <div className="space-y-3">
        {ideas.map((idea) => (
          <Link
            key={idea.id}
            to={`/ideas/${idea.id}`}
            className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold text-slate-900">{idea.title}</h2>
              <p className="mt-1 text-xs text-slate-500">
                {idea.creator} &middot; {idea.category} &middot;{' '}
                {new Date(idea.createdAt).toLocaleDateString()}
              </p>
            </div>
            <span
              className={`ml-4 inline-block shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                STATUS_COLORS[idea.status]
              }`}
            >
              {STATUS_LABELS[idea.status] || idea.status}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default IdeaListPage;
