import express from "express";
import { getUserProfile, updateUserProfile, deleteAccount } from "../controllers/userController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Public route to view user profile details
router.get("/:username", getUserProfile);

// Protected routes to modify user details or delete account
router.patch("/profile", protect, upload.single("profilePic"), updateUserProfile);
router.delete("/account", protect, deleteAccount);

export default router;
