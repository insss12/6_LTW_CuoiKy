import "dotenv/config";

import express from "express";
import cors from "cors";

import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import viewRoutes from "./routes/viewRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import adminReviewRoutes from "./routes/adminReviewRoutes.js";
import recipeRoutes from "./routes/recipeRoutes.js";
import adminCategoryRoutes from "./routes/adminCategoryRoutes.js";
import adminRecipeRoutes from "./routes/adminRecipeRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import mealPlanRoutes from "./routes/mealPlanRoutes.js";
import adminStatsRoutes from "./routes/adminStatsRoutes.js";
import imageProxyRoutes from "./routes/imageProxyRoutes.js";

import { UPLOAD_ROOT } from "./middleware/upload.js";

import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const isLocalDevOrigin = (origin) =>
    /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+):5173$/.test(origin);

app.use(cors({
    origin: (origin, callback) => {
        const allowed =
            !origin ||
            allowedOrigins.includes(origin) ||
            (process.env.NODE_ENV !== "production" && isLocalDevOrigin(origin));

        callback(null, allowed);
    }
}));

app.use(express.json({
    limit: "2mb"
}));

app.use(express.urlencoded({
    extended: true
}));

app.use("/api/health", healthRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/views", viewRoutes);

app.use("/api/favorites", favoriteRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/admin/reviews", adminReviewRoutes);

app.use("/api/recipes", recipeRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/uploads", uploadRoutes);

app.use("/api/image-proxy", imageProxyRoutes);

app.use("/uploads", express.static(UPLOAD_ROOT, {
    maxAge: "7d",
    setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    }
}));

app.use("/api/meal-plans", mealPlanRoutes);

app.use("/api/admin/recipes", adminRecipeRoutes);

app.use("/api/admin/categories", adminCategoryRoutes);

app.use("/api/admin/stats", adminStatsRoutes);

app.use(notFound);

app.use(errorHandler);

export default app;
