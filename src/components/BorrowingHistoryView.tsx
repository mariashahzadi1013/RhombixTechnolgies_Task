import { useMemo, useState } from 'react';
import { History, RotateCcw, Search, X } from 'lucide-react';
import type { Book, BorrowRecord, HistoryFilter } from '../types/library';
import { formatDateShort, isOverdue } from '../data/seedData';

interface BorrowingHistoryViewProps {
  records: BorrowRecord[];
  books: Book[];
  onReturnRecord: (record: BorrowRecord) => void;
  onBrowseLibrary: () => void;
}

const FILTERS: HistoryFilter[] = ['All', 'Active', 'Returned'];

export function BorrowingHistoryView({
  records,
  books,
  onReturnRecord,
  onBrowseLibrary,
}: BorrowingHistoryViewProps) {
  const [filter, setFilter] = useState<HistoryFilter>('All');
  const [query, setQuery] = useState('');

  const bookMap = useMemo(() => {
    const map = new Map<string, Book>();
    for (const book of books) {
      map.set(book.id, book);
    }
    return map;
  }, [books]);

  const counts = useMemo(() => {
    let active = 0;
    let returned = 0;
    for (const rec of records) {
      if (rec.status === 'Active') active += 1;
      else returned += 1;
    }
    return { all: records.length, active, returned };
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...records]
      .filter((rec) => {
        if (filter !== 'All' && rec.status !== filter) return false;
        if (!q) return true;
        return (
          rec.bookTitle.toLowerCase().includes(q) ||
          rec.borrowerName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Active first, then newest borrow date
        if (a.status !== b.status) return a.status === 'Active' ? -1 : 1;
        return a.borrowDate < b.borrowDate ? 1 : -1;
      });
  }, [records, filter, query]);

  return (
    <section aria-label="Borrowing history" className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by book title or borrower..."
            aria-label="Search borrowing history"
            className="w-full rounded-xl border border-slate-800/90 bg-slate-900/70 py-2.5 pr-9 pl-10 text-sm text-slate-100 placeholder-slate-500 backdrop-blur-md transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter borrowing records by status"
          className="inline-flex w-full items-center gap-1 rounded-xl border border-slate-800/90 bg-slate-900/70 p-1 sm:w-auto"
        >
          {FILTERS.map((option) => {
            const count =
              option === 'All'
                ? counts.all
                : option === 'Active'
                  ? counts.active
                  : counts.returned;
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={`flex-1 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:flex-initial ${
                  active
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {option}{' '}
                <span className={`ml-1 font-mono tabular-nums ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table / Empty state */}
      <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-md">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800/80 text-slate-400">
              <History className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3
              className="mt-4 text-lg font-medium text-slate-100"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              No matching borrowing records
            </h3>
            <p className="mt-1.5 max-w-sm text-sm text-slate-400">
              {records.length === 0
                ? 'When you lend out a book from your library, each transaction will appear here.'
                : 'Try clearing your search or switching to another status filter.'}
            </p>
            {records.length === 0 ? (
              <button
                type="button"
                onClick={onBrowseLibrary}
                className="mt-5 whitespace-nowrap rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
              >
                Browse Library
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilter('All');
                }}
                className="mt-5 whitespace-nowrap rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800/90 text-xs font-medium text-slate-400">
                    <th className="px-5 py-3.5">Book Title</th>
                    <th className="px-5 py-3.5">Borrower</th>
                    <th className="px-5 py-3.5">Borrow Date</th>
                    <th className="px-5 py-3.5">Return Date</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filtered.map((rec) => {
                    const overdue = isOverdue(rec);
                    const bookExists = bookMap.has(rec.bookId);
                    return (
                      <tr
                        key={rec.id}
                        className="transition-colors hover:bg-slate-800/35"
                      >
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-slate-100">
                            {rec.bookTitle}
                          </div>
                          {!bookExists && (
                            <div className="mt-0.5 text-xs text-slate-500">
                              Removed from library
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-slate-300">
                          {rec.borrowerName}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">
                          {formatDateShort(rec.borrowDate)}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs tabular-nums">
                          {rec.status === 'Returned' && rec.actualReturnDate ? (
                            <span className="text-slate-300">
                              {formatDateShort(rec.actualReturnDate)}
                            </span>
                          ) : (
                            <span className={overdue ? 'text-rose-400' : 'text-slate-400'}>
                              Due {formatDateShort(rec.expectedReturnDate)}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`text-xs font-medium ${
                              rec.status === 'Returned'
                                ? 'text-emerald-400'
                                : overdue
                                  ? 'text-rose-400'
                                  : 'text-amber-400'
                            }`}
                          >
                            {rec.status === 'Returned'
                              ? 'Returned'
                              : overdue
                                ? 'Overdue'
                                : 'Active'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {rec.status === 'Active' ? (
                            <button
                              type="button"
                              onClick={() => onReturnRecord(rec)}
                              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-500/12 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              Return
                            </button>
                          ) : (
                            <span className="text-xs text-slate-500">Completed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked ledger */}
            <div className="divide-y divide-slate-800/80 md:hidden">
              {filtered.map((rec) => {
                const overdue = isOverdue(rec);
                return (
                  <div key={rec.id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-100">{rec.bookTitle}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Borrowed by <span className="text-slate-200">{rec.borrowerName}</span>
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-xs font-medium ${
                          rec.status === 'Returned'
                            ? 'text-emerald-400'
                            : overdue
                              ? 'text-rose-400'
                              : 'text-amber-400'
                        }`}
                      >
                        {rec.status === 'Returned'
                          ? 'Returned'
                          : overdue
                            ? 'Overdue'
                            : 'Active'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1 text-xs">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-slate-400 tabular-nums">
                        <span>{formatDateShort(rec.borrowDate)}</span>
                        <span aria-hidden="true">→</span>
                        <span className={overdue ? 'text-rose-400' : 'text-slate-300'}>
                          {rec.status === 'Returned' && rec.actualReturnDate
                            ? formatDateShort(rec.actualReturnDate)
                            : `Due ${formatDateShort(rec.expectedReturnDate)}`}
                        </span>
                      </div>

                      {rec.status === 'Active' && (
                        <button
                          type="button"
                          onClick={() => onReturnRecord(rec)}
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-emerald-500/12 px-2.5 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/22"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          Return
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
