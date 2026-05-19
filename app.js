import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import dbConnection from "./database/dbConnection.js";

// Import routes
import userRoutes from "./routes/userRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import savedJobRoutes from "./routes/savedJobRoutes.js";

import { errorMiddleware } from "./middlewares/error.js";

dotenv.config();

const app = express();

// Middlewares
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));

app.use(helmet());
app.use(morgan("dev"));

// Database connection
dbConnection();

// Routes
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/job", jobRoutes);
app.use("/api/v1/application", applicationRoutes);
app.use("/api/v1/analytics", analyticsRoutes);
app.use("/api/v1/notification", notificationRoutes);
app.use("/api/v1/company", companyRoutes);
app.use("/api/v1/user/saved-jobs", savedJobRoutes);
app.use("/api/v1/message", messageRoutes);

// Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// Error handling
app.use(errorMiddleware);

export default app;