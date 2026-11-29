import { Router } from "express";

import { getTopRatedRecipes } from "../controllers/statsController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = Router();

// Tất cả API dưới đây yêu cầu quyền Admin
router.use(protect, requireRole("admin"));

router.get("/top-rated", getTopRatedRecipes);

export default router;
