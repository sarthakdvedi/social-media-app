import express from "express";
import { signup, login, getMe } from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public auth endpoints
router.post("/signup", signup);
router.post("/login", login);

// Protected user identity endpoint
router.get("/me", protect, getMe);

export default router;
