import { useCallback, useEffect, useRef, useState } from "react";

// Custom hook: đồng hồ đếm ngược theo giây.
// Dựa vào mốc thời gian kết thúc (không cộng dồn từng tick) nên vẫn chính xác
// khi tab bị trình duyệt làm chậm.
function useCountdown(initialSeconds, { onFinish } = {}) {
  const [remaining, setRemaining] = useState(initialSeconds);
  const [running, setRunning] = useState(false);

  const endAtRef = useRef(0);
  const onFinishRef = useRef(onFinish);

  // Luôn gọi bản onFinish mới nhất mà không phải tạo lại interval
  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (!running) {
      return undefined;
    }

    const timer = setInterval(() => {
      const left = Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000));

      setRemaining(left);

      if (left === 0) {
        setRunning(false);
        onFinishRef.current?.();
      }
    }, 250);

    // Cleanup: dừng interval khi tạm dừng, đổi bước hoặc rời trang
    return () => clearInterval(timer);
  }, [running]);

  const start = useCallback(() => {
    if (remaining <= 0) {
      return;
    }

    endAtRef.current = Date.now() + remaining * 1000;
    setRunning(true);
  }, [remaining]);

  const pause = useCallback(() => setRunning(false), []);

  const reset = useCallback(() => {
    setRunning(false);
    setRemaining(initialSeconds);
  }, [initialSeconds]);

  return { remaining, running, start, pause, reset };
}

export default useCountdown;
