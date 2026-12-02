import { useCallback, useState } from "react";

import useCountdown from "../hooks/useCountdown";

const formatClock = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

// Tiếng bíp ngắn khi hết giờ; trình duyệt chặn âm thanh thì bỏ qua
const beep = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContext();
    const oscillator = context.createOscillator();

    oscillator.frequency.value = 880;
    oscillator.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.6);
  } catch {
    // Không phát được âm thanh: vẫn còn thông báo trên màn hình
  }
};

// Đồng hồ hẹn giờ cho một bước nấu. Đổi bước thì cha truyền key mới để tạo lại đồng hồ.
function StepTimer({ minutes }) {
  const [finished, setFinished] = useState(false);

  const handleFinish = useCallback(() => {
    setFinished(true);
    beep();
  }, []);

  const { remaining, running, start, pause, reset } = useCountdown(minutes * 60, {
    onFinish: handleFinish
  });

  function handleReset() {
    setFinished(false);
    reset();
  }

  return (
    <div className="step-timer" role="timer" aria-live="polite">
      <span
        className={`step-timer-clock${finished ? " is-finished" : ""}`}
      >
        {formatClock(remaining)}
      </span>

      {finished && <strong className="step-timer-done">Hết giờ rồi!</strong>}

      <div className="step-timer-actions">
        {running ? (
          <button type="button" onClick={pause}>Tạm dừng</button>
        ) : (
          <button type="button" onClick={start} disabled={remaining === 0}>
            {remaining < minutes * 60 && remaining > 0 ? "Tiếp tục" : "Bắt đầu"}
          </button>
        )}

        <button type="button" onClick={handleReset}>Đặt lại</button>
      </div>
    </div>
  );
}

export default StepTimer;
