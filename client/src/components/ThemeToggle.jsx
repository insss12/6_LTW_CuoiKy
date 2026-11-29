import useTheme from "../hooks/useTheme";

// Nút chuyển giao diện sáng / tối
function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  const label = isDark
    ? "Chuyển sang giao diện sáng"
    : "Chuyển sang giao diện tối";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{isDark ? "☀️" : "🌙"}</span>
    </button>
  );
}

export default ThemeToggle;
