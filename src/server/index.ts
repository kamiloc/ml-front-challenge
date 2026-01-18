import cors from "cors";
import path from "path";
import express from "express";

import { router } from "@server/routes/index.js";
import { env, isDev, isProd } from "@server/config/env.js";
import { errorHandler, notFoundHandler } from "@server/middleware/errorHandler.js";

const __dirname = path.dirname(import.meta.filename);
const CLIENT_DIST = path.resolve(__dirname, "../client");

function createApp(): express.Application {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN.split(","),
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  if (isDev) {
    app.use((req, _res, next) => {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
      next();
    });
  }

  app.use("/api", router);

  if (isProd) {
    app.use(express.static(CLIENT_DIST, { etag: true, index: false }));

    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) {
        return next();
      }
      res.sendFile("index.html", { root: CLIENT_DIST });
    });
  }

  app.use("/api/*", notFoundHandler);
  app.use(errorHandler);

  return app;
}

async function main(): Promise<void> {
  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`Server running on http://${env.HOST}:${env.PORT}`);

    if (isDev) {
      console.log("Available endpoints:");
      console.log("  GET  /api/health");
      console.log("  GET  /api/meli-users?token=<token>");
      console.log("  GET  /api/meli-countries");
      console.log("  POST /api/verification/submit");
      console.log("  GET  /api/verification/validate-token?token=<token>");
      console.log("");
      console.log("Client dev server: http://localhost:5173");
      console.log("");
    }

    if (isProd) {
      console.log(`Serving client from: ${CLIENT_DIST}`);
      console.log("");
    }
  });
}

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});

export { createApp };
