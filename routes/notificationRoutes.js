import express from "express";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from "../controllers/notificationController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.get("/", isAuthenticated, getNotifications);
router.put("/read/:id", isAuthenticated, markAsRead);
router.put("/readall", isAuthenticated, markAllAsRead);

export default router;
