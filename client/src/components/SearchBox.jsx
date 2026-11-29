// Ô tìm kiếm: theo tên món và theo nguyên liệu đang có.
// Giá trị gõ vào do trang giữ (kèm useDebounce) nên component này chỉ hiển thị.
function SearchBox({
  title = "Tìm kiếm món ăn",
  keyword,
  onKeywordChange,
  ingredients,
  onIngredientsChange,
  onReset
}) {
  return (
    <section className="simple-search">
      <h2>{title}</h2>

      <input
        type="search"
        placeholder="Nhập tên món ăn..."
        aria-label="Tìm theo tên món ăn"
        value={keyword}
        onChange={(event) => onKeywordChange(event.target.value)}
      />

      <label htmlFor="ingredient-search" className="search-label">
        Nguyên liệu bạn đang có
      </label>

      <input
        id="ingredient-search"
        type="search"
        placeholder="Ví dụ: thịt ba chỉ, trứng, cà chua"
        value={ingredients}
        onChange={(event) => onIngredientsChange(event.target.value)}
      />

      <p className="search-hint">
        Nhập nhiều nguyên liệu, ngăn cách bằng dấu phẩy. Món khớp nhiều
        nguyên liệu nhất sẽ hiện trước.
      </p>

      <button type="button" onClick={onReset}>
        Xóa tìm kiếm
      </button>
    </section>
  );
}

export default SearchBox;
