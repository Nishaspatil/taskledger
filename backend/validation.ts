export const MAX_TITLE_LENGTH = 160;
export const MAX_DESCRIPTION_LENGTH = 2000;

export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationError {
  ok: false;
  message: string;
  field?: string;
}

export type ParseResult<T> = ValidationResult<T> | ValidationError;

export function parseTaskId(rawId: unknown): ParseResult<number> {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    return { ok: false, message: 'Task ID must be a positive integer.', field: 'id' };
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return { ok: false, message: 'Task ID must be a positive integer.', field: 'id' };
  }

  return { ok: true, data: parsed };
}

export interface TaskInput {
  title: string;
  description: string;
  completed?: boolean;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateCreateTask(body: unknown): ParseResult<{ title: string; description: string }> {
  if (!isPlainObject(body)) {
    return { ok: false, message: 'Request body must be a JSON object.' };
  }

  const rawTitle = body.title;
  if (typeof rawTitle !== 'string') {
    return { ok: false, message: 'Task title is required.', field: 'title' };
  }

  const title = rawTitle.trim();
  if (title.length === 0) {
    return { ok: false, message: 'Task title cannot be empty.', field: 'title' };
  }
  if (title.length > MAX_TITLE_LENGTH) {
    return {
      ok: false,
      message: `Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`,
      field: 'title',
    };
  }

  let description = '';
  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== 'string') {
      return { ok: false, message: 'Task description must be text.', field: 'description' };
    }
    description = body.description.trim();
    if (description.length > MAX_DESCRIPTION_LENGTH) {
      return {
        ok: false,
        message: `Task description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
        field: 'description',
      };
    }
  }

  return { ok: true, data: { title, description } };
}

export function validateUpdateTask(body: unknown): ParseResult<TaskInput> {
  const base = validateCreateTask(body);
  if (!base.ok) {
    return base;
  }

  const record = body as Record<string, unknown>;
  if (record.completed !== undefined) {
    if (typeof record.completed !== 'boolean') {
      return { ok: false, message: 'Completed status must be true or false.', field: 'completed' };
    }
    return { ok: true, data: { ...base.data, completed: record.completed } };
  }

  return { ok: true, data: base.data };
}

export function validateCompleteStatus(body: unknown): ParseResult<{ completed: boolean }> {
  if (!isPlainObject(body)) {
    return { ok: false, message: 'Request body must be a JSON object.' };
  }

  if (typeof body.completed !== 'boolean') {
    return { ok: false, message: 'Completed status must be true or false.', field: 'completed' };
  }

  return { ok: true, data: { completed: body.completed } };
}

export function escapeLikePattern(input: string): string {
  return input.replace(/[\\%_]/g, '\\$&');
}
