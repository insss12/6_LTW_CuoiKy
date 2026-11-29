export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 50;

const roundQuantity = (value) => Math.round(value * 100) / 100;

// Tính lại lượng nguyên liệu khi đổi số người ăn.
// ingredients: [{ name, quantity, unit }]; nguyên liệu "vừa đủ" (quantity rỗng) giữ nguyên.
// Trả về mảng mới, không sửa mảng gốc.
export function scaleIngredients(ingredients, baseServings, servings) {
  if (!baseServings || servings === baseServings) {
    return ingredients;
  }

  const ratio = servings / baseServings;

  return ingredients.map((item) =>
    item && typeof item.quantity === "number"
      ? { ...item, quantity: roundQuantity(item.quantity * ratio) }
      : item
  );
}
