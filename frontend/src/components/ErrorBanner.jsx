import React from 'react';

function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="mb-6 flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
      <p>{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="ml-2 text-rose-600 hover:text-rose-700 font-medium"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}

export default ErrorBanner;
