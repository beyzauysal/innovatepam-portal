import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { listIdeasRequest } from '../api/ideaApi';
import IdeaFilters from '../components/IdeaFilters';
import ErrorBanner from '../components/ErrorBanner';
import { useAuth } from '../context/AuthContext';
import { STATUS_LABELS, STATUS_COLORS } from '../utils/evaluationValidation';

function IdeaListPage() {
  const { role } = useAuth();
  const [ideas, setIdeas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', category: '', status: '' });

  // Fetch ideas when filters change
  useEffect(() => {
    const fetchIdeas = async () => {
      try {
        setIsLoading(true);
        setError('');
        const data = await listIdeasRequest(filters);
        setIdeas(Array.isArray(data) ? data : []);
      } catch (requestError) {
        setIdeas([]);
        setError(
          requestError?.response?.data?.message ||
            'Unable to load ideas. Please try again.'
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchIdeas();
  }, [filters]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleResetFilters = () => {
    setFilters({ search: '', category: '', status: '' });
  };


  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-20 animate-pulse rounded-lg bg-slate-200" />
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Ideas</h1>
        </div>
        <ErrorBanner message={error} onDismiss={handleResetFilters} />
      </section>
    );
  }

  // No results state
  if (ideas.length === 0) {
    return (
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Ideas</h1>
        </div>
        <IdeaFilters filters={filters} onChange={handleFilterChange} onReset={handleResetFilters} />
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <p className="text-sm text-slate-500">
            {filters.search || filters.category || filters.status
              ? 'No ideas match your filters.'
              : role === 'submitter'
              ? 'No ideas yet.'
              : 'No ideas to review.'}
          </p>
          {role === 'submitter' && !(filters.search || filters.category || filters.status) ? (
            <Link
              to="/ideas/create"
              className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              Create your first idea or draft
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
      <IdeaFilters filters={filters} onChange={handleFilterChange} onReset={handleResetFilters} />
      <div className="space-y-3">
        {ideas.map((idea) => (
          <Link
            key={idea.id}
            to={role === 'submitter' && idea.status === 'draft' ? `/ideas/${idea.id}/edit` : `/ideas/${idea.id}`}
            className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold text-slate-900">{idea.title}</h2>
              <p className="mt-1 text-xs text-slate-500">
                {idea.isBlindReview && role !== 'submitter' ? (
                  <span className="font-semibold text-slate-700">Anonymous Submitter</span>
                ) : (
                  <span>{idea.creator}</span>
                )}
                {' '} &middot; {idea.category} &middot;{' '}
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
