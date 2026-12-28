import { Check, Pencil, Trash2 } from 'lucide-react';
import type { Task } from '../types/task';
import { formatTaskDate, formatTaskDateTime } from '../utils/dateFormat';

interface TaskCardProps {
  task: Task;
  busy: boolean;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({ task, busy, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const wasUpdated = task.updated_at !== task.created_at;

  return (
    <article
      className={`group flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-6 sm:py-5 transition-colors ${
        task.completed ? 'bg-[#FAFBFB]' : 'bg-white hover:bg-[#FAFBFB]'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          disabled={busy}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          aria-pressed={task.completed}
          className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors disabled:opacity-50 ${
            task.completed
              ? 'border-[#15803D] bg-[#15803D] text-white hover:bg-[#166534] hover:border-[#166534]'
              : 'border-[#D0D5DD] bg-white text-transparent hover:border-[#1E40AF] hover:text-[#1E40AF]/40'
          }`}
        >
          <Check className="h-4 w-4 stroke-[2.5]" />
        </button>

        <div className="min-w-0 flex-1 pt-0.5">
          <h3
            className={`text-[15px] font-semibold leading-snug break-words ${
              task.completed ? 'text-[#667085] line-through' : 'text-[#101828]'
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p
              className={`mt-1 text-sm leading-relaxed whitespace-pre-line break-words max-w-[70ch] ${
                task.completed ? 'text-[#667085]' : 'text-[#475467]'
              }`}
            >
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#667085]">
            <span
              className={`font-medium ${task.completed ? 'text-[#15803D]' : 'text-[#344054]'}`}
            >
              {task.completed ? 'Completed' : 'Pending'}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className="font-mono tabular-nums"
              title={`Created ${formatTaskDateTime(task.created_at)}`}
            >
              Created {formatTaskDate(task.created_at)}
            </span>
            {wasUpdated && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className="font-mono tabular-nums"
                  title={`Updated ${formatTaskDateTime(task.updated_at)}`}
                >
                  Updated {formatTaskDate(task.updated_at)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 pl-[54px] sm:pl-0 sm:shrink-0">
        <button
          type="button"
          onClick={() => onEdit(task)}
          disabled={busy}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-transparent px-3 text-xs font-medium text-[#475467] transition-colors hover:border-[#E4E7EC] hover:bg-white hover:text-[#101828] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Edit</span>
        </button>

        <button
          type="button"
          onClick={() => onDelete(task)}
          disabled={busy}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-transparent px-3 text-xs font-medium text-[#475467] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#B91C1C] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete</span>
        </button>
      </div>
    </article>
  );
}
