import { BookMarked, CheckCircle2, Clock, History } from 'lucide-react';
import type { ActiveTab, StatusFilter } from '../types/library';

interface StatsOverviewProps {
  totalBooks: number;
  availableBooks: number;
  borrowedBooks: number;
  totalRecords: number;
  overdueCount: number;
  onNavigateTab: (tab: ActiveTab) => void;
  onFilterStatus: (status: StatusFilter) => void;
}

export function StatsOverview({
  totalBooks,
  availableBooks,
  borrowedBooks,
  totalRecords,
  overdueCount,
  onNavigateTab,
  onFilterStatus,
}: StatsOverviewProps) {
  const cards = [
    {
      id: 'total',
      label: 'Total Books',
      value: totalBooks,
      helper: 'Cataloged editions',
      icon: BookMarked,
      iconClass: 'text-indigo-400',
      onClick: () => {
        onNavigateTab('library');
        onFilterStatus('All');
      },
    },
    {
      id: 'available',
      label: 'Available Books',
      value: availableBooks,
      helper: 'On shelf & ready',
      icon: CheckCircle2,
      iconClass: 'text-emerald-400',
      onClick: () => {
        onNavigateTab('library');
        onFilterStatus('Available');
      },
    },
    {
      id: 'borrowed',
      label: 'Currently Borrowed',
      value: borrowedBooks,
      helper: overdueCount > 0 ? `${overdueCount} overdue loan${overdueCount > 1 ? 's' : ''}` : 'Active loans out',
      helperAccent: overdueCount > 0 ? 'text-rose-400' : 'text-slate-400',
      icon: Clock,
      iconClass: 'text-amber-400',
      onClick: () => {
        onNavigateTab('library');
        onFilterStatus('Borrowed');
      },
    },
    {
      id: 'records',
      label: 'Borrowing Records',
      value: totalRecords,
      helper: 'Complete lending log',
      icon: History,
      iconClass: 'text-indigo-300',
      onClick: () => {
        onNavigateTab('history');
      },
    },
  ];

  return (
    <section
      aria-label="Library overview statistics"
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            className="group flex flex-col justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 text-left backdrop-blur-md transition-all duration-150 ease-out hover:border-slate-700 hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-slate-400 sm:text-[13px]">
                {card.label}
              </span>
              <Icon
                className={`h-4 w-4 shrink-0 ${card.iconClass} opacity-85 transition-transform duration-150 group-hover:scale-105`}
                aria-hidden="true"
              />
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-2 sm:mt-4">
              <span className="font-mono text-2xl font-medium tracking-tight text-slate-50 tabular-nums sm:text-3xl">
                {card.value}
              </span>
              <span
                className={`hidden truncate text-xs sm:inline ${
                  card.helperAccent ?? 'text-slate-400'
                }`}
              >
                {card.helper}
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
