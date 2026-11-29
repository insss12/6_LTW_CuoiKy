const DIFFICULTY_OPTIONS = ["Dễ", "Trung bình", "Khó"];

const TIME_OPTIONS = [
  { value: "15", label: "Dưới 15 phút" },
  { value: "30", label: "Dưới 30 phút" },
  { value: "60", label: "Dưới 1 giờ" },
  { value: "120", label: "Dưới 2 giờ" }
];

const SORT_OPTIONS = [
  { value: "", label: "Mới nhất" },
  { value: "rating", label: "Đánh giá cao nhất" },
  { value: "quickest", label: "Nấu nhanh nhất" },
  { value: "oldest", label: "Cũ nhất" }
];

// Bộ lọc độ khó, thời gian nấu và cách sắp xếp. Giá trị rỗng nghĩa là không lọc.
function RecipeFilters({
  difficulty,
  onDifficultyChange,
  maxTime,
  onMaxTimeChange,
  sort,
  onSortChange
}) {
  return (
    <div className="recipe-filters">
      <label>
        <span>Độ khó</span>
        <select
          value={difficulty}
          onChange={(event) => onDifficultyChange(event.target.value)}
        >
          <option value="">Tất cả</option>
          {DIFFICULTY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Thời gian nấu</span>
        <select
          value={maxTime}
          onChange={(event) => onMaxTimeChange(event.target.value)}
        >
          <option value="">Bất kỳ</option>
          {TIME_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span>Sắp xếp</span>
        <select
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default RecipeFilters;
