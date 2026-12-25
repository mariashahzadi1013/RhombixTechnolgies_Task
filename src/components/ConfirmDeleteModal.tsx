import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { Book } from '../types/library';

interface ConfirmDeleteModalProps {
  book: Book | null;
  onCancel: () => void;
  onConfirm: (book: Book) => void;
}

export function ConfirmDeleteModal({ book, onCancel, onConfirm }: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!book) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, onCancel]);

  if (!book) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div
        className="animate-folio-fade absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div className="animate-folio-modal relative z-10 w-full max-w-md rounded-2xl border border-slate-700/70 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-xl">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close confirmation"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="delete-modal-title"
              className="text-lg font-medium tracking-tight text-slate-50"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Remove from library?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
              <span className="font-medium text-slate-200">{book.title}</span> will be removed from your collection. Past borrowing records will remain in your history log for reference.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="whitespace-nowrap rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(book)}
            className="whitespace-nowrap rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            Delete Book
          </button>
        </div>
      </div>
    </div>
  );
}
