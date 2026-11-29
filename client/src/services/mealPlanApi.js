import { apiRequest } from "./api";

// Cả 4 hàm đều trả về plan: { weekStart, meals: [{ date, mealType, recipe }] }

export const fetchMealPlan = async (token, weekStart) =>
  (await apiRequest(`/meal-plans/${weekStart}`, { token })).plan;

export const putMeal = async (token, weekStart, { date, mealType, recipeId }) =>
  (
    await apiRequest(`/meal-plans/${weekStart}/meals`, {
      method: "PUT",
      token,
      body: { date, mealType, recipeId }
    })
  ).plan;

export const deleteMeal = async (token, weekStart, { date, mealType }) =>
  (
    await apiRequest(`/meal-plans/${weekStart}/meals/${date}/${mealType}`, {
      method: "DELETE",
      token
    })
  ).plan;

export const deleteWeek = async (token, weekStart) =>
  (await apiRequest(`/meal-plans/${weekStart}`, { method: "DELETE", token })).plan;
