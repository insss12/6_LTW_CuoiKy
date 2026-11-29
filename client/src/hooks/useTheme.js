import { useContext } from "react";

import { ThemeContext } from "../context/ThemeContext";

// Custom hook: lấy giao diện sáng/tối từ ThemeContext
function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme phải được dùng bên trong ThemeProvider");
  }

  return context;
}

export default useTheme;
