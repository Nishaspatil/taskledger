import { CheckCircle2, Circle, Layers, X } from 'lucide-react';
import type { TaskFilter } from '../types/task';

interface SidebarProps {
  activeFilter: TaskFilter;
  onSelectFilter: (filter: TaskFilter) => void;
  counts: {
    all: number;
    pending: number;
    completed: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: TaskFilter;
  label: string;
  Icon: typeof Layers;
}> = [
  { id: 'all', label: 'All Tasks', Icon: Layers },
  { id: 'pending', label: 'Pending', Icon: Circle },
  { id: 'completed', label: 'Completed', Icon: CheckCircle2 },
];

export function Sidebar({
  activeFilter,
  onSelectFilter,
  counts,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (filter: TaskFilter) => {
    onSelectFilter(filter);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#E4E7EC]">
      <div className="flex h-16 items-center justify-between px-6 border-b border-[#E4E7EC]">
        <span className="text-[18px] font-bold tracking-tight text-[#101828] whitespace-nowrap shrink-0">
          TaskLedger
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#475467] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-4 py-6" aria-label="Task views">
        <p className="px-3 mb-2 text-xs font-medium text-[#667085]">Views</p>
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeFilter === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => handleSelect(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#1E40AF]'
                      : 'text-[#344054] hover:bg-[#F2F4F7] hover:text-[#101828]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#1E40AF]' : 'text-[#667085]'
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-[#1E40AF]' : 'text-[#667085]'
                    }`}
                  >
                    {counts[id]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-6 py-5 border-t border-[#E4E7EC]">
        <p className="text-xs font-medium text-[#344054]">SQLite Workspace</p>
        <p className="mt-1 text-xs leading-relaxed text-[#667085]">
          Changes save directly through the REST API to persistent storage.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:flex lg:w-64 lg:flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#101828]/40 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col animate-drawer-in">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
