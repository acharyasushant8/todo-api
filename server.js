require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`[server] Todo API running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });

  // Catch unhandled promise rejections (e.g. a DB drop mid-query) so the
  // process shuts down cleanly instead of leaving the app in a broken state.
  process.on('unhandledRejection', (err) => {
    console.error('[server] Unhandled Rejection:', err);
    server.close(() => process.exit(1));
  });

  process.on('uncaughtException', (err) => {
    console.error('[server] Uncaught Exception:', err);
    process.exit(1);
  });

  process.on('SIGTERM', () => {
    console.log('[server] SIGTERM received, shutting down gracefully');
    server.close(() => process.exit(0));
  });
}

start();
