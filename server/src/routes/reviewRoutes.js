
import { Router } from "express";

import {
    getPublicReviews,
    getMyReview,
    createReview,
    updateMyReview,
    deleteMyReview
} from "../controllers/reviewController.js";

import { protect } from "../middleware/auth.js";

const router = Router();

// Nhận xét đã được duyệt - công khai
router.get("/:recipeKey", getPublicReviews);

// Nhận xét của tài khoản hiện tại
router.get("/:recipeKey/mine", protect, getMyReview);

// Gửi nhận xét lần đầu (đánh giá lần 2 bị chặn: 409)
router.post("/:recipeKey", protect, createReview);

// Sửa nhận xét của chính mình
router.put("/:recipeKey", protect, updateMyReview);

// Xóa nhận xét của chính mình
router.delete("/:recipeKey", protect, deleteMyReview);

export default router;
