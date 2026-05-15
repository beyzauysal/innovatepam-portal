import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { createIdeaRequest, getIdeaRequest, updateDraftIdeaRequest } from '../api/ideaApi';
import { IDEA_CATEGORIES } from '../utils/ideaConstants';

// Allowed file types for Phase 3 multi-media support
const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_FILES = 3;

const getFileKey = (file) => `${file.name}:${file.size}:${file.type}:${file.lastModified}`;

// Validate a single file
const validateFile = (file) => {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return `File type not allowed: ${file.name}. Allowed: JPG, PNG, GIF, WebP, PDF, DOC, DOCX, TXT`;
  }
  if (file.size > MAX_FILE_SIZE) {
    return `File too large: ${file.name}. Max size is 5 MB.`;
  }
  return null;
};

function CreateIdeaPage() {
  const { ideaId } = useParams();
  const isEditDraftMode = Boolean(ideaId);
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
  const [files, setFiles] = useState([]);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingDraft, setIsLoadingDraft] = useState(false);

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

  useEffect(() => {
    const loadDraft = async () => {
      if (!isEditDraftMode) return;

      try {
        setIsLoadingDraft(true);
        setError('');
        const idea = await getIdeaRequest(ideaId);

        if (idea.status !== 'draft') {
          setError('Only draft ideas can be edited.');
          return;
        }

        setForm((prev) => ({
          ...prev,
          title: idea.title || '',
          description: idea.description || '',
          category: idea.category || IDEA_CATEGORIES[0],
        }));

        const loadedAttachments = idea.attachments?.length > 0
          ? idea.attachments
          : idea.attachment
            ? [idea.attachment]
            : [];
        setExistingAttachments(loadedAttachments);
      } catch (requestError) {
        setError(requestError?.response?.data?.message || 'Unable to load draft.');
      } finally {
        setIsLoadingDraft(false);
      }
    };

    loadDraft();
  }, [ideaId, isEditDraftMode]);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    if (selectedFiles.length === 0) {
      return;
    }

    // Validate each file
    for (const f of selectedFiles) {
      const fileError = validateFile(f);
      if (fileError) {
        setError(fileError);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }
    }

    const existingFileKeys = new Set(files.map(getFileKey));
    const nextFiles = [...files];
    let duplicateCount = 0;

    for (const file of selectedFiles) {
      const key = getFileKey(file);
      if (existingFileKeys.has(key)) {
        duplicateCount += 1;
        continue;
      }
      existingFileKeys.add(key);
      nextFiles.push(file);
    }

    if (nextFiles.length > MAX_FILES) {
      setError(`Maximum ${MAX_FILES} files allowed. You currently have ${files.length} and tried to add ${selectedFiles.length}.`);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setFiles(nextFiles);
    if (duplicateCount > 0) {
      setError(`${duplicateCount} duplicate file${duplicateCount > 1 ? 's were' : ' was'} skipped.`);
    } else {
      setError('');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingAttachment = (relativePath) => {
    setExistingAttachments((prev) => prev.filter((att) => att.relativePath !== relativePath));
  };

  const handleChooseFiles = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (event, mode = 'submit') => {
    event.preventDefault();
    setError('');

    const isDraftSave = mode === 'draft';

    // Validate required fields only for final submission
    if (!isDraftSave) {
      if (!form.title.trim() || !form.description.trim() || !form.category) {
        setError('Title, description, and category are required for submission.');
        return;
      }

      const hasExistingAttachments = existingAttachments.length > 0;
      if (files.length === 0 && !hasExistingAttachments) {
        setError('At least one attachment is required for submission.');
        return;
      }
    }

    // Validate conditional fields
    if (!isDraftSave && form.category === 'Technical Innovation' && !form.techStack.trim()) {
      setError('Please specify the technology stack used.');
      return;
    }
    if (!isDraftSave && form.category === 'Process Improvement' && !form.processDesc.trim()) {
      setError('Please describe the current process.');
      return;
    }
    if (!isDraftSave && form.category === 'Client Solution' && !form.clientName.trim()) {
      setError('Please enter the client name.');
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        attachments: files,
        keepExistingAttachmentPaths: existingAttachments.map((att) => att.relativePath),
      };

      if (isEditDraftMode) {
        await updateDraftIdeaRequest(ideaId, {
          ...payload,
          submitDraft: !isDraftSave,
        });
      } else {
        await createIdeaRequest({
          ...payload,
          saveAsDraft: isDraftSave,
        });
      }

      navigate('/ideas', { replace: true });
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message || 'Unable to create idea. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingDraft) {
    return (
      <section className="mx-auto max-w-2xl">
        <div className="space-y-3">
          <div className="h-10 animate-pulse rounded bg-slate-200" />
          <div className="h-40 animate-pulse rounded bg-slate-200" />
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">
          {isEditDraftMode ? 'Edit Draft' : 'Submit an Idea'}
        </h1>
        <Link to="/ideas" className="text-sm text-slate-500 hover:text-slate-900">
          ← Back to Ideas
        </Link>
      </div>
      <p className="mb-6 text-sm text-slate-500">
        {isEditDraftMode
          ? 'Update your draft and submit when ready.'
          : 'Share your innovation idea with a title, description, category, and supporting attachment.'}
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
            <label htmlFor="attachments" className="mb-1 block text-sm font-medium text-slate-700">
              Attachments <span className="text-slate-400 font-normal">(1-3 files, max 5 MB each)</span>
            </label>
            <div className="relative rounded-lg border border-slate-300 bg-white px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleChooseFiles}
                  className="rounded-md border border-slate-300 bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
                >
                  Choose Files
                </button>
                <span className="flex-1 truncate text-sm text-slate-600">
                  {files.length === 0
                    ? 'No files selected'
                    : `${files.length} file${files.length > 1 ? 's' : ''} selected`}
                </span>
              </div>
              <input
                ref={fileInputRef}
                id="attachments"
                name="attachments"
                type="file"
                onChange={handleFileChange}
                multiple
                className="sr-only"
              />
            </div>
            
            {/* Display selected files */}
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-medium text-slate-600">Selected Files ({files.length}/{MAX_FILES}):</p>
                {files.map((f, idx) => (
                  <div key={getFileKey(f)} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 border border-slate-200">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-700 truncate">{f.name}</p>
                      <p className="text-xs text-slate-500">{(f.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="ml-2 text-xs text-rose-600 hover:text-rose-700 font-medium"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {isEditDraftMode && existingAttachments.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-medium text-slate-600">
                  Existing Attachments ({existingAttachments.length}):
                </p>
                {existingAttachments.map((att) => (
                  <div
                    key={att.relativePath}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-slate-700">{att.originalName}</p>
                      <p className="text-xs text-slate-500">Already uploaded</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeExistingAttachment(att.relativePath)}
                      className="ml-2 text-xs font-medium text-rose-600 hover:text-rose-700"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <p className="text-xs text-slate-500">
                  New files will be added to the remaining attachments.
                </p>
              </div>
            )}
          </div>

          {error ? (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={(event) => handleSubmit(event, 'draft')}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : 'Save as Draft'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting...' : isEditDraftMode ? 'Submit Draft' : 'Submit Idea'}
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
