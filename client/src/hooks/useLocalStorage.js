import { useEffect, useState } from "react";

// Custom hook: giống useState nhưng giá trị được lưu vào localStorage,
// nên vẫn còn sau khi tải lại trang.
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);

      if (stored !== null) {
        return JSON.parse(stored);
      }
    } catch {
      // localStorage bị chặn hoặc dữ liệu hỏng: dùng giá trị mặc định
    }

    return initialValue instanceof Function ? initialValue() : initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Trình duyệt chặn localStorage: giá trị chỉ còn trong phiên hiện tại
    }
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;
