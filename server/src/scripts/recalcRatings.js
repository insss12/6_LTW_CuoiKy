// Tính lại điểm sao trung bình và số lượt đánh giá của mọi công thức
// từ các nhận xét đã duyệt (dùng cho dữ liệu có sẵn từ trước khi có tính năng này).
// Cách dùng (trong thư mục server):  npm run recalc:ratings
import 'dotenv/config';

import mongoose from 'mongoose';

import connectDB from '../config/db.js';
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';

const run = async () => {
  await connectDB();

  const stats = await Review.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$recipe', average: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  // Đặt về 0 trước, rồi ghi lại các món có nhận xét đã duyệt
  await Recipe.updateMany({}, { $set: { ratingAvg: 0, ratingCount: 0 } });

  if (stats.length > 0) {
    await Recipe.bulkWrite(
      stats.map(({ _id, average, count }) => ({
        updateOne: {
          filter: { _id },
          update: { $set: { ratingAvg: Math.round(average * 10) / 10, ratingCount: count } }
        }
      }))
    );
  }

  console.log(`Da cap nhat diem sao cho ${stats.length} cong thuc.`);
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
