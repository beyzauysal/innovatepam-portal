import React from 'react';

const CATEGORIES = [
  'Technical Innovation',
  'Process Improvement',
  'Client Solution',
  'Cost Saving',
  'Other',
];
const STATUSES = [
  'draft',
  'submitted',
  'under review',
  'accepted',
  'rejected',
];

function IdeaFilters({ filters, onChange, onReset }) {
  return (
    <form
      className="mb-4 flex flex-wrap items-end gap-4"
      onSubmit={(e) => e.preventDefault()}
      autoComplete="off"
    >
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Search</label>
        <input
          type="text"
          name="search"
          value={filters.search || ''}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          placeholder="Title or description..."
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
        <select
          name="category"
          value={filters.category || ''}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
        <select
          name="status"
          value={filters.status || ''}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Clear Filters
      </button>
    </form>
  );
}

export default IdeaFilters;