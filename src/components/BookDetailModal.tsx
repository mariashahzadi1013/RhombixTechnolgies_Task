import { useEffect } from 'react';
import { ArrowUpRight, CheckCircle2, Clock, Pencil, RotateCcw, Trash2, X } from 'lucide-react';
import type { Book, BorrowRecord } from '../types/library';
import { formatDateShort, isOverdue } from '../data/seedData';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  records: BorrowRecord[];
  onClose: () => void;
  onBorrow: (book: Book) => void;
  onReturn: (book: Book) => void;
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
}

export function BookDetailModal({
  book,
  records,
  onClose,
  onBorrow,
  onReturn,
  onEdit,
  onDelete,
}: BookDetailModalProps) {
  useEffect(() => {
    if (!book) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, onClose]);

  if (!book) return null;

  const bookRecords = records
    .filter((r) => r.bookId === book.id)
    .sort((a, b) => (a.borrowDate < b.borrowDate ? 1 : -1));

  const activeLoan = bookRecords.find((r) => r.status === 'Active');
  const overdue = activeLoan ? isOverdue(activeLoan) : false;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        className="animate-folio-fade absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-folio-modal relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700/70 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute top-5 right-5 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="mx-auto w-36 shrink-0 sm:mx-0 sm:w-44">
            <BookCover book={book} className="shadow-lg shadow-slate-950/50" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pr-8 text-xs text-slate-400">
                <span>{book.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{book.year}</span>
                {book.isbn && book.isbn !== '—' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{book.isbn}</span>
                  </>
                )}
              </div>

              <h2
                id="detail-modal-title"
                className="mt-2 text-2xl leading-tight font-medium tracking-tight text-slate-50"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {book.title}
              </h2>
              <p className="mt-1 text-sm text-slate-300">{book.author}</p>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium">
                {book.status === 'Available' ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Available on shelf
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      overdue ? 'text-rose-400' : 'text-amber-400'
                    }`}
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    {overdue ? 'Borrowed · Overdue' : 'Borrowed'}
                    {activeLoan && (
                      <span className="font-normal text-slate-400">
                        by {activeLoan.borrowerName} (due {formatDateShort(activeLoan.expectedReturnDate)})
                      </span>
                    )}
                  </span>
                )}
              </div>

              {book.notes && (
                <p className="mt-4 text-sm leading-relaxed text-slate-300/90">
                  {book.notes}
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-800 pt-4">
              {book.status === 'Available' ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBorrow(book);
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  Borrow
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onReturn(book);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-500/15 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors hover:bg-emerald-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Mark Returned
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(book);
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500/60"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(book);
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Individual lending history */}
        <div className="mt-7 border-t border-slate-800 pt-5">
          <h3 className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Lending History ({bookRecords.length})
          </h3>
          {bookRecords.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              This book has not been lent out yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-800/80">
              {bookRecords.map((rec) => {
                const recOverdue = isOverdue(rec);
                return (
                  <div
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-slate-200">{rec.borrowerName}</span>
                      <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {formatDateShort(rec.borrowDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-mono text-slate-400 tabular-nums">
                        {rec.status === 'Returned' && rec.actualReturnDate
                          ? `Returned ${formatDateShort(rec.actualReturnDate)}`
                          : `Due ${formatDateShort(rec.expectedReturnDate)}`}
                      </span>
                      <span
                        className={`font-medium ${
                          rec.status === 'Returned'
                            ? 'text-emerald-400'
                            : recOverdue
                              ? 'text-rose-400'
                              : 'text-amber-400'
                        }`}
                      >
                        {rec.status === 'Returned' ? 'Returned' : recOverdue ? 'Overdue' : 'Active'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
