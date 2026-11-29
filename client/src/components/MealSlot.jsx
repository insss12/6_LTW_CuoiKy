import { Link } from "react-router-dom";

// Một ô trên lưới thực đơn (một ngày + một bữa)
function MealSlot({ label, meal, onPick, onClear, disabled }) {
  return (
    <div className={meal ? "meal-slot filled" : "meal-slot"}>
      <span className="meal-slot-label">{label}</span>

      {meal ? (
        <div className="meal-slot-recipe">
          <Link to={`/cong-thuc/${meal.recipe.id}`}>{meal.recipe.title}</Link>

          <div className="meal-slot-actions">
            <button type="button" onClick={onPick} disabled={disabled}>
              Đổi
            </button>

            <button
              type="button"
              className="meal-slot-remove"
              onClick={onClear}
              disabled={disabled}
              aria-label={`Bỏ ${meal.recipe.title} khỏi ${label}`}
            >
              ✕
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="meal-slot-add"
          onClick={onPick}
          disabled={disabled}
        >
          + Chọn món
        </button>
      )}
    </div>
  );
}

export default MealSlot;
