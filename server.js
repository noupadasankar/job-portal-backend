import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import dbConnection from "./database/dbConnection.js";
import { configureCloudinary } from "./utils/cloudinary.js";

// Connect to database
dbConnection();

// Configure Cloudinary
configureCloudinary();

const PORT = process.env.PORT || 4000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}`);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.log(`❌ Error: ${err.message}`);
  console.log("🔴 Shutting down server due to unhandled promise rejection");
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.log(`❌ Error: ${err.message}`);
  console.log("🔴 Shutting down server due to uncaught exception");
  process.exit(1);
});

