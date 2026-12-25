import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { BOOK_CATEGORIES, type Book, type BookCategory, type BookFormValues } from '../types/library';

interface BookModalProps {
  isOpen: boolean;
  editingBook: Book | null;
  onClose: () => void;
  onSubmit: (values: BookFormValues, editingId?: string) => void;
}

const INITIAL_VALUES: BookFormValues = {
  title: '',
  author: '',
  category: 'Technology',
  isbn: '',
  year: '',
  notes: '',
};

export function BookModal({ isOpen, editingBook, onClose, onSubmit }: BookModalProps) {
  const [values, setValues] = useState<BookFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Partial<Record<keyof BookFormValues, string>>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingBook) {
      setValues({
        title: editingBook.title,
        author: editingBook.author,
        category: editingBook.category,
        isbn: editingBook.isbn,
        year: editingBook.year,
        notes: editingBook.notes ?? '',
      });
    } else {
      setValues({
        ...INITIAL_VALUES,
        year: String(new Date().getFullYear()),
      });
    }
    setErrors({});
  }, [isOpen, editingBook]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const next: Partial<Record<keyof BookFormValues, string>> = {};
    if (!values.title.trim()) next.title = 'Please enter a book title.';
    if (!values.author.trim()) next.author = 'Please enter the author name.';
    if (values.year.trim()) {
      const yearNum = Number(values.year.trim());
      if (!Number.isInteger(yearNum) || yearNum < 1000 || yearNum > new Date().getFullYear() + 2) {
        next.year = 'Enter a valid 4-digit year.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(
      {
        title: values.title.trim(),
        author: values.author.trim(),
        category: values.category,
        isbn: values.isbn.trim() || '—',
        year: values.year.trim() || '—',
        notes: values.notes.trim(),
      },
      editingBook?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div
        className="animate-folio-fade absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-folio-modal relative z-10 w-full max-w-lg rounded-2xl border border-slate-700/70 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-xl sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2
              id="book-modal-title"
              className="text-xl font-medium tracking-tight text-slate-50"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {editingBook ? 'Edit Book Details' : 'Add New Book'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {editingBook
                ? 'Update catalog information and personal notes.'
                : 'Catalog a new edition in your personal library.'}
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
            <label htmlFor="book-title" className="block text-xs font-medium text-slate-300">
              Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="book-title"
              type="text"
              autoFocus
              value={values.title}
              onChange={(e) => {
                setValues((v) => ({ ...v, title: e.target.value }));
                if (errors.title) setErrors((err) => ({ ...err, title: undefined }));
              }}
              placeholder="e.g., The Design of Everyday Things"
              className={`mt-1.5 w-full rounded-lg border bg-slate-950/60 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
                  : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
              }`}
            />
            {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="book-author" className="block text-xs font-medium text-slate-300">
                Author <span className="text-rose-400">*</span>
              </label>
              <input
                id="book-author"
                type="text"
                value={values.author}
                onChange={(e) => {
                  setValues((v) => ({ ...v, author: e.target.value }));
                  if (errors.author) setErrors((err) => ({ ...err, author: undefined }));
                }}
                placeholder="e.g., Don Norman"
                className={`mt-1.5 w-full rounded-lg border bg-slate-950/60 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 ${
                  errors.author
                    ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
                    : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
                }`}
              />
              {errors.author && <p className="mt-1 text-xs text-rose-400">{errors.author}</p>}
            </div>

            <div>
              <label htmlFor="book-category" className="block text-xs font-medium text-slate-300">
                Category
              </label>
              <select
                id="book-category"
                value={values.category}
                onChange={(e) =>
                  setValues((v) => ({ ...v, category: e.target.value as BookCategory }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-slate-950/60 px-3.5 py-2.5 text-sm text-slate-100 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
              >
                {BOOK_CATEGORIES.map((category) => (
                  <option key={category} value={category} className="bg-slate-900 text-slate-100">
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="book-isbn" className="block text-xs font-medium text-slate-300">
                ISBN
              </label>
              <input
                id="book-isbn"
                type="text"
                value={values.isbn}
                onChange={(e) => setValues((v) => ({ ...v, isbn: e.target.value }))}
                placeholder="978-0465050659"
                className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-slate-950/60 px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder-slate-500 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
              />
            </div>

            <div>
              <label htmlFor="book-year" className="block text-xs font-medium text-slate-300">
                Publication Year
              </label>
              <input
                id="book-year"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={values.year}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                  setValues((v) => ({ ...v, year: digits }));
                  if (errors.year) setErrors((err) => ({ ...err, year: undefined }));
                }}
                placeholder="2013"
                className={`mt-1.5 w-full rounded-lg border bg-slate-950/60 px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder-slate-500 transition-colors focus:outline-none focus:ring-2 ${
                  errors.year
                    ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
                    : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
                }`}
              />
              {errors.year && <p className="mt-1 text-xs text-rose-400">{errors.year}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="book-notes" className="block text-xs font-medium text-slate-300">
              Notes <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="book-notes"
              rows={3}
              value={values.notes}
              onChange={(e) => setValues((v) => ({ ...v, notes: e.target.value }))}
              placeholder="Edition details, shelf location, favorite chapters..."
              className="mt-1.5 w-full resize-none rounded-lg border border-slate-700/80 bg-slate-950/60 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
            />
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
              {editingBook ? 'Save Changes' : 'Add to Library'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
