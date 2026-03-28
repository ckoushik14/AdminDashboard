import express from "express";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";
import { createTask, getTasks, updateTask } from "../controllers/taskController.js";

const router = express.Router();

router.post("/", auth, role("manager", "admin"), createTask);
router.get("/", auth, getTasks);
router.patch("/:id", auth, updateTask);

export default router;