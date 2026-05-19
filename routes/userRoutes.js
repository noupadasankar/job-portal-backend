import express from "express";
import { login, register, logout, getUser, updateProfile, uploadAvatar , updatePassword } from "../controllers/userController.js";
import { isAuthenticated } from "../middlewares/auth.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/logout", logout);
router.get("/getuser", isAuthenticated, getUser);
router.put("/updateprofile", isAuthenticated, updateProfile);
router.post("/uploadavatar", isAuthenticated, upload.single("avatar"), uploadAvatar);
router.put("/profile/update", isAuthenticated, updateProfile);
router.put("/avatar/upload", isAuthenticated, uploadAvatar,upload.single("avatar"));
router.put("/password/update", isAuthenticated, updatePassword);
export default router;
