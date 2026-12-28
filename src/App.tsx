/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Plus, RefreshCw, Search, X } from 'lucide-react';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { EmptyState } from './components/EmptyState';
import { QuickAddTask } from './components/QuickAddTask';
import { Sidebar } from './components/Sidebar';
import { SummaryMetrics } from './components/SummaryMetrics';
import { TaskCard } from './components/TaskCard';
import { TaskFormModal } from './components/TaskFormModal';
import { ToastContainer } from './components/ToastContainer';
import {
  createTask,
  deleteTask,
  fetchTasks,
  toggleTaskComplete,
  updateTask,
} from './services/taskApi';
import type { Task, TaskFilter, TaskSort, ToastKind, ToastMessage } from './types/task';

const FILTER_LABELS: Record<TaskFilter, string> = {
  all: 'All Tasks',
  pending: 'Pending',
  completed: 'Completed',
};

const FILTER_OPTIONS: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<TaskSort>('newest');
  const [busyIds, setBusyIds] = useState<number[]>([]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [pendingDeleteTask, setPendingDeleteTask] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextToastId = useRef(1);
  const toastTimers = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = toastTimers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (kind: ToastKind, message: string) => {
      const id = nextToastId.current++;
      setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 4000);
      toastTimers.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const loadTasksFromApi = useCallback(async (showSpinner = true) => {
    if (showSpinner) {
      setLoading(true);
    }
    setLoadError(null);
    try {
      const data = await fetchTasks();
      setTasks(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load tasks from the server.';
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasksFromApi(true);
  }, [loadTasksFromApi]);

  const counts = useMemo(() => {
    let completed = 0;
    for (const task of tasks) {
      if (task.completed) completed += 1;
    }
    return {
      all: tasks.length,
      pending: tasks.length - completed,
      completed,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const visible = tasks.filter((task) => {
      if (activeFilter === 'pending' && task.completed) return false;
      if (activeFilter === 'completed' && !task.completed) return false;
      if (query.length > 0) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDescription = task.description.toLowerCase().includes(query);
        return matchesTitle || matchesDescription;
      }
      return true;
    });

    return [...visible].sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      if (sortBy === 'oldest') {
        return timeA - timeB || a.id - b.id;
      }
      return timeB - timeA || b.id - a.id;
    });
  }, [tasks, activeFilter, searchQuery, sortBy]);

  const setTaskBusy = useCallback((id: number, busy: boolean) => {
    setBusyIds((prev) => {
      if (busy) {
        return prev.includes(id) ? prev : [...prev, id];
      }
      return prev.filter((item) => item !== id);
    });
  }, []);

  const handleQuickAdd = useCallback(
    async (title: string, description: string) => {
      const created = await createTask({ title, description });
      setTasks((prev) => [created, ...prev]);
      if (activeFilter === 'completed') {
        setActiveFilter('all');
      }
      pushToast('success', 'Task added successfully.');
    },
    [activeFilter, pushToast]
  );

  const handleOpenCreateModal = useCallback(() => {
    setEditingTask(null);
    setModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  }, []);

  const handleModalSubmit = useCallback(
    async (data: { title: string; description: string; completed?: boolean }) => {
      if (editingTask) {
        const updated = await updateTask(editingTask.id, data);
        setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        pushToast('success', 'Task updated successfully.');
      } else {
        const created = await createTask({
          title: data.title,
          description: data.description,
        });
        setTasks((prev) => [created, ...prev]);
        if (activeFilter === 'completed') {
          setActiveFilter('all');
        }
        pushToast('success', 'Task added successfully.');
      }
    },
    [editingTask, activeFilter, pushToast]
  );

  const handleToggleComplete = useCallback(
    async (task: Task) => {
      setTaskBusy(task.id, true);
      try {
        const updated = await toggleTaskComplete(task.id, !task.completed);
        setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        pushToast(
          'success',
          updated.completed ? 'Task marked as completed.' : 'Task marked as pending.'
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to update task status.';
        pushToast('error', message);
      } finally {
        setTaskBusy(task.id, false);
      }
    },
    [setTaskBusy, pushToast]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!pendingDeleteTask) return;
    setDeleting(true);
    try {
      await deleteTask(pendingDeleteTask.id);
      setTasks((prev) => prev.filter((item) => item.id !== pendingDeleteTask.id));
      setPendingDeleteTask(null);
      pushToast('success', 'Task deleted successfully.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to delete task.';
      pushToast('error', message);
    } finally {
      setDeleting(false);
    }
  }, [pendingDeleteTask, pushToast]);

  const busySet = useMemo(() => new Set(busyIds), [busyIds]);

  return (
    <div className="min-h-screen bg-[#F6F7F8] text-[#101828]">
      <Sidebar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        counts={counts}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#344054] hover:bg-[#F2F4F7] transition-colors lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#667085] whitespace-nowrap shrink-0">
                Workspace
              </span>
              <span className="hidden sm:inline text-[#98A2B3]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#101828] truncate">
                {FILTER_LABELS[activeFilter]}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#1E40AF] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E3A8A] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>New Task</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101828] text-balance">
                {FILTER_LABELS[activeFilter]}
              </h1>
              <p className="mt-1 text-sm text-[#667085]">
                Track, edit, and organize tasks saved permanently through the REST API.
              </p>
            </div>

            <SummaryMetrics
              total={counts.all}
              pending={counts.pending}
              completed={counts.completed}
              loading={loading}
            />

            <QuickAddTask onAdd={handleQuickAdd} />

            <section
              aria-label="Task list"
              className="rounded-xl border border-[#E4E7EC] bg-white overflow-hidden"
            >
              {/* Toolbar */}
              <div className="flex flex-col gap-3 border-b border-[#E4E7EC] px-4 py-3.5 sm:px-6 md:flex-row md:items-center md:justify-between">
                <div
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F2F4F7] p-1 self-start"
                  role="tablist"
                  aria-label="Filter tasks by status"
                >
                  {FILTER_OPTIONS.map((option) => {
                    const active = activeFilter === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveFilter(option.value)}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-white text-[#101828] shadow-xs'
                            : 'text-[#475467] hover:text-[#101828]'
                        }`}
                      >
                        <span>{option.label}</span>
                        <span className="font-mono text-[#667085] tabular-nums">
                          {counts[option.value]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
                    <label htmlFor="task-search" className="sr-only">
                      Search tasks
                    </label>
                    <input
                      id="task-search"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search tasks..."
                      className="h-10 w-full rounded-lg border border-[#D0D5DD] bg-white pl-9 pr-9 text-sm text-[#101828] placeholder:text-[#667085] transition-colors hover:border-[#98A2B3] focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <label htmlFor="task-sort" className="sr-only">
                    Sort tasks
                  </label>
                  <select
                    id="task-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as TaskSort)}
                    className="h-10 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm text-[#344054] transition-colors hover:border-[#98A2B3] focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/15 shrink-0"
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="title">Title (A–Z)</option>
                  </select>
                </div>
              </div>

              {/* Content area */}
              {loadError ? (
                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                  <p className="text-base font-semibold text-[#101828]">Could not load tasks</p>
                  <p className="mt-1.5 max-w-md text-sm text-[#B91C1C]">{loadError}</p>
                  <button
                    type="button"
                    onClick={() => void loadTasksFromApi(true)}
                    className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-4 text-sm font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : loading ? (
                <div className="divide-y divide-[#E4E7EC]" aria-busy="true" aria-label="Loading tasks">
                  {[0, 1, 2].map((key) => (
                    <div key={key} className="flex items-start gap-3.5 px-6 py-5 animate-pulse">
                      <div className="h-10 w-10 shrink-0 rounded-lg bg-[#F2F4F7]" />
                      <div className="flex-1 space-y-2.5 pt-1">
                        <div className="h-4 w-2/5 rounded bg-[#F2F4F7]" />
                        <div className="h-3.5 w-3/4 rounded bg-[#F2F4F7]" />
                        <div className="h-3 w-48 rounded bg-[#F2F4F7]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredTasks.length === 0 ? (
                <EmptyState
                  filter={activeFilter}
                  hasSearch={searchQuery.trim().length > 0}
                  onCreateTask={handleOpenCreateModal}
                  onClearSearch={() => setSearchQuery('')}
                  onResetFilter={() => setActiveFilter('all')}
                />
              ) : (
                <div className="divide-y divide-[#E4E7EC]">
                  {filteredTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      busy={busySet.has(task.id)}
                      onToggleComplete={(item) => void handleToggleComplete(item)}
                      onEdit={handleOpenEditModal}
                      onDelete={setPendingDeleteTask}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      <TaskFormModal
        open={modalOpen}
        editingTask={editingTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleModalSubmit}
      />

      <ConfirmDeleteModal
        task={pendingDeleteTask}
        deleting={deleting}
        onCancel={() => {
          if (!deleting) setPendingDeleteTask(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
