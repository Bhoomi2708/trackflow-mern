import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import taskRoutes from "./routes/taskRoutes.js";

/**
 * Build and configure the Express application without binding to a port,
 * allowing tests to import `app` directly.
 */
export function createApp() {
  const app = express();

  const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";
  app.use(
    cors({
      origin: allowedOrigin,
    })
  );

  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    res.status(200).json({
      success: true,
      service: "trackflow-backend",
      database: dbConnected ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/tasks", taskRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
