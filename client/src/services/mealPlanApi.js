import { apiRequest, resolveImageUrl } from "./api";

const mapPlanImages = (plan) => ({
  ...plan,
  meals: (plan?.meals || []).map((meal) => ({
    ...meal,
    recipe: meal.recipe
      ? {
          ...meal.recipe,
          image: resolveImageUrl(meal.recipe.image)
        }
      : meal.recipe
  }))
});

export const fetchMealPlan = async (token, weekStart) => {
  const data = await apiRequest(`/meal-plans/${weekStart}`, { token });
  return mapPlanImages(data.plan);
};

export const putMeal = async (token, weekStart, {
  date,
  mealType,
  recipeId
}) => {
  const data = await apiRequest(`/meal-plans/${weekStart}/meals`, {
    method: "PUT",
    token,
    body: { date, mealType, recipeId }
  });

  return mapPlanImages(data.plan);
};

export const deleteMeal = async (token, weekStart, {
  date,
  mealType
}) => {
  const data = await apiRequest(
    `/meal-plans/${weekStart}/meals/${date}/${mealType}`,
    {
      method: "DELETE",
      token
    }
  );

  return mapPlanImages(data.plan);
};

export const deleteWeek = async (token, weekStart) => {
  const data = await apiRequest(`/meal-plans/${weekStart}`, {
    method: "DELETE",
    token
  });

  return mapPlanImages(data.plan);
};
