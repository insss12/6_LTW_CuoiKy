// Khung thông báo khi không có dữ liệu, đang tải hoặc bị lỗi.
// Có thể kèm một nút (actionLabel + onAction) hoặc phần tử tùy ý (children, ví dụ một Link).
function EmptyState({ title, message, actionLabel, onAction, children }) {
  return (
    <div className="simple-empty">
      {title && <h3>{title}</h3>}

      {message && <p>{message}</p>}

      {actionLabel && onAction && (
        <button type="button" onClick={onAction}>
          {actionLabel}
        </button>
      )}

      {children}
    </div>
  );
}

export default EmptyState;
