import { Router } from "express";

import {
  listRecipes,
  getMyRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe
} from "../controllers/recipeController.js";

import { protect, optionalAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", listRecipes);

router.get("/mine", protect, getMyRecipes);

router.get("/:id", optionalAuth, getRecipe);

router.post("/", protect, createRecipe);
router.put("/:id", protect, updateRecipe);
router.delete("/:id", protect, deleteRecipe);

export default router;
