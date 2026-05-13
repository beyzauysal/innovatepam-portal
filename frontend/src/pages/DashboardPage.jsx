import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { listIdeasRequest } from '../api/ideaApi';
import { getDashboardSummary } from '../api/dashboardApi';
import { STATUS_LABELS, STATUS_COLORS } from '../utils/evaluationValidation';

export default function DashboardPage() {
  const { role } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getDashboardSummary();
        setSummary(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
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
        <p className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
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
    </section>
  );
}
