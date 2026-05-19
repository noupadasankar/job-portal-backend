import express from "express";
import {
  createCompany,
  getCompanyProfile,
  updateCompany,
} from "../controllers/companyController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/create", isAuthenticated, createCompany);
router.get("/:id", getCompanyProfile);
router.put("/update/:id", isAuthenticated, updateCompany);

export default router;
