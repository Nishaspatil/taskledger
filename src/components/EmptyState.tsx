import { ClipboardList, Plus, SearchX } from 'lucide-react';
import type { TaskFilter } from '../types/task';

interface EmptyStateProps {
  filter: TaskFilter;
  hasSearch: boolean;
  onCreateTask: () => void;
  onClearSearch: () => void;
  onResetFilter: () => void;
}

export function EmptyState({
  filter,
  hasSearch,
  onCreateTask,
  onClearSearch,
  onResetFilter,
}: EmptyStateProps) {
  if (hasSearch) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <SearchX className="h-8 w-8 text-[#98A2B3]" />
        <h3 className="mt-4 text-base font-semibold text-[#101828]">No matching tasks</h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#667085]">
          No tasks matched your current search query. Try a different term or clear the search.
        </p>
        <button
          type="button"
          onClick={onClearSearch}
          className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-[#D0D5DD] bg-white px-4 text-sm font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] whitespace-nowrap shrink-0"
        >
          Clear search
        </button>
      </div>
    );
  }

  if (filter === 'completed') {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <ClipboardList className="h-8 w-8 text-[#98A2B3]" />
        <h3 className="mt-4 text-base font-semibold text-[#101828]">No completed tasks yet</h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#667085]">
          Mark a pending task as completed and it will appear in this list.
        </p>
        <button
          type="button"
          onClick={onResetFilter}
          className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-[#D0D5DD] bg-white px-4 text-sm font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] whitespace-nowrap shrink-0"
        >
          View all tasks
        </button>
      </div>
    );
  }

  if (filter === 'pending') {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <ClipboardList className="h-8 w-8 text-[#98A2B3]" />
        <h3 className="mt-4 text-base font-semibold text-[#101828]">No pending tasks</h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#667085]">
          You have no open items right now. Add a new task whenever something needs attention.
        </p>
        <button
          type="button"
          onClick={onCreateTask}
          className="mt-5 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#1E40AF] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E3A8A] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>New Task</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <ClipboardList className="h-8 w-8 text-[#98A2B3]" />
      <h3 className="mt-4 text-base font-semibold text-[#101828]">No tasks yet</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#667085]">
        Create your first task above or click the button below to save it to the SQLite database.
      </p>
      <button
        type="button"
        onClick={onCreateTask}
        className="mt-5 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#1E40AF] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E3A8A] whitespace-nowrap shrink-0"
      >
        <Plus className="h-4 w-4" />
        <span>Create first task</span>
      </button>
    </div>
  );
}
