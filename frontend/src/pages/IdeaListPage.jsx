import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { listIdeasRequest } from '../api/ideaApi';
import { useAuth } from '../context/AuthContext';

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
    return <div className="text-sm text-slate-600">Loading ideas...</div>;
  }

  if (error) {
    return (
      <div className="rounded border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (ideas.length === 0) {
    return (
      <div className="rounded-lg bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">
          {role === 'submitter'
            ? 'No ideas yet. '
            : 'No ideas to review. '}
        </p>
        {role === 'submitter' ? (
          <Link to="/ideas/create" className="text-slate-900 underline">
            Submit your first idea
          </Link>
        ) : null}
      </div>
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
            className="block rounded-lg border border-slate-200 bg-white p-4 hover:shadow-md"
          >
            <h2 className="font-semibold text-slate-900">{idea.title}</h2>
            <p className="mt-1 text-xs text-slate-500">
              By {idea.creator} • {idea.category} • {idea.status}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {new Date(idea.createdAt).toLocaleDateString()}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default IdeaListPage;
