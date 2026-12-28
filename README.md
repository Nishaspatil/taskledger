# TaskLedger — REST API To-Do Application

A full-stack To-Do application built with a responsive dashboard frontend, an Express.js REST API backend, and persistent SQLite database storage.

## Features

- Create tasks with a required title and optional description (inline quick-add or modal form)
- Edit existing tasks and update completion status
- Delete tasks with an in-app confirmation dialog
- Toggle tasks between **Pending** and **Completed**
- Filter tasks by **All**, **Pending**, and **Completed**, search by keyword, and sort by newest, oldest, or title
- Real-time summary counts for total, pending, and completed tasks with a completion progress bar
- Formatted creation and update timestamps for every task
- Client-side and server-side input validation with clear error messages and confirmation toasts
- Empty, loading, and error-recovery states with zero hardcoded or dummy seed data

## Technology Stack

- **Frontend:** HTML, Tailwind CSS, TypeScript, React, Vite, Fetch API
- **Backend:** Node.js, Express.js
- **Database:** SQLite (`node:sqlite` built into Node.js 22.5+)

## Project Structure

```
.
├── backend/
│   ├── db.ts              # SQLite connection, schema initialization, and row mapping
│   ├── server.ts          # Express server, middleware, API mounting, and Vite/static serving
│   ├── validation.ts      # Request payload and route parameter validation
│   ├── routes/
│   │   └── tasks.ts       # REST API endpoints (/api/tasks)
│   └── data/
│       └── tasks.db       # Created automatically on first server start (gitignored)
├── src/
│   ├── components/        # Sidebar, summary metrics, quick-add form, task cards, modals, toasts
│   ├── services/
│   │   └── taskApi.ts     # Fetch API wrapper for all backend CRUD operations
│   ├── types/
│   │   └── task.ts        # Shared frontend types and validation limits
│   ├── utils/
│   │   └── dateFormat.ts  # Timestamp formatting helpers
│   ├── App.tsx            # Main dashboard state and layout
│   ├── index.css          # Tailwind v4 configuration and base styles
│   └── main.tsx           # React entry point
├── server.ts              # Root server bootstrap
├── index.html             # HTML shell and font imports
├── vite.config.ts         # Vite configuration
└── package.json           # Dependencies and npm scripts
```

## SQLite Schema

The backend automatically creates the `tasks` table in `backend/data/tasks.db` on startup:

```sql
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK(length(trim(title)) > 0),
  description TEXT NOT NULL DEFAULT '',
  completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
```

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | Retrieve all tasks. Optional query params: `?status=all\|pending\|completed` and `?search=<term>` |
| `POST` | `/api/tasks` | Create a new task with `{ "title": string, "description"?: string }` |
| `PUT` | `/api/tasks/:id` | Update a task with `{ "title": string, "description"?: string, "completed"?: boolean }` |
| `PATCH` | `/api/tasks/:id/complete` | Toggle completion status with `{ "completed": boolean }` |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID |
| `GET` | `/api/health` | Simple server and database health check |

## Running Locally in VS Code

### Prerequisites

- **Node.js 22.5 or higher** (includes the built-in `node:sqlite` module — no native compiler required)
- **npm** (bundled with Node.js)

### Setup & Development

1. Open the project folder in VS Code and open the integrated terminal.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the full-stack development server (Express API + Vite frontend on port `3000`):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

### Production Build

```bash
npm run build
NODE_ENV=production npm start
```

### Resetting the Database

To clear all saved tasks locally, stop the server and remove `backend/data/tasks.db` (or run `npm run clean`). The empty database and schema will be recreated automatically on the next start.
