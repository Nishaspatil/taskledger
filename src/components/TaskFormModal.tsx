import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from '../types/task';
import type { Task } from '../types/task';

interface TaskFormModalProps {
  open: boolean;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (data: { title: string; description: string; completed?: boolean }) => Promise<void>;
}

export function TaskFormModal({ open, editingTask, onClose, onSubmit }: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setCompleted(editingTask.completed);
    } else {
      setTitle('');
      setDescription('');
      setCompleted(false);
    }
    setError(null);
    setSubmitting(false);

    const focusTimer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(focusTimer);
  }, [open, editingTask]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (trimmedTitle.length === 0) {
      setError('Task title is required.');
      titleInputRef.current?.focus();
      return;
    }
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setError(`Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`);
      return;
    }
    if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
      setError(`Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        description: trimmedDescription,
        ...(editingTask ? { completed } : {}),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#101828]/45 transition-opacity"
        onClick={() => {
          if (!submitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-xl border border-[#E4E7EC] bg-white shadow-xl animate-modal-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E7EC]">
          <h2 id="task-modal-title" className="text-lg font-semibold text-[#101828]">
            {editingTask ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5" noValidate>
          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <label htmlFor="modal-task-title" className="text-sm font-medium text-[#344054]">
                Title <span className="text-[#B91C1C]">*</span>
              </label>
              <span className="font-mono text-xs text-[#667085] tabular-nums">
                {title.length}/{MAX_TITLE_LENGTH}
              </span>
            </div>
            <input
              ref={titleInputRef}
              id="modal-task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Write a clear, concise task title"
              maxLength={MAX_TITLE_LENGTH}
              disabled={submitting}
              className="h-11 w-full rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-sm text-[#101828] placeholder:text-[#667085] transition-colors hover:border-[#98A2B3] focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 disabled:bg-[#F9FAFB]"
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <label
                htmlFor="modal-task-description"
                className="text-sm font-medium text-[#344054]"
              >
                Description
              </label>
              <span className="font-mono text-xs text-[#667085] tabular-nums">
                {description.length}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
            <textarea
              id="modal-task-description"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Add helpful context, acceptance criteria, or notes (optional)"
              maxLength={MAX_DESCRIPTION_LENGTH}
              disabled={submitting}
              className="w-full resize-y rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2.5 text-sm text-[#101828] placeholder:text-[#667085] transition-colors hover:border-[#98A2B3] focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 disabled:bg-[#F9FAFB]"
            />
          </div>

          {editingTask && (
            <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                disabled={submitting}
                className="h-4 w-4 rounded border-[#D0D5DD] accent-[#1E40AF]"
              />
              <span className="text-sm font-medium text-[#344054]">Mark as completed</span>
            </label>
          )}

          {error && (
            <p
              className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
              role="alert"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E4E7EC]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#D0D5DD] bg-white px-4 text-sm font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#1E40AF] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1E3A8A] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {submitting ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
