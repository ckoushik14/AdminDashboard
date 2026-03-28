import express from "express";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";

import {
  getDashboardStats,
  ordersByStatus,
  ordersPerUser,
  ordersLast7Days,
  getUsersByRole
} from "../controllers/analyticsController.js";

const router = express.Router();

// admin and manager access
router.get("/", auth, role("admin", "manager"), getDashboardStats);

router.get("/status", auth, role("admin", "manager"), ordersByStatus);
router.get("/users", auth, role("admin", "manager"), ordersPerUser);
router.get("/last7days", auth, role("admin", "manager"), ordersLast7Days);
router.get("/roles", auth, role("admin", "manager"), getUsersByRole);

export default router;