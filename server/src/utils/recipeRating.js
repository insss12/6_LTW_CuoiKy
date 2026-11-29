import mongoose from "mongoose";

import Recipe from "../models/Recipe.js";
import Review from "../models/Review.js";

// Điểm sao trung bình và số lượt đánh giá chỉ tính các nhận xét đã được Admin duyệt
// (cùng quy tắc với danh sách nhận xét công khai). Dùng Aggregation để tính lại
// rồi lưu vào công thức, nhờ đó danh sách món có thể hiển thị và sắp xếp theo điểm sao.
// Gọi hàm này mỗi khi nhận xét được gửi, sửa, duyệt, ẩn hoặc xóa.
export const refreshRecipeRating = async (recipe) => {
  const recipeId = new mongoose.Types.ObjectId(String(recipe?._id ?? recipe));

  const [stats] = await Review.aggregate([
    { $match: { recipe: recipeId, status: "approved" } },
    { $group: { _id: "$recipe", average: { $avg: "$rating" }, count: { $sum: 1 } } }
  ]);

  await Recipe.updateOne(
    { _id: recipeId },
    {
      $set: {
        ratingAvg: stats ? Math.round(stats.average * 10) / 10 : 0,
        ratingCount: stats ? stats.count : 0
      }
    }
  );
};
