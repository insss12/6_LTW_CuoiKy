import mongoose from "mongoose";

import { DIFFICULTIES } from "../utils/recipeValidation.js";

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    quantity: { type: Number, min: 0, default: null },
    unit: { type: String, trim: true, maxlength: 30, default: "" }
  },
  { _id: false }
);

const stepSchema = new mongoose.Schema(
  {
    stepNumber: { type: Number, required: true, min: 1 },
    instruction: { type: String, required: true, trim: true, maxlength: 1000 },
    durationMinutes: { type: Number, min: 0, max: 1440, default: 0 }
  },
  { _id: false }
);

const notEmpty = {
  validator: (value) => Array.isArray(value) && value.length > 0,
  message: "Danh sách không được để trống"
};

const recipeSchema = new mongoose.Schema(
  {
    legacyKey: { type: String, trim: true, unique: true, sparse: true },

    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    titleKey: { type: String, required: true },

    description: { type: String, trim: true, maxlength: 1000, default: "" },

    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },

    image: { type: String, trim: true, maxlength: 500, default: "" },

    prepTime: { type: Number, min: 0, max: 1440, default: 0 },
    cookingTime: { type: Number, min: 0, max: 1440, default: 0 },
    totalTime: { type: Number, required: true, min: 1, max: 2880 },

    difficulty: { type: String, enum: DIFFICULTIES, default: DIFFICULTIES[0] },
    servings: { type: Number, required: true, min: 1, max: 50 },

    ingredients: { type: [ingredientSchema], validate: notEmpty },
    ingredientKeys: { type: [String], default: [] },

    steps: { type: [stepSchema], validate: notEmpty },

    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },

    rejectionReason: { type: String, trim: true, maxlength: 300, default: "" },
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    moderatedAt: { type: Date, default: null },

    ratingAvg: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 }
  },
  { timestamps: true }
);

recipeSchema.index({ status: 1, createdAt: -1 });
recipeSchema.index({ ingredientKeys: 1 });
recipeSchema.index({ titleKey: 1 });
recipeSchema.index({ category: 1, status: 1 });
recipeSchema.index({ author: 1, createdAt: -1 });

const Recipe = mongoose.model("Recipe", recipeSchema);

export default Recipe;
