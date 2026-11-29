// Bỏ dấu, viết thường để "Hành lá" và "hanh la" được coi là một nguyên liệu
const normalize = (text) =>
  String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");

const roundQuantity = (value) => Math.round(value * 100) / 100;

// Gộp nguyên liệu của mọi bữa trong tuần thành danh sách đi chợ.
// Nguyên liệu trùng (cùng tên và cùng đơn vị) được cộng dồn số lượng.
// meals: [{ recipe: { title, ingredients: [{ name, quantity, unit }] } }]
export function buildShoppingList(meals) {
  const merged = meals
    .flatMap(({ recipe }) =>
      (recipe.ingredients || []).map((ingredient) => ({
        ingredient,
        title: recipe.title
      }))
    )
    .reduce((accumulator, { ingredient, title }) => {
      const unit = (ingredient.unit || "").trim();
      const key = `${normalize(ingredient.name)}|${normalize(unit)}`;
      const hasAmount = typeof ingredient.quantity === "number";

      const current = accumulator[key] ?? {
        key,
        name: ingredient.name.trim(),
        unit,
        quantity: 0,
        unspecified: false,
        recipes: []
      };

      return {
        ...accumulator,
        [key]: {
          ...current,
          quantity: roundQuantity(current.quantity + (hasAmount ? ingredient.quantity : 0)),
          // Có món ghi "vừa đủ" (không có số lượng cụ thể)
          unspecified: current.unspecified || !hasAmount,
          recipes: current.recipes.includes(title)
            ? current.recipes
            : [...current.recipes, title]
        }
      };
    }, {});

  return Object.values(merged).sort((a, b) => a.name.localeCompare(b.name, "vi"));
}

// "500 g", "2 quả + vừa đủ", "vừa đủ"
export function formatAmount({ quantity, unit, unspecified }) {
  if (quantity <= 0) {
    return "vừa đủ";
  }

  const amount = [quantity, unit].filter(Boolean).join(" ");

  return unspecified ? `${amount} + vừa đủ` : amount;
}
