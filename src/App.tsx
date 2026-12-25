import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  BOOK_CATEGORIES,
  type ActiveTab,
  type Book,
  type BookCategory,
  type BookFormValues,
  type BorrowRecord,
  type StatusFilter,
  type ToastMessage,
  type ToastType,
} from './types/library';
import {
  BOOKS_STORAGE_KEY,
  HISTORY_STORAGE_KEY,
  getTodayISO,
  isOverdue,
  loadBooks,
  loadHistory,
} from './data/seedData';
import { BookCover } from './components/BookCover';
import { StatsOverview } from './components/StatsOverview';
import { BookModal } from './components/BookModal';
import { BorrowModal } from './components/BorrowModal';
import { BookDetailModal } from './components/BookDetailModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { BorrowingHistoryView } from './components/BorrowingHistoryView';
import { ToastContainer } from './components/ToastContainer';

const CATEGORY_OPTIONS: Array<'All' | BookCategory> = ['All', ...BOOK_CATEGORIES];
const STATUS_OPTIONS: StatusFilter[] = ['All', 'Available', 'Borrowed'];

export default function App() {
  const [books, setBooks] = useState<Book[]>(() => loadBooks());
  const [history, setHistory] = useState<BorrowRecord[]>(() => loadHistory());
  const [activeTab, setActiveTab] = useState<ActiveTab>('library');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | BookCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('All');

  // Modals
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [borrowingBook, setBorrowingBook] = useState<Book | null>(null);
  const [detailBook, setDetailBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [books]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [history]);

  // Clear pending toast timers on unmount
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const existing = toastTimersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, type: ToastType = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      const timerId = window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
      toastTimersRef.current.set(id, timerId);
    },
    [dismissToast]
  );

  // Active borrower map for quick lookup on cards
  const activeLoansByBook = useMemo(() => {
    const map = new Map<string, BorrowRecord>();
    for (const rec of history) {
      if (rec.status === 'Active') {
        map.set(rec.bookId, rec);
      }
    }
    return map;
  }, [history]);

  const stats = useMemo(() => {
    const totalBooks = books.length;
    const availableBooks = books.filter((b) => b.status === 'Available').length;
    const borrowedBooks = totalBooks - availableBooks;
    const overdueCount = history.filter((r) => isOverdue(r)).length;
    return {
      totalBooks,
      availableBooks,
      borrowedBooks,
      totalRecords: history.length,
      overdueCount,
    };
  }, [books, history]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((book) => {
      if (selectedCategory !== 'All' && book.category !== selectedCategory) return false;
      if (selectedStatus !== 'All' && book.status !== selectedStatus) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q)
      );
    });
  }, [books, searchQuery, selectedCategory, selectedStatus]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'All' || selectedStatus !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedStatus('All');
  };

  // CRUD handlers
  const openAddBook = () => {
    setEditingBook(null);
    setIsBookModalOpen(true);
  };

  const openEditBook = (book: Book) => {
    setEditingBook(book);
    setIsBookModalOpen(true);
  };

  const handleSaveBook = (values: BookFormValues, editingId?: string) => {
    if (editingId) {
      setBooks((prev) =>
        prev.map((book) =>
          book.id === editingId
            ? {
                ...book,
                title: values.title,
                author: values.author,
                category: values.category,
                isbn: values.isbn,
                year: values.year,
                notes: values.notes,
              }
            : book
        )
      );
      // Keep book title in sync on active borrowing records
      setHistory((prev) =>
        prev.map((rec) =>
          rec.bookId === editingId && rec.status === 'Active'
            ? { ...rec, bookTitle: values.title }
            : rec
        )
      );
      setIsBookModalOpen(false);
      setEditingBook(null);
      showToast('Book Updated', `Saved changes to "${values.title}".`, 'info');
      return;
    }

    const newBook: Book = {
      id: `bk-${Date.now()}`,
      title: values.title,
      author: values.author,
      category: values.category,
      isbn: values.isbn,
      year: values.year,
      notes: values.notes,
      status: 'Available',
      createdAt: getTodayISO(),
    };

    setBooks((prev) => [newBook, ...prev]);
    setIsBookModalOpen(false);
    setActiveTab('library');
    showToast('Book Added', `"${newBook.title}" is now on your shelf.`, 'success');
  };

  const handleConfirmDelete = (book: Book) => {
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
    setDeletingBook(null);
    if (detailBook?.id === book.id) setDetailBook(null);
    showToast('Book Deleted', `Removed "${book.title}" from your library.`, 'warning');
  };

  // Borrowing handlers
  const handleConfirmBorrow = ({
    bookId,
    borrowerName,
    borrowDate,
    expectedReturnDate,
  }: {
    bookId: string;
    borrowerName: string;
    borrowDate: string;
    expectedReturnDate: string;
  }) => {
    const target = books.find((b) => b.id === bookId);
    if (!target) return;

    const record: BorrowRecord = {
      id: `br-${Date.now()}`,
      bookId: target.id,
      bookTitle: target.title,
      borrowerName,
      borrowDate,
      expectedReturnDate,
      status: 'Active',
    };

    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, status: 'Borrowed' } : b))
    );
    setHistory((prev) => [record, ...prev]);
    setBorrowingBook(null);
    showToast('Book Borrowed', `Lent "${target.title}" to ${borrowerName}.`, 'info');
  };

  const handleReturnBook = (book: Book) => {
    const today = getTodayISO();
    setBooks((prev) =>
      prev.map((b) => (b.id === book.id ? { ...b, status: 'Available' } : b))
    );
    setHistory((prev) => {
      let updated = false;
      return prev.map((rec) => {
        if (!updated && rec.bookId === book.id && rec.status === 'Active') {
          updated = true;
          return { ...rec, status: 'Returned', actualReturnDate: today };
        }
        return rec;
      });
    });
    showToast('Book Returned', `"${book.title}" is available again.`, 'success');
  };

  const handleReturnRecord = (record: BorrowRecord) => {
    const today = getTodayISO();
    setHistory((prev) =>
      prev.map((rec) =>
        rec.id === record.id
          ? { ...rec, status: 'Returned', actualReturnDate: today }
          : rec
      )
    );
    setBooks((prev) =>
      prev.map((b) => (b.id === record.bookId ? { ...b, status: 'Available' } : b))
    );
    showToast('Book Returned', `"${record.bookTitle}" marked as returned.`, 'success');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar Contract: Brand wordmark — nav links — 1 primary action */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0f172a]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('library');
            }}
            className="shrink-0 whitespace-nowrap text-xl font-medium tracking-tight text-slate-50 transition-opacity hover:opacity-85"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Folio
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-5 sm:gap-7">
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`relative whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 ${
                activeTab === 'library'
                  ? 'text-slate-50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Library
              {activeTab === 'library' && (
                <span
                  className="absolute right-0 -bottom-[19px] left-0 h-[2px] bg-indigo-400"
                  aria-hidden="true"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`relative whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 ${
                activeTab === 'history'
                  ? 'text-slate-50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Borrowing History
              {activeTab === 'history' && (
                <span
                  className="absolute right-0 -bottom-[19px] left-0 h-[2px] bg-indigo-400"
                  aria-hidden="true"
                />
              )}
            </button>
          </nav>

          <button
            type="button"
            onClick={openAddBook}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-500 px-3.5 py-2 text-sm font-medium text-white shadow-sm shadow-indigo-950/60 transition-colors hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:px-4"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Book</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="flex flex-col gap-1">
          <h1
            className="text-2xl font-medium tracking-tight text-slate-50 sm:text-3xl"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            {activeTab === 'library' ? 'Personal Library' : 'Borrowing History'}
          </h1>
          <p className="text-sm text-slate-400">
            {activeTab === 'library'
              ? 'Curate your shelves, search by title or ISBN, and track every book you lend out.'
              : 'Review active loans, upcoming return dates, and completed borrowing records.'}
          </p>
        </div>

        {/* 1. Dashboard & Stats Overview */}
        <StatsOverview
          totalBooks={stats.totalBooks}
          availableBooks={stats.availableBooks}
          borrowedBooks={stats.borrowedBooks}
          totalRecords={stats.totalRecords}
          overdueCount={stats.overdueCount}
          onNavigateTab={setActiveTab}
          onFilterStatus={(status) => {
            setSelectedStatus(status);
            setSelectedCategory('All');
          }}
        />

        {activeTab === 'library' ? (
          <section aria-label="Book library catalog" className="space-y-6">
            {/* 2. Search & Filtering Toolbar */}
            <div className="space-y-3.5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-md">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title, author, or ISBN..."
                    aria-label="Search books by title, author, or ISBN"
                    className="w-full rounded-xl border border-slate-800/90 bg-slate-900/70 py-2.5 pr-9 pl-10 text-sm text-slate-100 placeholder-slate-500 backdrop-blur-md transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search query"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Status filter segmented control */}
                <div
                  role="group"
                  aria-label="Filter books by availability status"
                  className="inline-flex w-full items-center gap-1 rounded-xl border border-slate-800/90 bg-slate-900/70 p-1 sm:w-auto"
                >
                  {STATUS_OPTIONS.map((status) => {
                    const active = selectedStatus === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setSelectedStatus(status)}
                        className={`flex-1 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:flex-initial ${
                          active
                            ? 'bg-indigo-500 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-100'
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category filter buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="Filter books by category"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {CATEGORY_OPTIONS.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 ${
                          active
                            ? 'bg-slate-100 text-slate-900'
                            : 'border border-slate-800/80 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-100'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="font-mono tabular-nums">
                    {filteredBooks.length} of {books.length}{' '}
                    {books.length === 1 ? 'book' : 'books'}
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="whitespace-nowrap font-medium text-indigo-400 transition-colors hover:text-indigo-300"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Book Library Grid */}
            {filteredBooks.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/50 px-6 py-20 text-center backdrop-blur-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800/80 text-slate-400">
                  <BookOpen className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2
                  className="mt-4 text-lg font-medium text-slate-100"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {books.length === 0 ? 'Your library is empty' : 'No books match your filters'}
                </h2>
                <p className="mt-1.5 max-w-sm text-sm text-slate-400">
                  {books.length === 0
                    ? 'Add your first book to begin building your personal catalog and lending log.'
                    : 'Try adjusting your search query, category, or availability filter.'}
                </p>
                {books.length === 0 ? (
                  <button
                    type="button"
                    onClick={openAddBook}
                    className="mt-5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add First Book
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 whitespace-nowrap rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredBooks.map((book) => {
                  const activeLoan = activeLoansByBook.get(book.id);
                  const overdue = activeLoan ? isOverdue(activeLoan) : false;

                  return (
                    <article
                      key={book.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 backdrop-blur-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-slate-700/90 hover:bg-slate-900/85 hover:shadow-xl hover:shadow-slate-950/40"
                    >
                      {/* Cover Art Button (opens quick detail view) */}
                      <button
                        type="button"
                        onClick={() => setDetailBook(book)}
                        aria-label={`View details for ${book.title}`}
                        className="block w-full overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/70"
                      >
                        <BookCover book={book} />
                      </button>

                      {/* Metadata & Content */}
                      <div className="mt-4 flex flex-1 flex-col">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate text-slate-400">
                            {book.category}
                            {book.year && book.year !== '—' && (
                              <>
                                <span className="mx-1.5 text-slate-600" aria-hidden="true">
                                  ·
                                </span>
                                <span className="font-mono tabular-nums">{book.year}</span>
                              </>
                            )}
                          </span>

                          {book.status === 'Available' ? (
                            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Available
                            </span>
                          ) : (
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 font-medium ${
                                overdue ? 'text-rose-400' : 'text-amber-400'
                              }`}
                            >
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {overdue ? 'Overdue' : 'Borrowed'}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setDetailBook(book)}
                          className="mt-2 text-left focus-visible:outline-none focus-visible:underline"
                        >
                          <h2
                            className="line-clamp-2 text-[17px] leading-snug font-medium tracking-tight text-slate-50 transition-colors group-hover:text-indigo-200"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            {book.title}
                          </h2>
                        </button>

                        <p className="mt-1 truncate text-sm text-slate-400">{book.author}</p>

                        {activeLoan && (
                          <p className="mt-2 truncate text-xs text-slate-400">
                            With{' '}
                            <span className="font-medium text-slate-200">
                              {activeLoan.borrowerName}
                            </span>
                          </p>
                        )}

                        {/* Quick Action Row */}
                        <div className="mt-auto pt-4">
                          <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3.5">
                          {book.status === 'Available' ? (
                            <button
                              type="button"
                              onClick={() => setBorrowingBook(book)}
                              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-300 transition-colors hover:bg-indigo-500/25 hover:text-indigo-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              Borrow
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleReturnBook(book)}
                              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/25 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              Return
                            </button>
                          )}

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditBook(book)}
                              aria-label={`Edit ${book.title}`}
                              title="Edit book"
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500/60"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingBook(book)}
                              aria-label={`Delete ${book.title}`}
                              title="Delete book"
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <BorrowingHistoryView
            records={history}
            books={books}
            onReturnRecord={handleReturnRecord}
            onBrowseLibrary={() => setActiveTab('library')}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="mt-12 border-t border-slate-800/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>Folio — Personal Book Library</span>
          <span>Saved locally in your browser</span>
        </div>
      </footer>

      {/* Modals */}
      <BookModal
        isOpen={isBookModalOpen}
        editingBook={editingBook}
        onClose={() => {
          setIsBookModalOpen(false);
          setEditingBook(null);
        }}
        onSubmit={handleSaveBook}
      />

      <BorrowModal
        book={borrowingBook}
        onClose={() => setBorrowingBook(null)}
        onConfirm={handleConfirmBorrow}
      />

      <BookDetailModal
        book={detailBook}
        records={history}
        onClose={() => setDetailBook(null)}
        onBorrow={(book) => setBorrowingBook(book)}
        onReturn={handleReturnBook}
        onEdit={openEditBook}
        onDelete={(book) => setDeletingBook(book)}
      />

      <ConfirmDeleteModal
        book={deletingBook}
        onCancel={() => setDeletingBook(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
