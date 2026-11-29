import Recipe from "../models/Recipe.js";
import Review from "../models/Review.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 20;

// GET /api/admin/stats/top-rated?limit=10   (Admin)
// Món được đánh giá cao nhất: Aggregation Pipeline trên các nhận xét đã duyệt,
// gộp theo công thức, tính điểm trung bình và số lượt đánh giá.
export const getTopRatedRecipes = asyncHandler(async (req, res) => {
  const requested = typeof req.query.limit === "string" ? parseInt(req.query.limit, 10) : NaN;
  const limit = Math.min(MAX_LIMIT, Math.max(1, requested || DEFAULT_LIMIT));

  const items = await Review.aggregate([
    { $match: { status: "approved" } },
    {
      $group: {
        _id: "$recipe",
        average: { $avg: "$rating" },
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: Recipe.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "recipe"
      }
    },
    { $unwind: "$recipe" },
    // Chỉ xét món đang hiển thị công khai
    { $match: { "recipe.status": "approved" } },
    // Điểm cao trước; bằng điểm thì món nhiều lượt đánh giá hơn đứng trước
    { $sort: { average: -1, count: -1, "recipe.title": 1 } },
    { $limit: limit },
    {
      $lookup: {
        from: User.collection.name,
        localField: "recipe.author",
        foreignField: "_id",
        as: "author"
      }
    },
    {
      $project: {
        _id: 0,
        id: { $toString: "$_id" },
        title: "$recipe.title",
        image: "$recipe.image",
        average: { $round: ["$average", 1] },
        count: 1,
        author: { $ifNull: [{ $arrayElemAt: ["$author.name", 0] }, "Thành viên Bếp Nhà"] }
      }
    }
  ]);

  res.status(200).json({ success: true, items });
});
