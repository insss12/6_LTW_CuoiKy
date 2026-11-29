import mongoose from "mongoose";

import Category from "../models/Category.js";
import Recipe from "../models/Recipe.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { slugify } from "../utils/text.js";

const MIN_NAME = 2;
const MAX_NAME = 40;
const MAX_DESCRIPTION = 200;

// GET /api/categories
// Công khai: danh sách loại món đang dùng, để đổ vào bộ lọc và form đăng công thức.
export const listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .sort({ name: 1 })
    .lean();

  res.status(200).json({
    success: true,
    items: categories.map(({ _id, name, description }) => ({
      id: String(_id),
      name,
      description
    }))
  });
});

// ---------------------------------------------------------------
// Quản lý loại món (Admin): /api/admin/categories
// ---------------------------------------------------------------

const formatAdminCategory = (category, recipeCount = 0) => ({
  id: String(category._id),
  name: category.name,
  slug: category.slug,
  description: category.description || "",
  isActive: category.isActive,
  recipeCount
});

// Kiểm tra dữ liệu loại món; slug sinh từ tên ("Món chính" -> "mon-chinh")
const validateCategoryInput = (body) => {
  const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const slug = slugify(name);
  const errors = [];

  if (name.length < MIN_NAME || name.length > MAX_NAME) {
    errors.push({ field: "name", message: `Tên loại món phải có từ ${MIN_NAME} đến ${MAX_NAME} ký tự.` });
  } else if (!slug) {
    errors.push({ field: "name", message: "Tên loại món phải có chữ hoặc số." });
  }

  if (description.length > MAX_DESCRIPTION) {
    errors.push({ field: "description", message: `Mô tả tối đa ${MAX_DESCRIPTION} ký tự.` });
  }

  return { errors, value: { name, slug, description } };
};

const findCategoryOrFail = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw ApiError.notFound("Không tìm thấy loại món");
  }

  const category = await Category.findById(id);

  if (!category) {
    throw ApiError.notFound("Không tìm thấy loại món");
  }

  return category;
};

// Tên hoặc slug trùng với loại món khác thì báo 409
const assertNoDuplicate = async ({ name, slug }, ignoreId) => {
  const duplicate = await Category.findOne({
    $or: [{ name }, { slug }],
    ...(ignoreId && { _id: { $ne: ignoreId } })
  }).lean();

  if (duplicate) {
    throw ApiError.conflict(`Loại món "${duplicate.name}" đã tồn tại`);
  }
};

// Race condition: hai Admin cùng thêm một tên -> unique index báo lỗi 11000
const saveOrConflict = async (category) => {
  try {
    await category.save();
  } catch (error) {
    if (error?.code === 11000) {
      throw ApiError.conflict("Loại món này đã tồn tại");
    }
    throw error;
  }
};

// GET /api/admin/categories
// Cả loại món đang ẩn, kèm số công thức đang dùng (Aggregation $group)
export const listAdminCategories = asyncHandler(async (req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ name: 1 }),
    Recipe.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }])
  ]);

  const countById = new Map(counts.map(({ _id, count }) => [String(_id), count]));

  res.status(200).json({
    success: true,
    items: categories.map((category) =>
      formatAdminCategory(category, countById.get(String(category._id)) ?? 0)
    )
  });
});

// POST /api/admin/categories   body: { name, description }
export const createCategory = asyncHandler(async (req, res) => {
  const { errors, value } = validateCategoryInput(req.body);

  if (errors.length > 0) {
    throw ApiError.badRequest("Dữ liệu loại món không hợp lệ", errors);
  }

  await assertNoDuplicate(value);

  const category = new Category({ ...value, isActive: true });
  await saveOrConflict(category);

  res.status(201).json({
    success: true,
    message: "Đã thêm loại món",
    category: formatAdminCategory(category, 0)
  });
});

// PUT /api/admin/categories/:id   body: { name?, description?, isActive? }
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await findCategoryOrFail(req.params.id);

  const { errors, value } = validateCategoryInput({
    name: req.body.name ?? category.name,
    description: req.body.description ?? category.description
  });

  if (errors.length > 0) {
    throw ApiError.badRequest("Dữ liệu loại món không hợp lệ", errors);
  }

  if (req.body.isActive !== undefined && typeof req.body.isActive !== "boolean") {
    throw ApiError.badRequest("isActive phải là true hoặc false");
  }

  await assertNoDuplicate(value, category._id);

  category.name = value.name;
  category.slug = value.slug;
  category.description = value.description;

  if (typeof req.body.isActive === "boolean") {
    category.isActive = req.body.isActive;
  }

  await saveOrConflict(category);

  const recipeCount = await Recipe.countDocuments({ category: category._id });

  res.status(200).json({
    success: true,
    message: "Đã cập nhật loại món",
    category: formatAdminCategory(category, recipeCount)
  });
});

// DELETE /api/admin/categories/:id
// Không xóa loại món đang có công thức (mỗi công thức bắt buộc có loại món): trả 409
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await findCategoryOrFail(req.params.id);

  const recipeCount = await Recipe.countDocuments({ category: category._id });

  if (recipeCount > 0) {
    throw ApiError.conflict(
      `Có ${recipeCount} công thức đang dùng loại món này. Hãy ẩn loại món thay vì xóa.`
    );
  }

  await category.deleteOne();

  res.status(200).json({ success: true, message: "Đã xóa loại món" });
});
