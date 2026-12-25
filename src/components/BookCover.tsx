import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Book, BookCategory } from '../types/library';
import { CATEGORY_COVER_STYLES } from '../data/seedData';

interface BookCoverProps {
  book: Book;
  className?: string;
}

function CategoryGlyph({ category, color }: { category: BookCategory; color: string }) {
  switch (category) {
    case 'Technology':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-80" fill="none" aria-hidden="true">
          <rect x="24" y="24" width="72" height="72" rx="4" stroke={color} strokeWidth="0.9" strokeOpacity="0.45" />
          <circle cx="42" cy="42" r="5" stroke={color} strokeWidth="1.2" />
          <circle cx="78" cy="42" r="5" stroke={color} strokeWidth="1.2" />
          <circle cx="60" cy="76" r="5" stroke={color} strokeWidth="1.2" />
          <path d="M47 42h26M45 46l12 26M75 46L63 72" stroke={color} strokeWidth="1" strokeOpacity="0.65" />
          <line x1="12" y1="60" x2="108" y2="60" stroke={color} strokeWidth="0.6" strokeDasharray="3 4" strokeOpacity="0.35" />
        </svg>
      );
    case 'Fiction':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-80" fill="none" aria-hidden="true">
          <path d="M26 92V56a34 34 0 0 1 68 0v36" stroke={color} strokeWidth="1.1" strokeOpacity="0.55" />
          <path d="M42 92V58a18 18 0 0 1 36 0v34" stroke={color} strokeWidth="0.9" strokeOpacity="0.45" />
          <line x1="20" y1="92" x2="100" y2="92" stroke={color} strokeWidth="1" strokeOpacity="0.5" />
          <circle cx="60" cy="36" r="4" fill={color} fillOpacity="0.5" />
        </svg>
      );
    case 'Science':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-80" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="36" stroke={color} strokeWidth="0.8" strokeOpacity="0.35" />
          <ellipse cx="60" cy="60" rx="44" ry="16" stroke={color} strokeWidth="1.1" transform="rotate(-24 60 60)" strokeOpacity="0.6" />
          <ellipse cx="60" cy="60" rx="44" ry="16" stroke={color} strokeWidth="0.9" transform="rotate(34 60 60)" strokeOpacity="0.45" />
          <circle cx="60" cy="60" r="6" stroke={color} strokeWidth="1.2" />
        </svg>
      );
    case 'Self-Help':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-80" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="30" stroke={color} strokeWidth="1" strokeOpacity="0.45" />
          <circle cx="60" cy="60" r="16" stroke={color} strokeWidth="1.1" strokeOpacity="0.7" />
          <line x1="60" y1="18" x2="60" y2="102" stroke={color} strokeWidth="0.7" strokeOpacity="0.35" />
          <line x1="18" y1="60" x2="102" y2="60" stroke={color} strokeWidth="0.7" strokeOpacity="0.35" />
        </svg>
      );
    case 'History':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-80" fill="none" aria-hidden="true">
          <path d="M24 84c18-16 28-40 46-40s16 22 26 24" stroke={color} strokeWidth="1.2" strokeOpacity="0.65" />
          <path d="M20 50h80M20 70h80M45 26v68M75 26v68" stroke={color} strokeWidth="0.6" strokeOpacity="0.28" />
          <circle cx="24" cy="84" r="3" fill={color} fillOpacity="0.65" />
          <circle cx="70" cy="44" r="3" fill={color} fillOpacity="0.65" />
          <circle cx="96" cy="68" r="3" fill={color} fillOpacity="0.65" />
        </svg>
      );
    case 'Biography':
    default:
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-80" fill="none" aria-hidden="true">
          <path d="M40 94c0-20 8-34 20-34s20 14 20 34" stroke={color} strokeWidth="1.1" strokeOpacity="0.55" />
          <circle cx="60" cy="42" r="14" stroke={color} strokeWidth="1.1" strokeOpacity="0.65" />
          <rect x="26" y="20" width="68" height="80" stroke={color} strokeWidth="0.7" strokeOpacity="0.3" />
        </svg>
      );
  }
}

export function BookCover({ book, className = '' }: BookCoverProps) {
  const [imageError, setImageError] = useState(false);
  const style = CATEGORY_COVER_STYLES[book.category] ?? CATEGORY_COVER_STYLES.Fiction;

  const hasValidImage = Boolean(book.coverImage) && !imageError;

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-slate-900 select-none ${className}`}
    >
      {hasValidImage ? (
        <>
          <img
            src={book.coverImage}
            alt={`Cover artwork for ${book.title}`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${book.coverCropClass ?? ''}`}
          />
          {/* Subtle spine shading and soft bottom vignette */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/15"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/15"
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-br ${style.bg} p-4`}
        >
          {/* Subtle cloth-bound spine ridge */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 via-black/15 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-[11px] w-px bg-white/10"
            aria-hidden="true"
          />

          {/* Framed collector rule */}
          <div
            className="pointer-events-none absolute inset-3 rounded-[4px] border"
            style={{ borderColor: style.line }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between pl-2 pt-1">
            <span
              className="text-[10px] font-medium tracking-[0.14em] uppercase opacity-75"
              style={{ color: style.text }}
            >
              {book.category}
            </span>
            <BookOpen className="h-3.5 w-3.5 opacity-45" style={{ color: style.text }} aria-hidden="true" />
          </div>

          <div className="relative z-10 flex flex-1 items-center justify-center">
            <CategoryGlyph category={book.category} color={style.accent} />
          </div>

          <div className="relative z-10 pl-2 pb-1">
            <p
              className="line-clamp-3 text-[15px] leading-snug font-medium tracking-tight"
              style={{
                fontFamily: 'var(--font-display)',
                color: '#f8fafc',
              }}
            >
              {book.title}
            </p>
            <p className="mt-1.5 truncate text-[11px] text-slate-300/75">
              {book.author}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
