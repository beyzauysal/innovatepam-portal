import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { listIdeasRequest } from '../api/ideaApi';
import { getDashboardSummary } from '../api/dashboardApi';
import ErrorBanner from '../components/ErrorBanner';
import { STATUS_LABELS, STATUS_COLORS } from '../utils/evaluationValidation';

export default function DashboardPage() {
  const { role } = useAuth();
  const [summary, setSummary] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [summaryData, ideasData] = await Promise.all([
          getDashboardSummary(),
          listIdeasRequest(),
        ]);
        setSummary(summaryData);
        setIdeas(Array.isArray(ideasData) ? ideasData : []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (role !== 'admin') {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-8 text-center mt-8">
        <p className="text-rose-700">You do not have access to the admin dashboard.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-12 animate-pulse rounded-lg bg-slate-200" />
        ))}
      </div>
    );
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        {summary && (
          <span className="text-sm text-slate-500">
            {summary.total} idea{summary.total !== 1 ? 's' : ''} total
          </span>
        )}
      </div>

      {error && (
        <ErrorBanner message={error} />
      )}

      {!summary || summary.total === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <p className="text-sm text-slate-500">No ideas submitted yet.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          {/* Status cards */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-2 text-xs font-medium text-slate-500 uppercase">Submitted</div>
            <div className="text-2xl font-bold text-slate-900">{summary.status.submitted}</div>
            <div className="mt-2 h-2 w-full rounded bg-slate-100">
              <div className="h-2 rounded bg-slate-400" style={{ width: `${(summary.status.submitted / summary.total) * 100}%` }} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-2 text-xs font-medium text-slate-500 uppercase">Under Review</div>
            <div className="text-2xl font-bold text-slate-900">{summary.status['under review']}</div>
            <div className="mt-2 h-2 w-full rounded bg-slate-100">
              <div className="h-2 rounded bg-indigo-400" style={{ width: `${(summary.status['under review'] / summary.total) * 100}%` }} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-2 text-xs font-medium text-slate-500 uppercase">Accepted</div>
            <div className="text-2xl font-bold text-slate-900">{summary.status.accepted}</div>
            <div className="mt-2 h-2 w-full rounded bg-slate-100">
              <div className="h-2 rounded bg-green-400" style={{ width: `${(summary.status.accepted / summary.total) * 100}%` }} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-2 text-xs font-medium text-slate-500 uppercase">Rejected</div>
            <div className="text-2xl font-bold text-slate-900">{summary.status.rejected}</div>
            <div className="mt-2 h-2 w-full rounded bg-slate-100">
              <div className="h-2 rounded bg-rose-400" style={{ width: `${(summary.status.rejected / summary.total) * 100}%` }} />
            </div>
          </div>
          {/* Acceptance Rate */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm col-span-2 lg:col-span-1">
            <div className="mb-2 text-xs font-medium text-slate-500 uppercase">Acceptance Rate</div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-slate-900">{summary.acceptanceRate}%</span>
              <span className="text-xs text-slate-500">of all ideas</span>
            </div>
            <div className="mt-2 h-2 w-full rounded bg-slate-100">
              <div className="h-2 rounded bg-green-400" style={{ width: `${summary.acceptanceRate}%` }} />
            </div>
          </div>
          {/* Category Distribution */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm col-span-2">
            <div className="mb-2 text-xs font-medium text-slate-500 uppercase">Category Distribution</div>
            <div className="space-y-2">
              {Object.entries(summary.category).map(([cat, count]) => (
                <div key={cat} className="flex items-center gap-3">
                  <span className="w-40 truncate text-sm text-slate-700">{cat}</span>
                  <div className="flex-1 h-2 rounded bg-slate-100">
                    <div className="h-2 rounded bg-indigo-400" style={{ width: `${summary.total > 0 ? (count / summary.total) * 100 : 0}%` }} />
                  </div>
                  <span className="text-xs text-slate-500">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Ideas for Review</h2>
          <span className="text-xs text-slate-500">
            {ideas.length} idea{ideas.length !== 1 ? 's' : ''}
          </span>
        </div>

        {ideas.length === 0 ? (
          <p className="text-sm text-slate-500">No ideas available for evaluation.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-slate-600">Title</th>
                  <th className="px-4 py-2 text-left font-medium text-slate-600">Submitter</th>
                  <th className="px-4 py-2 text-left font-medium text-slate-600">Category</th>
                  <th className="px-4 py-2 text-left font-medium text-slate-600">Status</th>
                  <th className="px-4 py-2 text-left font-medium text-slate-600">Created</th>
                  <th className="px-4 py-2 text-right font-medium text-slate-600">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ideas.map((idea) => (
                  <tr key={idea.id}>
                    <td className="px-4 py-3 text-slate-900">{idea.title}</td>
                    <td className="px-4 py-3 text-slate-600">{idea.creator}</td>
                    <td className="px-4 py-3 text-slate-600">{idea.category}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLORS[idea.status]}`}
                      >
                        {STATUS_LABELS[idea.status] || idea.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(idea.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/evaluate/${idea.id}`}
                        className="inline-flex items-center rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
                      >
                        Evaluate
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
