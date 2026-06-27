import "dotenv/config";
import http from "http";
import { Server } from "socket.io";
import { createApp } from "./app";
import { isOriginAllowed } from "./utils/security";
import logger from "./utils/logger";
import ScheduleService from "./services/scheduleServices";
import prisma from "./lib/prisma";

if (!process.env.JWT_SECRET) {
  console.error(
    "FATAL: JWT_SECRET environment variable is required. See backend/.env.example"
  );
  process.exit(1);
}

import "./jobs/DailySendEmail";

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 2090);
const socketPort = Number(process.env.SOCKET_PORT || 2091);

const app = createApp();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Socket.IO CORS blocked"));
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

io.on("connection", (socket) => {
  logger.info({ socketId: socket.id }, "Socket client connected");

  socket.on("disconnect", () => {
    logger.info({ socketId: socket.id }, "Socket client disconnected");
  });
});

let apiServer: ReturnType<typeof app.listen> | undefined;

function shutdown(signal: string): void {
  logger.info({ signal }, "Shutdown signal received");

  const closeServer = (
    server: ReturnType<typeof app.listen> | typeof httpServer | undefined,
    label: string
  ) =>
    new Promise<void>((resolve) => {
      if (!server) {
        resolve();
        return;
      }

      server.close((err) => {
        if (err) {
          logger.warn({ err, label }, "Error closing server");
        } else {
          logger.info({ label }, "Server closed");
        }
        resolve();
      });
    });

  Promise.all([
    closeServer(apiServer, "http-api"),
    closeServer(httpServer, "socket-io"),
    prisma.$disconnect(),
  ])
    .then(() => {
      logger.info("Graceful shutdown complete");
      process.exit(0);
    })
    .catch((err) => {
      logger.error({ err }, "Graceful shutdown failed");
      process.exit(1);
    });

  setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

(async () => {
  await ScheduleService.loadSchedules();
  logger.info("All schedules restored and cron jobs started");
})();

apiServer = app.listen(PORT, HOST, () => {
  logger.info({ host: HOST, port: PORT }, "HTTP server listening");
  logger.info(`Swagger docs: http://${HOST}:${PORT}/api-docs`);
});

httpServer.listen(socketPort, HOST, () => {
  logger.info(
    { host: HOST, port: socketPort },
    "Socket.IO server listening"
  );
});
