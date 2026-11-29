import mongoose from 'mongoose';

import MealPlan from '../models/MealPlan.js';
import Recipe from '../models/Recipe.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'];
const DAY_MS = 24 * 60 * 60 * 1000;

// "2026-11-23" -> Date lúc 00:00 UTC. Từ chối chuỗi sai dạng hoặc ngày không có thật (30/02...)
const parseDay = (value, label) => {
  const text = String(value ?? '');

  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw ApiError.badRequest(`${label} phải có dạng YYYY-MM-DD`);
  }

  const date = new Date(`${text}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
    throw ApiError.badRequest(`${label} không phải ngày hợp lệ`);
  }

  return date;
};

// Mỗi thực đơn tính theo tuần, bắt đầu từ thứ Hai
const parseWeekStart = (value) => {
  const date = parseDay(value, 'Ngày bắt đầu tuần');

  if (date.getUTCDay() !== 1) {
    throw ApiError.badRequest('Ngày bắt đầu tuần phải là thứ Hai');
  }

  return date;
};

const parseMealType = (value) => {
  if (!MEAL_TYPES.includes(value)) {
    throw ApiError.badRequest('Bữa ăn phải là breakfast, lunch hoặc dinner');
  }

  return value;
};

// Ngày của bữa ăn phải nằm trong 7 ngày của tuần đang sửa
const parseMealDate = (value, weekStart) => {
  const date = parseDay(value, 'Ngày của bữa ăn');
  const offset = (date.getTime() - weekStart.getTime()) / DAY_MS;

  if (offset < 0 || offset > 6) {
    throw ApiError.badRequest('Ngày của bữa ăn phải nằm trong tuần đang chọn');
  }

  return date;
};

const dayKey = (date) => date.toISOString().slice(0, 10);

// Đọc thực đơn của người dùng, kèm thông tin món để client tính danh sách đi chợ
const loadPlan = async (userId, weekStart) => {
  const plan = await MealPlan.findOne({ user: userId, weekStart })
    .populate({ path: 'meals.recipe', select: 'title image servings status ingredients' })
    .lean();

  const meals = (plan?.meals || [])
    // Món đã bị xóa thì populate trả về null: bỏ qua
    .filter((meal) => meal.recipe)
    .map((meal) => ({
      date: dayKey(meal.date),
      mealType: meal.mealType,
      recipe: {
        id: String(meal.recipe._id),
        title: meal.recipe.title,
        image: meal.recipe.image || '',
        servings: meal.recipe.servings,
        status: meal.recipe.status,
        ingredients: (meal.recipe.ingredients || []).map((item) => ({
          name: item.name,
          quantity: item.quantity ?? null,
          unit: item.unit || '',
        })),
      },
    }))
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        MEAL_TYPES.indexOf(a.mealType) - MEAL_TYPES.indexOf(b.mealType)
    );

  return { weekStart: dayKey(weekStart), meals };
};

// GET /api/meal-plans/:weekStart
export const getMealPlan = asyncHandler(async (req, res) => {
  const weekStart = parseWeekStart(req.params.weekStart);

  res.status(200).json({ success: true, plan: await loadPlan(req.user._id, weekStart) });
});

// PUT /api/meal-plans/:weekStart/meals   body: { date, mealType, recipeId }
// Đặt món vào một ô (ngày + bữa). Ô đã có món thì được thay bằng món mới.
export const setMeal = asyncHandler(async (req, res) => {
  const weekStart = parseWeekStart(req.params.weekStart);
  const date = parseMealDate(req.body?.date, weekStart);
  const mealType = parseMealType(req.body?.mealType);
  const { recipeId } = req.body || {};

  if (!mongoose.isValidObjectId(recipeId)) {
    throw ApiError.badRequest('Mã công thức không hợp lệ');
  }

  const recipe = await Recipe.findById(recipeId).select('status author');

  // Chỉ chọn được món đã duyệt hoặc món của chính mình
  const usable =
    recipe && (recipe.status === 'approved' || String(recipe.author) === String(req.user._id));

  if (!usable) {
    throw ApiError.notFound('Không tìm thấy công thức');
  }

  // Bảo đảm đã có tài liệu thực đơn của tuần này (unique user + weekStart)
  try {
    await MealPlan.updateOne(
      { user: req.user._id, weekStart },
      { $setOnInsert: { meals: [] } },
      { upsert: true }
    );
  } catch (error) {
    // Hai yêu cầu cùng tạo một lúc: bản kia đã tạo xong thì bỏ qua
    if (error.code !== 11000) {
      throw error;
    }
  }

  const replaced = await MealPlan.updateOne(
    { user: req.user._id, weekStart, meals: { $elemMatch: { date, mealType } } },
    { $set: { 'meals.$.recipe': recipe._id } }
  );

  if (replaced.matchedCount === 0) {
    await MealPlan.updateOne(
      { user: req.user._id, weekStart },
      { $push: { meals: { date, mealType, recipe: recipe._id } } }
    );
  }

  res.status(200).json({
    success: true,
    message: 'Đã cập nhật thực đơn',
    plan: await loadPlan(req.user._id, weekStart),
  });
});

// DELETE /api/meal-plans/:weekStart/meals/:date/:mealType  (bỏ món khỏi một ô)
export const clearMeal = asyncHandler(async (req, res) => {
  const weekStart = parseWeekStart(req.params.weekStart);
  const date = parseMealDate(req.params.date, weekStart);
  const mealType = parseMealType(req.params.mealType);

  await MealPlan.updateOne(
    { user: req.user._id, weekStart },
    { $pull: { meals: { date, mealType } } }
  );

  res.status(200).json({
    success: true,
    message: 'Đã bỏ món khỏi thực đơn',
    plan: await loadPlan(req.user._id, weekStart),
  });
});

// DELETE /api/meal-plans/:weekStart  (xóa toàn bộ thực đơn của tuần)
export const clearWeek = asyncHandler(async (req, res) => {
  const weekStart = parseWeekStart(req.params.weekStart);

  await MealPlan.updateOne({ user: req.user._id, weekStart }, { $set: { meals: [] } });

  res.status(200).json({
    success: true,
    message: 'Đã xóa thực đơn của tuần',
    plan: await loadPlan(req.user._id, weekStart),
  });
});
