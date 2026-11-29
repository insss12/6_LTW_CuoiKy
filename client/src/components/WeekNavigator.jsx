// Thanh chuyển tuần: tuần trước / tuần này / tuần sau
function WeekNavigator({ label, onPrevious, onToday, onNext, disabled }) {
  return (
    <div className="week-navigator" role="group" aria-label="Chọn tuần">
      <button type="button" onClick={onPrevious} disabled={disabled}>
        ← Tuần trước
      </button>

      <strong aria-live="polite">{label}</strong>

      <button type="button" onClick={onNext} disabled={disabled}>
        Tuần sau →
      </button>

      <button type="button" className="week-today" onClick={onToday} disabled={disabled}>
        Tuần này
      </button>
    </div>
  );
}

export default WeekNavigator;
