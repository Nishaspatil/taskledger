import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { getDb, mapTaskRow } from '../db.ts';
import type { TaskRow } from '../db.ts';
import {
  escapeLikePattern,
  parseTaskId,
  validateCompleteStatus,
  validateCreateTask,
  validateUpdateTask,
} from '../validation.ts';

export const tasksRouter = Router();

// GET /api/tasks - Retrieve all tasks (supports optional ?status=all|pending|completed and ?search=)
tasksRouter.get('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const db = getDb();
    const rawStatus = typeof req.query.status === 'string' ? req.query.status.toLowerCase() : 'all';
    const rawSearch = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    if (rawStatus !== 'all' && rawStatus !== 'completed' && rawStatus !== 'pending') {
      res.status(400).json({ error: 'Invalid status filter. Use all, pending, or completed.' });
      return;
    }

    const clauses: string[] = [];
    const params: Array<string | number> = [];

    if (rawStatus === 'completed') {
      clauses.push('completed = ?');
      params.push(1);
    } else if (rawStatus === 'pending') {
      clauses.push('completed = ?');
      params.push(0);
    }

    if (rawSearch.length > 0) {
      const pattern = `%${escapeLikePattern(rawSearch)}%`;
      clauses.push("(title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')");
      params.push(pattern, pattern);
    }

    const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const sql = `SELECT id, title, description, completed, created_at, updated_at FROM tasks ${whereClause} ORDER BY created_at DESC, id DESC`;
    const rows = db.prepare(sql).all(...params) as unknown as TaskRow[];

    res.json(rows.map(mapTaskRow));
  } catch (error) {
    next(error);
  }
});

// POST /api/tasks - Create a new task
tasksRouter.post('/', (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = validateCreateTask(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.message, field: parsed.field });
      return;
    }

    const db = getDb();
    const now = new Date().toISOString();
    const result = db
      .prepare(
        `INSERT INTO tasks (title, description, completed, created_at, updated_at)
         VALUES (?, ?, 0, ?, ?)`
      )
      .run(parsed.data.title, parsed.data.description, now, now);

    const newId = Number(result.lastInsertRowid);
    const createdRow = db
      .prepare(
        'SELECT id, title, description, completed, created_at, updated_at FROM tasks WHERE id = ?'
      )
      .get(newId) as unknown as TaskRow | undefined;

    if (!createdRow) {
      res.status(500).json({ error: 'Task was created but could not be loaded.' });
      return;
    }

    res.status(201).json(mapTaskRow(createdRow));
  } catch (error) {
    next(error);
  }
});

// PUT /api/tasks/:id - Update an existing task
tasksRouter.put('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const idResult = parseTaskId(req.params.id);
    if (!idResult.ok) {
      res.status(400).json({ error: idResult.message, field: idResult.field });
      return;
    }

    const bodyResult = validateUpdateTask(req.body);
    if (!bodyResult.ok) {
      res.status(400).json({ error: bodyResult.message, field: bodyResult.field });
      return;
    }

    const db = getDb();
    const existing = db
      .prepare('SELECT id, completed FROM tasks WHERE id = ?')
      .get(idResult.data) as unknown as Pick<TaskRow, 'id' | 'completed'> | undefined;

    if (!existing) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const completedInt =
      bodyResult.data.completed !== undefined
        ? bodyResult.data.completed
          ? 1
          : 0
        : existing.completed;
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE tasks
       SET title = ?, description = ?, completed = ?, updated_at = ?
       WHERE id = ?`
    ).run(bodyResult.data.title, bodyResult.data.description, completedInt, now, idResult.data);

    const updatedRow = db
      .prepare(
        'SELECT id, title, description, completed, created_at, updated_at FROM tasks WHERE id = ?'
      )
      .get(idResult.data) as unknown as TaskRow;

    res.json(mapTaskRow(updatedRow));
  } catch (error) {
    next(error);
  }
});

// PATCH /api/tasks/:id/complete - Update task completion status
tasksRouter.patch('/:id/complete', (req: Request, res: Response, next: NextFunction) => {
  try {
    const idResult = parseTaskId(req.params.id);
    if (!idResult.ok) {
      res.status(400).json({ error: idResult.message, field: idResult.field });
      return;
    }

    const bodyResult = validateCompleteStatus(req.body);
    if (!bodyResult.ok) {
      res.status(400).json({ error: bodyResult.message, field: bodyResult.field });
      return;
    }

    const db = getDb();
    const now = new Date().toISOString();
    const result = db
      .prepare('UPDATE tasks SET completed = ?, updated_at = ? WHERE id = ?')
      .run(bodyResult.data.completed ? 1 : 0, now, idResult.data);

    if (result.changes === 0) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const updatedRow = db
      .prepare(
        'SELECT id, title, description, completed, created_at, updated_at FROM tasks WHERE id = ?'
      )
      .get(idResult.data) as unknown as TaskRow;

    res.json(mapTaskRow(updatedRow));
  } catch (error) {
    next(error);
  }
});

// DELETE /api/tasks/:id - Delete a task
tasksRouter.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const idResult = parseTaskId(req.params.id);
    if (!idResult.ok) {
      res.status(400).json({ error: idResult.message, field: idResult.field });
      return;
    }

    const db = getDb();
    const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(idResult.data);

    if (result.changes === 0) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    res.json({ message: 'Task deleted successfully.', id: idResult.data });
  } catch (error) {
    next(error);
  }
});
