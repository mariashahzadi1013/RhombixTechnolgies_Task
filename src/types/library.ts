export type BookCategory =
  | 'Technology'
  | 'Fiction'
  | 'Science'
  | 'Self-Help'
  | 'History'
  | 'Biography';

export type BookStatus = 'Available' | 'Borrowed';

export type BorrowRecordStatus = 'Active' | 'Returned';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  isbn: string;
  year: string;
  notes?: string;
  status: BookStatus;
  coverImage?: string;
  coverCropClass?: string;
  createdAt: string;
}

export interface BorrowRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  borrowerName: string;
  borrowDate: string; // YYYY-MM-DD
  expectedReturnDate: string; // YYYY-MM-DD
  actualReturnDate?: string; // YYYY-MM-DD
  status: BorrowRecordStatus;
}

export type ActiveTab = 'library' | 'history';

export type StatusFilter = 'All' | BookStatus;

export type HistoryFilter = 'All' | BorrowRecordStatus;

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

export interface BookFormValues {
  title: string;
  author: string;
  category: BookCategory;
  isbn: string;
  year: string;
  notes: string;
}

export const BOOK_CATEGORIES: BookCategory[] = [
  'Technology',
  'Fiction',
  'Science',
  'Self-Help',
  'History',
  'Biography',
];
