import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { createIdeaRequest } from '../api/ideaApi';
import { IDEA_CATEGORIES } from '../utils/ideaConstants';

function CreateIdeaPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: IDEA_CATEGORIES[0],
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

    if (!form.title.trim() || !form.description.trim() || !form.category || !file) {
      setError('All fields including a file are required.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File must be smaller than 5 MB.');
      return;
    }

    try {
      setIsSubmitting(true);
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
    <section className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Submit an Idea</h1>
      <p className="mt-1 text-sm text-slate-600">
        Share your innovation idea with a title, description, category, and attachment.
      </p>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium">
            Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            maxLength="200"
            placeholder="Brief idea title"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Detailed description of your idea"
            rows="5"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          >
            {IDEA_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="attachment" className="mb-1 block text-sm font-medium">
            Attachment (PDF, image, or document)
          </label>
          <input
            ref={fileInputRef}
            id="attachment"
            name="attachment"
            type="file"
            onChange={handleFileChange}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
          />
          {file ? (
            <p className="mt-2 text-xs text-slate-500">
              Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </p>
          ) : null}
        </div>

        {error ? (
          <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Idea'}
        </button>
      </form>
    </section>
  );
}

export default CreateIdeaPage;
