import app from "./app.js";
import { config } from "./config/env.js";
import { connectDatabase } from "./config/db.js";

let server;

const startServer = async () => {
  await connectDatabase();

  server = app.listen(config.port, () => {
    console.log(`LifeGamify API running on port ${config.port}`);
  });
};

const shutdown = async (signal) => {
  console.log(`${signal} received. Closing server...`);

  if (server) {
    server.close(() => {
      console.log("HTTP server closed.");
      process.exit(0);
    });
    return;
  }

  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
