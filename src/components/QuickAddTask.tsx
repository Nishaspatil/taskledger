import { useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from '../types/task';

interface QuickAddTaskProps {
  onAdd: (title: string, description: string) => Promise<void>;
}

export function QuickAddTask({ onAdd }: QuickAddTaskProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showDescription, setShowDescription] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (trimmedTitle.length === 0) {
      setError('Please enter a task title.');
      return;
    }
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setError(`Title must be ${MAX_TITLE_LENGTH} characters or fewer.`);
      return;
    }
    if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
      setError(`Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onAdd(trimmedTitle, trimmedDescription);
      setTitle('');
      setDescription('');
      setShowDescription(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E4E7EC] rounded-xl p-4 sm:p-5"
      noValidate
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="quick-task-title" className="sr-only">
          New task title
        </label>
        <input
          id="quick-task-title"
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Add a new task title..."
          maxLength={MAX_TITLE_LENGTH}
          disabled={submitting}
          className="h-11 flex-1 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-sm text-[#101828] placeholder:text-[#667085] transition-colors hover:border-[#98A2B3] focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 disabled:bg-[#F9FAFB]"
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDescription((prev) => !prev)}
            aria-expanded={showDescription}
            className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-sm font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] hover:text-[#101828] whitespace-nowrap shrink-0"
          >
            {showDescription ? (
              <ChevronUp className="h-4 w-4 text-[#667085]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#667085]" />
            )}
            <span>Notes</span>
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg bg-[#1E40AF] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1E3A8A] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{submitting ? 'Adding...' : 'Add Task'}</span>
          </button>
        </div>
      </div>

      {showDescription && (
        <div className="mt-3">
          <label htmlFor="quick-task-description" className="sr-only">
            Task description
          </label>
          <textarea
            id="quick-task-description"
            rows={2}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Optional description or next steps..."
            maxLength={MAX_DESCRIPTION_LENGTH}
            disabled={submitting}
            className="w-full resize-y rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2.5 text-sm text-[#101828] placeholder:text-[#667085] transition-colors hover:border-[#98A2B3] focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 disabled:bg-[#F9FAFB]"
          />
          <p className="mt-1 text-right font-mono text-xs text-[#667085] tabular-nums">
            {description.length}/{MAX_DESCRIPTION_LENGTH}
          </p>
        </div>
      )}

      {error && (
        <p className="mt-2.5 text-xs font-medium text-[#B91C1C]" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
