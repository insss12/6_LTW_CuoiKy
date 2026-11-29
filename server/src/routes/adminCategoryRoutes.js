import { Router } from "express";

import {
  createCategory,
  deleteCategory,
  listAdminCategories,
  updateCategory
} from "../controllers/categoryController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();

// Tất cả API dưới đây yêu cầu quyền Admin
router.use(protect, requireRole("admin"));

router.get("/", listAdminCategories);
router.post("/", createCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

export default router;
