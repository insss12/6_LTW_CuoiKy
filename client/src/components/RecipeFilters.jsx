import { useEffect, useState } from "react";

import useDebounce from "../hooks/useDebounce";

const CUSTOM_VALUE = "custom";
const MAX_CUSTOM_MINUTES = 1440; // 24 giờ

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
// Thời gian nấu có thể chọn mốc có sẵn hoặc chọn "Tùy chỉnh" để tự nhập số phút.
function RecipeFilters({
  difficulty,
  onDifficultyChange,
  maxTime,
  onMaxTimeChange,
  sort,
  onSortChange
}) {
  const isPreset = TIME_OPTIONS.some((option) => option.value === maxTime);

  // Đang ở chế độ tự nhập khi giá trị hiện tại không phải mốc có sẵn
  const [customMode, setCustomMode] = useState(Boolean(maxTime) && !isPreset);
  const [customMinutes, setCustomMinutes] = useState(
    Boolean(maxTime) && !isPreset ? maxTime : ""
  );
  const debouncedMinutes = useDebounce(customMinutes, 400);

  // Ngừng gõ rồi mới gửi lên bộ lọc để không gọi API sau mỗi phím
  useEffect(() => {
    if (!customMode) {
      return;
    }

    const minutes = Number(debouncedMinutes);
    const valid = Number.isInteger(minutes) && minutes >= 1;
    const next = valid ? String(Math.min(minutes, MAX_CUSTOM_MINUTES)) : "";

    if (next !== maxTime) {
      onMaxTimeChange(next);
    }
  }, [debouncedMinutes, customMode]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleTimeSelect(value) {
    if (value === CUSTOM_VALUE) {
      setCustomMode(true);
      return;
    }

    setCustomMode(false);
    setCustomMinutes("");
    onMaxTimeChange(value);
  }

  function handleMinutesInput(value) {
    // Chỉ giữ chữ số
    setCustomMinutes(value.replace(/\D/g, "").slice(0, 4));
  }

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
          value={customMode ? CUSTOM_VALUE : maxTime}
          onChange={(event) => handleTimeSelect(event.target.value)}
        >
          <option value="">Bất kỳ</option>
          {TIME_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
          <option value={CUSTOM_VALUE}>Tùy chỉnh...</option>
        </select>

        {customMode && (
          <span className="recipe-filters-custom">
            Dưới
            <input
              type="text"
              inputMode="numeric"
              placeholder="vd: 45"
              aria-label="Số phút tối đa"
              value={customMinutes}
              onChange={(event) => handleMinutesInput(event.target.value)}
            />
            phút
          </span>
        )}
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
