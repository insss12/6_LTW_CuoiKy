import { Router } from 'express';

import {
  clearMeal,
  clearWeek,
  getMealPlan,
  setMeal,
} from '../controllers/mealPlanController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Thực đơn là dữ liệu riêng của từng người: mọi route đều cần đăng nhập
// và chỉ đọc/ghi thực đơn của chính req.user
router.use(protect);

router.get('/:weekStart', getMealPlan);
router.put('/:weekStart/meals', setMeal);
router.delete('/:weekStart/meals/:date/:mealType', clearMeal);
router.delete('/:weekStart', clearWeek);

export default router;
