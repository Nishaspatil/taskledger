export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export type TaskFilter = 'all' | 'pending' | 'completed';

export type TaskSort = 'newest' | 'oldest' | 'title';

export interface TaskPayload {
  title: string;
  description: string;
  completed?: boolean;
}

export type ToastKind = 'success' | 'error';

export interface ToastMessage {
  id: number;
  kind: ToastKind;
  message: string;
}

export const MAX_TITLE_LENGTH = 160;
export const MAX_DESCRIPTION_LENGTH = 2000;
