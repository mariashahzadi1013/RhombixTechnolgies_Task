import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Book } from '../types/library';
import { addDaysISO, getTodayISO } from '../data/seedData';

interface BorrowModalProps {
  book: Book | null;
  onClose: () => void;
  onConfirm: (data: {
    bookId: string;
    borrowerName: string;
    borrowDate: string;
    expectedReturnDate: string;
  }) => void;
}

export function BorrowModal({ book, onClose, onConfirm }: BorrowModalProps) {
  const [borrowerName, setBorrowerName] = useState('');
  const [borrowDate, setBorrowDate] = useState(getTodayISO());
  const [expectedReturnDate, setExpectedReturnDate] = useState(addDaysISO(getTodayISO(), 14));
  const [errors, setErrors] = useState<{
    borrowerName?: string;
    borrowDate?: string;
    expectedReturnDate?: string;
  }>({});

  useEffect(() => {
    if (!book) return;
    const today = getTodayISO();
    setBorrowerName('');
    setBorrowDate(today);
    setExpectedReturnDate(addDaysISO(today, 14));
    setErrors({});
  }, [book]);

  useEffect(() => {
    if (!book) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, onClose]);

  if (!book) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!borrowerName.trim()) {
      next.borrowerName = 'Please enter the borrower name.';
    }
    if (!borrowDate) {
      next.borrowDate = 'Select a borrow date.';
    }
    if (!expectedReturnDate) {
      next.expectedReturnDate = 'Select an expected return date.';
    } else if (borrowDate && expectedReturnDate < borrowDate) {
      next.expectedReturnDate = 'Return date cannot be before borrow date.';
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    onConfirm({
      bookId: book.id,
      borrowerName: borrowerName.trim(),
      borrowDate,
      expectedReturnDate,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="borrow-modal-title"
    >
      <div
        className="animate-folio-fade absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-folio-modal relative z-10 w-full max-w-md rounded-2xl border border-slate-700/70 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-xl sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="min-w-0">
            <h2
              id="borrow-modal-title"
              className="text-xl font-medium tracking-tight text-slate-50"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Lend Book
            </h2>
            <p className="mt-1 truncate text-sm text-slate-400">
              {book.title} <span className="text-slate-600">·</span> {book.author}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label htmlFor="borrower-name" className="block text-xs font-medium text-slate-300">
              Borrower Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="borrower-name"
              type="text"
              autoFocus
              value={borrowerName}
              onChange={(e) => {
                setBorrowerName(e.target.value);
                if (errors.borrowerName) setErrors((err) => ({ ...err, borrowerName: undefined }));
              }}
              placeholder="e.g., Clara Bennett"
              className={`mt-1.5 w-full rounded-lg border bg-slate-950/60 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 ${
                errors.borrowerName
                  ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
                  : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
              }`}
            />
            {errors.borrowerName && (
              <p className="mt-1 text-xs text-rose-400">{errors.borrowerName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="borrow-date" className="block text-xs font-medium text-slate-300">
                Borrow Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="borrow-date"
                type="date"
                value={borrowDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setBorrowDate(val);
                  if (errors.borrowDate) setErrors((err) => ({ ...err, borrowDate: undefined }));
                  if (val && expectedReturnDate && expectedReturnDate < val) {
                    setExpectedReturnDate(addDaysISO(val, 14));
                  }
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-slate-950/60 px-3.5 py-2.5 font-mono text-sm text-slate-100 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
              />
              {errors.borrowDate && (
                <p className="mt-1 text-xs text-rose-400">{errors.borrowDate}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="expected-return-date"
                className="block text-xs font-medium text-slate-300"
              >
                Expected Return <span className="text-rose-400">*</span>
              </label>
              <input
                id="expected-return-date"
                type="date"
                min={borrowDate || undefined}
                value={expectedReturnDate}
                onChange={(e) => {
                  setExpectedReturnDate(e.target.value);
                  if (errors.expectedReturnDate) {
                    setErrors((err) => ({ ...err, expectedReturnDate: undefined }));
                  }
                }}
                className={`mt-1.5 w-full rounded-lg border bg-slate-950/60 px-3.5 py-2.5 font-mono text-sm text-slate-100 transition-colors focus:outline-none focus:ring-2 ${
                  errors.expectedReturnDate
                    ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
                    : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
                }`}
              />
              {errors.expectedReturnDate && (
                <p className="mt-1 text-xs text-rose-400">{errors.expectedReturnDate}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="whitespace-nowrap rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500/60"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="whitespace-nowrap rounded-lg bg-indigo-500 px-5 py-2 text-sm font-medium text-white shadow-sm shadow-indigo-950/50 transition-colors hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Confirm Loan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
