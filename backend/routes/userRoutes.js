import express from "express";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  changePassword
} from "../controllers/userController.js";

const router = express.Router();

router.post("/change-password", auth, changePassword);

router.get("/", auth, role("admin", "manager"), getUsers);
router.post("/", auth, role("admin"), createUser);
router.patch("/:id", auth, role("admin"), updateUser);
router.delete("/:id", auth, role("admin"), deleteUser);

export default router;