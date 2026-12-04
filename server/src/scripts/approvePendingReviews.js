// Đổi mọi nhận xét đang "chờ duyệt" (dữ liệu cũ) thành "đã duyệt", rồi tính lại điểm sao.
// Chỉ cần chạy 1 lần khi nâng cấp từ bản kiểm duyệt trước (tiền kiểm) sang hậu kiểm.
// Cách dùng (trong thư mục server):  npm run approve:pending-reviews
import 'dotenv/config';

import mongoose from 'mongoose';

import connectDB from '../config/db.js';
import Review from '../models/Review.js';
import { refreshRecipeRating } from '../utils/recipeRating.js';

const run = async () => {
  await connectDB();

  const recipeIds = await Review.distinct('recipe', { status: 'pending' });
  const result = await Review.updateMany({ status: 'pending' }, { $set: { status: 'approved' } });

  await Promise.all(recipeIds.map((id) => refreshRecipeRating(id)));

  console.log(`Da duyet ${result.modifiedCount} nhan xet, tinh lai diem sao cho ${recipeIds.length} cong thuc.`);
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
