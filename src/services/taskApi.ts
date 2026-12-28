import type { Task, TaskPayload } from '../types/task';

const TASKS_ENDPOINT = '/api/tasks';

export class ApiRequestError extends Error {
  status: number;
  field?: string;

  constructor(message: string, status: number, field?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.field = field;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    let field: string | undefined;

    if (isJson) {
      try {
        const body = (await response.json()) as { error?: string; field?: string };
        if (typeof body.error === 'string' && body.error.trim().length > 0) {
          message = body.error;
        }
        if (typeof body.field === 'string') {
          field = body.field;
        }
      } catch {
        // Fall back to generic status message if error body cannot be parsed
      }
    }

    throw new ApiRequestError(message, response.status, field);
  }

  if (!isJson) {
    throw new ApiRequestError('Unexpected response format from server.', response.status);
  }

  return (await response.json()) as T;
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options?.headers ?? {}),
      },
    });
    return await parseResponse<T>(response);
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw error;
    }
    throw new ApiRequestError(
      'Unable to reach the server. Please verify the backend is running.',
      0
    );
  }
}

export async function fetchTasks(): Promise<Task[]> {
  return requestJson<Task[]>(TASKS_ENDPOINT, { method: 'GET' });
}

export async function createTask(payload: Pick<TaskPayload, 'title' | 'description'>): Promise<Task> {
  return requestJson<Task>(TASKS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateTask(id: number, payload: TaskPayload): Promise<Task> {
  return requestJson<Task>(`${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function toggleTaskComplete(id: number, completed: boolean): Promise<Task> {
  return requestJson<Task>(`${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}/complete`, {
    method: 'PATCH',
    body: JSON.stringify({ completed }),
  });
}

export async function deleteTask(id: number): Promise<{ message: string; id: number }> {
  return requestJson<{ message: string; id: number }>(
    `${TASKS_ENDPOINT}/${encodeURIComponent(String(id))}`,
    { method: 'DELETE' }
  );
}
