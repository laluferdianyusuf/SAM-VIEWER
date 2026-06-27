import express, { Express } from "express";
import bodyParser from "body-parser";
import cors from "cors";
import path from "path";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { isOriginAllowed } from "./utils/security";
import requestLogger from "./middleware/requestLogger";
import { authenticateVideoRequest } from "./middleware/videoAuth";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler";
import apiRoutes from "./routes";
import { openApiSpec } from "./swagger/openapi";

export function createApp(): Express {
  const app = express();

  app.use(cookieParser());
  app.use(express.json());
  app.use(bodyParser.urlencoded({ extended: false }));
  app.use(requestLogger);
  app.use(
    cors({
      origin: (origin, callback) => {
        if (isOriginAllowed(origin)) {
          callback(null, origin || true);
          return;
        }
        callback(new Error("CORS blocked"));
      },
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    })
  );

  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      customSiteTitle: "SAM Amman API Docs",
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
      },
    })
  );

  app.get("/api-docs.json", (_req, res) => {
    res.json(openApiSpec);
  });

  const videoFolder = path.join(__dirname, "..", "videos");
  app.use("/videos", authenticateVideoRequest, express.static(videoFolder));

  app.get("/", (_req, res) => {
    res.status(200).send({ message: "Successfully" });
  });

  app.use(apiRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
