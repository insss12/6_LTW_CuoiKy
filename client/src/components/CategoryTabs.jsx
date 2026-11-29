// Hàng nút chọn loại món. categories: [{ id, name }]; activeId rỗng nghĩa là "Tất cả".
function CategoryTabs({ categories, activeId, onChange, allLabel = "Tất cả" }) {
  return (
    <div
      className="simple-category-list"
      role="group"
      aria-label="Danh mục món ăn"
    >
      <button
        type="button"
        className={activeId === "" ? "selected" : ""}
        aria-pressed={activeId === ""}
        onClick={() => onChange("")}
      >
        {allLabel}
      </button>

      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className={activeId === category.id ? "selected" : ""}
          aria-pressed={activeId === category.id}
          onClick={() => onChange(category.id)}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}

export default CategoryTabs;
