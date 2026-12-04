import { useEffect, useRef, useState } from "react";
import "../styles/cooking-mode.css";

const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

const getSuggestedMinutes = (step) => {
    const value = Number(step?.durationMinutes ?? 0);

    return Number.isInteger(value) && value >= 0 && value <= 1440
        ? value
        : 0;
};

function CookingMode({ steps = [] }) {
    const safeSteps = Array.isArray(steps) ? steps : [];
    const intervalRef = useRef(null);

    const [activeIndex, setActiveIndex] = useState(0);
    const [completedSteps, setCompletedSteps] = useState([]);
    const [minutes, setMinutes] = useState(
        String(getSuggestedMinutes(safeSteps[0]))
    );
    const [seconds, setSeconds] = useState("0");
    const [remainingSeconds, setRemainingSeconds] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [timerFinished, setTimerFinished] = useState(false);
    const [timerError, setTimerError] = useState("");

    const activeStep = safeSteps[activeIndex];

    const instruction = typeof activeStep === "string"
        ? activeStep
        : activeStep?.instruction || "";

    const suggestedMinutes = getSuggestedMinutes(activeStep);

    const configuredSeconds =
        (Number(minutes) || 0) * 60 + (Number(seconds) || 0);

    const isCompleted = completedSteps.includes(activeIndex);

    useEffect(() => {
        if (!isRunning) {
            return undefined;
        }

        intervalRef.current = window.setInterval(() => {
            setRemainingSeconds((current) =>
                Math.max(current - 1, 0)
            );
        }, 1000);

        return () => {
            if (intervalRef.current !== null) {
                window.clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [isRunning]);

    useEffect(() => {
        if (isRunning && remainingSeconds === 0) {
            setIsRunning(false);
            setTimerFinished(true);
        }
    }, [isRunning, remainingSeconds]);

    function stopAndResetTimer() {
        setIsRunning(false);
        setRemainingSeconds(0);
        setTimerFinished(false);
        setTimerError("");
    }

    function goToStep(index) {
        if (index < 0 || index >= safeSteps.length) {
            return;
        }

        setIsRunning(false);
        setRemainingSeconds(0);
        setTimerFinished(false);
        setTimerError("");
        setMinutes(String(getSuggestedMinutes(safeSteps[index])));
        setSeconds("0");
        setActiveIndex(index);
    }

    function updateDuration(setter, value, maximum) {
        const nextValue = value === ""
            ? ""
            : String(
                Math.min(
                    maximum,
                    Math.max(0, Math.floor(Number(value) || 0))
                )
            );

        setter(nextValue);
        setIsRunning(false);
        setRemainingSeconds(0);
        setTimerFinished(false);
        setTimerError("");
    }

    function startTimer() {
        if (remainingSeconds > 0) {
            setTimerError("");
            setIsRunning(true);
            return;
        }

        if (configuredSeconds < 1) {
            setTimerError(
                "Hãy nhập thời gian lớn hơn 0 trước khi bắt đầu."
            );
            return;
        }

        setTimerError("");
        setTimerFinished(false);
        setRemainingSeconds(configuredSeconds);
        setIsRunning(true);
    }

    function pauseTimer() {
        setIsRunning(false);
    }

    function toggleCompleted() {
        setCompletedSteps((current) =>
            isCompleted
                ? current.filter((index) => index !== activeIndex)
                : [...current, activeIndex]
        );
    }

    if (safeSteps.length === 0) {
        return null;
    }

    return (
        <section
            className="cooking-mode"
            aria-labelledby="cooking-mode-title"
        >
            <div className="cooking-mode-heading">
                <div>
                    <span className="cooking-mode-eyebrow">
                        COOKING MODE
                    </span>

                    <h2 id="cooking-mode-title">
                        Chế độ nấu từng bước
                    </h2>

                    <p>
                        Thực hiện lần lượt từng bước và sử dụng
                        thời gian gợi ý từ tác giả.
                    </p>
                </div>

                <span className="cooking-mode-progress-label">
                    Bước {activeIndex + 1}/{safeSteps.length}
                </span>
            </div>

            <div
                className="cooking-mode-progress-track"
                role="progressbar"
                aria-label="Tiến độ thực hiện công thức"
                aria-valuemin={0}
                aria-valuemax={safeSteps.length}
                aria-valuenow={completedSteps.length}
            >
                <span
                    style={{
                        width: `${
                            (completedSteps.length / safeSteps.length) * 100
                        }%`
                    }}
                />
            </div>

            <article
                className="cooking-mode-current-step"
                aria-live="polite"
            >
                <span className="cooking-mode-step-number">
                    {String(activeIndex + 1).padStart(2, "0")}
                </span>

                <div>
                    <span className="cooking-mode-step-caption">
                        BƯỚC ĐANG THỰC HIỆN
                    </span>

                    <p>{instruction}</p>
                </div>
            </article>

            <div className="cooking-mode-timer">
                <div className="cooking-mode-timer-top">
                    <div>
                        <span className="cooking-mode-step-caption">
                            HẸN GIỜ CÔNG ĐOẠN
                        </span>

                        <h3>{formatTime(remainingSeconds)}</h3>
                    </div>

                    <span
                        className={`cooking-mode-timer-status${
                            isRunning ? " is-running" : ""
                        }`}
                    >
                        {isRunning
                            ? "Đang chạy"
                            : timerFinished
                                ? "Đã hết giờ"
                                : remainingSeconds > 0
                                    ? "Đang tạm dừng"
                                    : "Sẵn sàng"}
                    </span>
                </div>

                <p className="cooking-mode-suggestion">
                    {suggestedMinutes > 0
                        ? `Thời gian gợi ý từ tác giả: ${suggestedMinutes} phút. Bạn có thể điều chỉnh trước khi bắt đầu.`
                        : "Tác giả chưa đặt thời gian gợi ý. Bạn có thể tự nhập thời gian bên dưới."}
                </p>

                <div className="cooking-mode-time-inputs">
                    <label>
                        Phút

                        <input
                            type="number"
                            min="0"
                            max="1440"
                            step="1"
                            value={minutes}
                            onChange={(event) =>
                                updateDuration(
                                    setMinutes,
                                    event.target.value,
                                    1440
                                )
                            }
                            disabled={isRunning}
                        />
                    </label>

                    <label>
                        Giây

                        <input
                            type="number"
                            min="0"
                            max="59"
                            step="1"
                            value={seconds}
                            onChange={(event) =>
                                updateDuration(
                                    setSeconds,
                                    event.target.value,
                                    59
                                )
                            }
                            disabled={isRunning}
                        />
                    </label>
                </div>

                <div className="cooking-mode-timer-actions">
                    <button
                        type="button"
                        onClick={startTimer}
                        disabled={isRunning}
                    >
                        {remainingSeconds > 0
                            ? "Tiếp tục"
                            : "Bắt đầu"}
                    </button>

                    <button
                        type="button"
                        className="is-secondary"
                        onClick={pauseTimer}
                        disabled={!isRunning}
                    >
                        Tạm dừng
                    </button>

                    <button
                        type="button"
                        className="is-quiet"
                        onClick={stopAndResetTimer}
                    >
                        Đặt lại
                    </button>
                </div>

                {timerError && (
                    <p
                        className="cooking-mode-message is-error"
                        role="alert"
                    >
                        {timerError}
                    </p>
                )}

                {timerFinished && (
                    <p
                        className="cooking-mode-message"
                        role="status"
                    >
                        Đã hết giờ cho bước này.
                    </p>
                )}
            </div>

            <div className="cooking-mode-step-actions">
                <button
                    type="button"
                    className="is-secondary"
                    onClick={() => goToStep(activeIndex - 1)}
                    disabled={activeIndex === 0}
                >
                    Bước trước
                </button>

                <button
                    type="button"
                    className={
                        isCompleted ? "is-completed" : "is-secondary"
                    }
                    onClick={toggleCompleted}
                >
                    {isCompleted
                        ? "Bỏ đánh dấu hoàn thành"
                        : "Đánh dấu hoàn thành"}
                </button>

                <button
                    type="button"
                    onClick={() => goToStep(activeIndex + 1)}
                    disabled={activeIndex === safeSteps.length - 1}
                >
                    Bước tiếp theo
                </button>
            </div>

            <ol className="cooking-mode-step-list">
                {safeSteps.map((step, index) => {
                    const text = typeof step === "string"
                        ? step
                        : step?.instruction || "";

                    const stepMinutes = getSuggestedMinutes(step);
                    const active = index === activeIndex;
                    const completed = completedSteps.includes(index);

                    return (
                        <li key={`${index}-${text.slice(0, 24)}`}>
                            <button
                                type="button"
                                className={`${
                                    active ? "is-active" : ""
                                }${completed ? " is-completed" : ""}`}
                                onClick={() => goToStep(index)}
                                aria-current={
                                    active ? "step" : undefined
                                }
                            >
                                <span>{index + 1}</span>

                                <span className="cooking-mode-step-list-content">
                                    <span>{text}</span>

                                    {stepMinutes > 0 && (
                                        <small>
                                            {stepMinutes} phút
                                        </small>
                                    )}
                                </span>

                                {completed && (
                                    <span
                                        className="cooking-mode-check"
                                        aria-label="Đã hoàn thành"
                                    >
                                        ✓
                                    </span>
                                )}
                            </button>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

export default CookingMode;
