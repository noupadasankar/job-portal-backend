import express from "express";
import {
  saveJob,
  getAllSavedJobs,
  deleteSavedJob,
  checkSavedJob,
} from "../controllers/savedJobController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/save", isAuthenticated, saveJob);
router.get("/all", isAuthenticated, getAllSavedJobs);
router.delete("/:jobId", isAuthenticated, deleteSavedJob);
router.get("/check/:jobId", isAuthenticated, checkSavedJob);

export default router;