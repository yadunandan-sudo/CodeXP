require('dotenv').config();

const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');

const PORT = Number(process.env.PORT) || 3001;

async function start() {
  const server = app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`[xpcode] API listening on http://localhost:${PORT}`);
  });

  connectDB().catch((err) => {
    // eslint-disable-next-line no-console
    console.error('[xpcode] MongoDB unavailable. UI is still running, but API requests need a valid database connection.');
    // eslint-disable-next-line no-console
    console.error(err.message);
  });

  const shutdown = (signal) => {
    // eslint-disable-next-line no-console
    console.log(`[xpcode] received ${signal}, shutting down...`);
    server.close(() => {
      disconnectDB()
        .then(() => process.exit(0))
        .catch((err) => {
          // eslint-disable-next-line no-console
          console.error('[xpcode] error closing MongoDB connection:', err);
          process.exit(1);
        });
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[xpcode] failed to start server:', err);
  process.exit(1);
});
