import { startServer } from './backend/server.ts';

startServer().catch((error: unknown) => {
  console.error('Failed to start TaskLedger server:', error);
  process.exit(1);
});
