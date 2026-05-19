import express from "express";
import {
  sendMessage,
  getMessagesWithUser,
  getConversations,
} from "../controllers/messageController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/send", isAuthenticated, sendMessage);
router.get("/conversations", isAuthenticated, getConversations);
router.get("/:userId", isAuthenticated, getMessagesWithUser);

export default router;