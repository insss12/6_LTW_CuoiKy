import { createContext, useCallback, useEffect, useMemo } from "react";

import useLocalStorage from "../hooks/useLocalStorage";

export const ThemeContext = createContext(null);

// Phải trùng với khóa trong đoạn script ở index.html
const THEME_KEY = "bepnha_theme";

// Lần đầu vào web thì theo cài đặt sáng/tối của thiết bị
function getSystemTheme() {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export function ThemeProvider({ children }) {
  const [storedTheme, setStoredTheme] = useLocalStorage(
    THEME_KEY,
    getSystemTheme
  );

  const theme = storedTheme === "dark" ? "dark" : "light";

  // Gắn data-theme lên <html> để CSS đổi bộ màu
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setStoredTheme((current) => (current === "dark" ? "light" : "dark"));
  }, [setStoredTheme]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === "dark",
      toggleTheme
    }),
    [theme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
