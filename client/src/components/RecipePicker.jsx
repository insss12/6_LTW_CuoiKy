import { useEffect, useRef, useState } from "react";

import useDebounce from "../hooks/useDebounce";
import useRecipeList from "../hooks/useRecipeList";

// Hộp thoại chọn món cho một ô trên thực đơn: tìm theo tên, bấm để chọn
function RecipePicker({ title, onSelect, onClose }) {
  const [keyword, setKeyword] = useState("");
  const inputRef = useRef(null);

  const debouncedKeyword = useDebounce(keyword.trim(), 400);

  const { items, loading, error } = useRecipeList(
    { q: debouncedKeyword },
    { limit: 8 }
  );

  useEffect(() => {
    inputRef.current?.focus();

    // Nhấn Esc để đóng hộp thoại
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="picker-backdrop"
      onClick={(event) => {
        // Bấm ra vùng tối bên ngoài thì đóng
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="picker" role="dialog" aria-modal="true" aria-label={title}>
        <div className="picker-header">
          <h2>{title}</h2>

          <button type="button" onClick={onClose} aria-label="Đóng">
            ✕
          </button>
        </div>

        <input
          ref={inputRef}
          type="search"
          placeholder="Tìm món theo tên..."
          aria-label="Tìm món theo tên"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />

        {loading ? (
          <p>Đang tìm món...</p>
        ) : error ? (
          <p className="form-message">{error}</p>
        ) : items.length === 0 ? (
          <p>Không tìm thấy món phù hợp.</p>
        ) : (
          <ul className="picker-list">
            {items.map((recipe) => (
              <li key={recipe.id}>
                <button type="button" onClick={() => onSelect(recipe)}>
                  <strong>{recipe.title}</strong>

                  <span>
                    {recipe.category} · {recipe.time} phút
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default RecipePicker;
