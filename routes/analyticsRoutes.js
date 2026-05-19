import express from "express";
import {
  getJobSeekerAnalytics,
  getEmployerAnalytics,
  getPlatformStats,
} from "../controllers/analyticsController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();
router.get("/jobseeker", isAuthenticated, getJobSeekerAnalytics);
router.get("/employer", isAuthenticated, getEmployerAnalytics);
router.get("/platform", isAuthenticated, getPlatformStats);

export default router;
