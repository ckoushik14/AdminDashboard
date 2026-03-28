import express from "express";
import {
  register,
  verifyOtp,
  login,
  verifyMfa,
  getMe
} from "../controllers/authController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.post("/verify-mfa", verifyMfa);
router.get("/me", auth, getMe);

export default router;