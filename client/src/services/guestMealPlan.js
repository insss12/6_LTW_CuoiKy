import { fetchRecipe } from "./recipeApi";

// Thực đơn của khách (chưa đăng nhập) lưu ngay trên trình duyệt (localStorage).
// Các hàm có cùng chữ ký với services/mealPlanApi.js nên slice dùng được cả hai.
// Dạng lưu: { "2026-11-23": [{ date, mealType, recipe: { id, title, ... } }] }

const STORAGE_KEY = "bepnha_guest_meal_plans";
const MEAL_ORDER = ["breakfast", "lunch", "dinner"];

const readAll = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));

    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
};

const writeAll = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    throw new Error("Không lưu được thực đơn trên trình duyệt này.");
  }
};

// Bỏ các mục hỏng và sắp xếp theo ngày, rồi theo bữa
const toPlan = (weekStart, meals) => ({
  weekStart,
  meals: meals
    .filter((meal) => meal?.date && meal?.mealType && meal?.recipe?.id)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType)
    )
});

export const fetchMealPlan = async (token, weekStart) =>
  toPlan(weekStart, readAll()[weekStart] || []);

export const putMeal = async (token, weekStart, { date, mealType, recipeId }) => {
  // Lấy đủ nguyên liệu của món để tính danh sách đi chợ mà không cần gọi lại server
  const recipe = await fetchRecipe(recipeId);

  const meal = {
    date,
    mealType,
    recipe: {
      id: recipe.id,
      title: recipe.title,
      image: recipe.imagePath || "",
      servings: recipe.servings,
      status: recipe.status,
      ingredients: (recipe.ingredients || []).map((item) => ({
        name: item.name,
        quantity: item.quantity ?? null,
        unit: item.unit || ""
      }))
    }
  };

  const all = readAll();

  // Ô đã có món thì thay bằng món mới
  const others = (all[weekStart] || []).filter(
    (item) => !(item.date === date && item.mealType === mealType)
  );

  writeAll({ ...all, [weekStart]: [...others, meal] });

  return toPlan(weekStart, [...others, meal]);
};

export const deleteMeal = async (token, weekStart, { date, mealType }) => {
  const all = readAll();

  const remaining = (all[weekStart] || []).filter(
    (item) => !(item.date === date && item.mealType === mealType)
  );

  writeAll({ ...all, [weekStart]: remaining });

  return toPlan(weekStart, remaining);
};

export const deleteWeek = async (token, weekStart) => {
  const { [weekStart]: removed, ...rest } = readAll();

  writeAll(rest);

  return toPlan(weekStart, []);
};
