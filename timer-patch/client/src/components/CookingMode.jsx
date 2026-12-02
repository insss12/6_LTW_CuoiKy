import { useState } from "react";

import StepTimer from "./StepTimer";
import { RecipeFormatter } from "../utils/recipeHelpers";

// Chế độ nấu từng bước: mỗi lần hiện một bước, bước nào có hẹn giờ thì có đồng hồ đếm ngược
function CookingMode({ steps, onClose }) {
  const [index, setIndex] = useState(0);

  const step = steps[index];
  const minutes = typeof step === "object" ? step?.timerMinutes || 0 : 0;
  const isLast = index === steps.length - 1;

  return (
    <section className="cooking-mode" aria-label="Chế độ nấu từng bước">
      <div className="cooking-mode-header">
        <h2>
          Bước {index + 1}/{steps.length}
        </h2>

        <button type="button" onClick={onClose}>Thoát chế độ nấu</button>
      </div>

      <progress value={index + 1} max={steps.length} />

      <p className="cooking-mode-text">{RecipeFormatter.stepText(step)}</p>

      {minutes > 0 && (
        <>
          <p className="cooking-mode-hint">Hẹn giờ gợi ý: {minutes} phút</p>
          {/* key: sang bước khác thì đồng hồ được tạo lại từ đầu */}
          <StepTimer key={index} minutes={minutes} />
        </>
      )}

      <div className="cooking-mode-nav">
        <button
          type="button"
          onClick={() => setIndex((current) => current - 1)}
          disabled={index === 0}
        >
          ← Bước trước
        </button>

        {isLast ? (
          <button type="button" onClick={onClose}>Hoàn thành</button>
        ) : (
          <button type="button" onClick={() => setIndex((current) => current + 1)}>
            Bước tiếp →
          </button>
        )}
      </div>
    </section>
  );
}

export default CookingMode;
