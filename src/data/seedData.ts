import type { Book, BorrowRecord, BookCategory } from '../types/library';

export const BOOKS_STORAGE_KEY = 'folio_library_books_v1';
export const HISTORY_STORAGE_KEY = 'folio_library_history_v1';

export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateShort(dateISO: string): string {
  if (!dateISO) return '—';
  const parts = dateISO.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateISO;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isOverdue(record: BorrowRecord): boolean {
  if (record.status !== 'Active') return false;
  return record.expectedReturnDate < getTodayISO();
}

export const CATEGORY_COVER_STYLES: Record<
  BookCategory,
  {
    bg: string;
    accent: string;
    line: string;
    text: string;
  }
> = {
  Technology: {
    bg: 'from-[#161f38] via-[#10182b] to-[#0b1120]',
    accent: '#818cf8',
    line: 'rgba(129, 140, 248, 0.28)',
    text: '#c7d2fe',
  },
  Fiction: {
    bg: 'from-[#1c2233] via-[#141926] to-[#0c1018]',
    accent: '#94a3b8',
    line: 'rgba(148, 163, 184, 0.25)',
    text: '#e2e8f0',
  },
  Science: {
    bg: 'from-[#11242b] via-[#0e1b24] to-[#09121a]',
    accent: '#34d399',
    line: 'rgba(52, 211, 153, 0.26)',
    text: '#a7f3d0',
  },
  'Self-Help': {
    bg: 'from-[#162724] via-[#101c1d] to-[#0a1314]',
    accent: '#6ee7b7',
    line: 'rgba(110, 231, 183, 0.24)',
    text: '#d1fae5',
  },
  History: {
    bg: 'from-[#28211b] via-[#1c1816] to-[#110f10]',
    accent: '#fbbf24',
    line: 'rgba(251, 191, 36, 0.24)',
    text: '#fde68a',
  },
  Biography: {
    bg: 'from-[#212031] via-[#171724] to-[#0e0f17]',
    accent: '#a5b4fc',
    line: 'rgba(165, 180, 252, 0.26)',
    text: '#e0e7ff',
  },
};

export function createSeedBooks(): Book[] {
  return [
    {
      id: 'bk-101',
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      category: 'Technology',
      isbn: '978-1449373320',
      year: '2017',
      notes: 'Essential guide to replication, partitioning, and distributed consensus. Chapters 5 and 7 are bookmarked.',
      status: 'Available',
      coverImage: '/src/assets/images/cover_technology_nodes_1798209099834.jpg',
      createdAt: '2026-10-04',
    },
    {
      id: 'bk-102',
      title: 'Piranesi',
      author: 'Susanna Clarke',
      category: 'Fiction',
      isbn: '978-1635575637',
      year: '2020',
      notes: 'Atmospheric novel set inside an infinite classical House of tides and marble statues.',
      status: 'Borrowed',
      coverImage: '/src/assets/images/cover_fiction_labyrinth_1798209100299.jpg',
      createdAt: '2026-10-12',
    },
    {
      id: 'bk-103',
      title: 'Cosmos',
      author: 'Carl Sagan',
      category: 'Science',
      isbn: '978-0345539434',
      year: '1980',
      notes: 'Annotated edition exploring cosmic evolution, stellar nurseries, and the history of astronomy.',
      status: 'Available',
      coverImage: '/src/assets/images/cover_science_cosmos_1798209102714.jpg',
      createdAt: '2026-10-19',
    },
    {
      id: 'bk-104',
      title: 'Deep Work',
      author: 'Cal Newport',
      category: 'Self-Help',
      isbn: '978-1455586691',
      year: '2016',
      notes: 'Practical framework for uninterrupted concentration and deliberate cognitive craft.',
      status: 'Available',
      coverImage: '/src/assets/images/cover_selfhelp_focus_1798209101723.jpg',
      coverCropClass: 'scale-[1.38] object-center',
      createdAt: '2026-10-28',
    },
    {
      id: 'bk-105',
      title: 'The Silk Roads',
      author: 'Peter Frankopan',
      category: 'History',
      isbn: '978-1101912379',
      year: '2015',
      notes: 'A sweeping history told through the trade corridors linking East and West.',
      status: 'Borrowed',
      coverImage: '/src/assets/images/cover_history_silk_1798209103332.jpg',
      createdAt: '2026-11-05',
    },
    {
      id: 'bk-106',
      title: 'Steve Jobs',
      author: 'Walter Isaacson',
      category: 'Biography',
      isbn: '978-1451648539',
      year: '2011',
      notes: 'Hardcover first printing. Focuses on product craft and the intersection of design and engineering.',
      status: 'Available',
      coverImage: '/src/assets/images/cover_biography_portrait_1798209103026.jpg',
      createdAt: '2026-11-11',
    },
    {
      id: 'bk-107',
      title: 'The Pragmatic Programmer',
      author: 'David Thomas & Andrew Hunt',
      category: 'Technology',
      isbn: '978-0135957059',
      year: '2019',
      notes: '20th Anniversary Edition. Clear thinking on software architecture and maintainability.',
      status: 'Available',
      createdAt: '2026-11-22',
    },
    {
      id: 'bk-108',
      title: 'Project Hail Mary',
      author: 'Andy Weir',
      category: 'Fiction',
      isbn: '978-0593135204',
      year: '2021',
      notes: 'Lent out earlier this autumn and returned in great condition. Favorite sci-fi reread.',
      status: 'Available',
      createdAt: '2026-12-01',
    },
  ];
}

export function createSeedHistory(): BorrowRecord[] {
  const today = getTodayISO();
  return [
    {
      id: 'br-201',
      bookId: 'bk-102',
      bookTitle: 'Piranesi',
      borrowerName: 'Elena Rostova',
      borrowDate: addDaysISO(today, -9),
      expectedReturnDate: addDaysISO(today, 5),
      status: 'Active',
    },
    {
      id: 'br-202',
      bookId: 'bk-105',
      bookTitle: 'The Silk Roads',
      borrowerName: 'Marcus Vance',
      borrowDate: addDaysISO(today, -21),
      expectedReturnDate: addDaysISO(today, -3),
      status: 'Active',
    },
    {
      id: 'br-203',
      bookId: 'bk-108',
      bookTitle: 'Project Hail Mary',
      borrowerName: 'Sora Takahashi',
      borrowDate: addDaysISO(today, -34),
      expectedReturnDate: addDaysISO(today, -20),
      actualReturnDate: addDaysISO(today, -18),
      status: 'Returned',
    },
  ];
}

export function loadBooks(): Book[] {
  try {
    const raw = localStorage.getItem(BOOKS_STORAGE_KEY);
    if (!raw) return createSeedBooks();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createSeedBooks();
  } catch {
    return createSeedBooks();
  }
}

export function loadHistory(): BorrowRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return createSeedHistory();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : createSeedHistory();
  } catch {
    return createSeedHistory();
  }
}
