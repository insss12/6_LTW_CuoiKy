import { MAX_SERVINGS, MIN_SERVINGS } from "../utils/recipeScaling";

// Chọn số người ăn: nút − / + và nút quay về khẩu phần gốc của công thức
function ServingsControl({ baseServings, value, onChange }) {
  const changed = value !== baseServings;

  return (
    <div className="servings-control">
      <span id="servings-label">Chuẩn bị nguyên liệu cho</span>

      <div
        className="servings-stepper"
        role="group"
        aria-labelledby="servings-label"
      >
        <button
          type="button"
          aria-label="Giảm số người"
          disabled={value <= MIN_SERVINGS}
          onClick={() => onChange(value - 1)}
        >
          −
        </button>

        <output aria-live="polite">
          <strong>{value}</strong> người
        </output>

        <button
          type="button"
          aria-label="Tăng số người"
          disabled={value >= MAX_SERVINGS}
          onClick={() => onChange(value + 1)}
        >
          +
        </button>
      </div>

      {changed && (
        <button
          type="button"
          className="servings-reset"
          onClick={() => onChange(baseServings)}
        >
          Về công thức gốc ({baseServings} người)
        </button>
      )}
    </div>
  );
}

export default ServingsControl;
