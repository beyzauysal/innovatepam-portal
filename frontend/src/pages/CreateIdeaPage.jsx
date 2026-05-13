import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { createIdeaRequest } from '../api/ideaApi';
import { IDEA_CATEGORIES } from '../utils/ideaConstants';

function CreateIdeaPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: IDEA_CATEGORIES[0],
    techStack: '', // For Technical Innovation
    processDesc: '', // For Process Improvement
    clientName: '', // For Client Solution
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper text for each category
  const categoryHelp = {
    'Technical Innovation': 'Describe the technology, tools, or frameworks that make this idea innovative.',
    'Process Improvement': 'Explain the current process and how your idea improves efficiency or quality.',
    'Client Solution': 'Describe the client context and how your idea addresses their needs.',
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    // Validate required fields
    if (!form.title.trim() || !form.description.trim() || !form.category || !file) {
      setError('All fields including a file are required.');
      return;
    }

    // Validate conditional fields
    if (form.category === 'Technical Innovation' && !form.techStack.trim()) {
      setError('Please specify the technology stack used.');
      return;
    }
    if (form.category === 'Process Improvement' && !form.processDesc.trim()) {
      setError('Please describe the current process.');
      return;
    }
    if (form.category === 'Client Solution' && !form.clientName.trim()) {
      setError('Please enter the client name.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File must be smaller than 5 MB.');
      return;
    }

    try {
      setIsSubmitting(true);
      // Only send the standard fields to backend (MVP schema unchanged)
      await createIdeaRequest({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        attachment: file,
      });
      navigate('/ideas', { replace: true });
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message || 'Unable to create idea. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Submit an Idea</h1>
        <Link to="/ideas" className="text-sm text-slate-500 hover:text-slate-900">
          ← Back to Ideas
        </Link>
      </div>
      <p className="mb-6 text-sm text-slate-500">
        Share your innovation idea with a title, description, category, and supporting attachment.
      </p>
      {/* Category-specific helper text */}
      {categoryHelp[form.category] && (
        <div className="mb-4 rounded bg-slate-50 px-4 py-2 text-xs text-slate-600 border border-slate-100">
          {categoryHelp[form.category]}
        </div>
      )}

      <div className="rounded-xl bg-white p-8 shadow-sm">
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700">
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              maxLength="200"
              placeholder="A concise idea title"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
            <p className="mt-1 text-right text-xs text-slate-400">{form.title.length}/200</p>
          </div>

          <div>
            <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your idea in detail"
              rows="5"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label htmlFor="category" className="mb-1 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
            >
              {IDEA_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Conditional fields for main categories */}
          {form.category === 'Technical Innovation' && (
            <div>
              <label htmlFor="techStack" className="mb-1 block text-sm font-medium text-slate-700">
                Technology Stack Used <span className="text-slate-400 font-normal">(required)</span>
              </label>
              <input
                id="techStack"
                name="techStack"
                type="text"
                value={form.techStack}
                onChange={handleChange}
                placeholder="e.g. React, Node.js, MongoDB"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
            </div>
          )}
          {form.category === 'Process Improvement' && (
            <div>
              <label htmlFor="processDesc" className="mb-1 block text-sm font-medium text-slate-700">
                Current Process Description <span className="text-slate-400 font-normal">(required)</span>
              </label>
              <textarea
                id="processDesc"
                name="processDesc"
                value={form.processDesc}
                onChange={handleChange}
                placeholder="Describe the current process..."
                rows="3"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
            </div>
          )}
          {form.category === 'Client Solution' && (
            <div>
              <label htmlFor="clientName" className="mb-1 block text-sm font-medium text-slate-700">
                Client Name <span className="text-slate-400 font-normal">(required)</span>
              </label>
              <input
                id="clientName"
                name="clientName"
                type="text"
                value={form.clientName}
                onChange={handleChange}
                placeholder="e.g. Acme Corp"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
            </div>
          )}

          <div>
            <label htmlFor="attachment" className="mb-1 block text-sm font-medium text-slate-700">
              Attachment <span className="text-slate-400 font-normal">(PDF, image, or document — max 5 MB)</span>
            </label>
            <div className="relative">
              <input
                ref={fileInputRef}
                id="attachment"
                name="attachment"
                type="file"
                onChange={handleFileChange}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
            {file ? (
              <p className="mt-2 text-xs text-slate-500">
                Selected: <span className="font-medium">{file.name}</span> ({(file.size / 1024).toFixed(1)} KB)
              </p>
            ) : null}
          </div>

          {error ? (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <div className="flex gap-3 pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Idea'}
            </button>
            <Link
              to="/ideas"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}

export default CreateIdeaPage;
