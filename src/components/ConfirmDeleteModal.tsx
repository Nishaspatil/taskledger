import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Task } from '../types/task';

interface ConfirmDeleteModalProps {
  task: Task | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  task,
  deleting,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [task, deleting, onCancel]);

  if (!task) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#101828]/45 transition-opacity"
        onClick={() => {
          if (!deleting) onCancel();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-xl border border-[#E4E7EC] bg-white shadow-xl animate-modal-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E7EC]">
          <h2 id="delete-modal-title" className="text-lg font-semibold text-[#101828]">
            Delete Task
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close confirmation dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm leading-relaxed text-[#475467]">
            Are you sure you want to permanently delete{' '}
            <span className="font-semibold text-[#101828] break-words">&ldquo;{task.title}&rdquo;</span>?
            This action removes the task from the SQLite database and cannot be undone.
          </p>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={deleting}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#D0D5DD] bg-white px-4 text-sm font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#B91C1C] px-5 text-sm font-medium text-white transition-colors hover:bg-[#991B1B] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {deleting ? 'Deleting...' : 'Delete Task'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
