import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import RecipeImage from "../components/RecipeImage";
import useAuth from "../hooks/useAuth";
import { apiRequest, getErrorMessage } from "../services/api";
import { mapRecipe, STATUS_LABELS } from "../services/recipeApi";

const PAGE_SIZE = 50;
const MAX_REASON_LENGTH = 300;

const TABS = [
  { key: "pending", label: "Chờ duyệt" },
  { key: "approved", label: "Đã duyệt" },
  { key: "rejected", label: "Đã từ chối" }
];

function formatDate(value) {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString("vi-VN");
}

// Trang Admin: duyệt hoặc từ chối công thức do thành viên đăng
function AdminRecipesPage() {
  const { token } = useAuth();

  const [status, setStatus] = useState("pending");
  const [recipes, setRecipes] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [workingId, setWorkingId] = useState("");

  // Công thức đang được nhập lý do từ chối
  const [rejectingId, setRejectingId] = useState("");
  const [reason, setReason] = useState("");

  const loadRecipes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(
        `/admin/recipes?status=${status}&page=1&limit=${PAGE_SIZE}`,
        { token }
      );

      setRecipes((data.items || []).map(mapRecipe));
      setTotal(data.pagination?.total ?? 0);
    } catch (requestError) {
      setRecipes([]);
      setTotal(0);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [status, token]);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  function changeStatus(nextStatus) {
    setMessage("");
    setRejectingId("");
    setReason("");
    setStatus(nextStatus);
  }

  function startReject(recipeId) {
    setRejectingId(recipeId);
    setReason("");
    setMessage("");
  }

  function cancelReject() {
    setRejectingId("");
    setReason("");
  }

  async function moderate(recipeId, action, body) {
    setWorkingId(recipeId);
    setMessage("");
    setError("");

    try {
      const result = await apiRequest(`/admin/recipes/${recipeId}/${action}`, {
        method: "PATCH",
        token,
        body
      });

      setMessage(result.message || "Đã cập nhật công thức.");
      cancelReject();
      await loadRecipes();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setWorkingId("");
    }
  }

  function handleReject(event, recipeId) {
    event.preventDefault();

    moderate(recipeId, "reject", { reason: reason.trim() });
  }

  return (
    <div className="admin-comments-page">
      <div className="admin-comments-heading">
        <div>
          <span className="admin-eyebrow">BẾP NHÀ · QUẢN TRỊ</span>
          <h1>Duyệt công thức</h1>
          <p>
            Công thức do thành viên đăng chỉ hiện công khai sau khi được duyệt.
          </p>
        </div>
        <Link to="/" className="admin-back-link">← Về trang chủ</Link>
      </div>

      <div className="admin-comment-filters">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={status === tab.key ? "active" : ""}
            onClick={() => changeStatus(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {message && <p className="admin-comment-message">{message}</p>}
      {error && (
        <p className="admin-comment-message admin-recipe-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Đang tải công thức...</p>
      ) : recipes.length === 0 ? (
        <div className="admin-comments-empty">
          Không có công thức nào ở trạng thái này.
        </div>
      ) : (
        <>
          <p className="admin-recipe-count">
            Hiển thị {recipes.length} / {total} công thức.
          </p>

          <div className="admin-comment-list">
            {recipes.map((recipe) => (
              <article className="admin-recipe-card" key={recipe.id}>
                <div className="admin-recipe-body">
                  <div className="admin-recipe-thumb">
                    <RecipeImage
                      recipe={recipe}
                      placeholderClassName="admin-recipe-thumb-empty"
                    />
                  </div>

                  <div className="admin-recipe-info">
                    <div className="admin-comment-card-head">
                      <div>
                        <strong>{recipe.title}</strong>
                        <small>
                          {recipe.category || "Chưa có loại món"} · {recipe.difficulty} ·{" "}
                          {recipe.time} phút · {recipe.servings} người
                        </small>
                      </div>

                      <span className={`admin-comment-status ${recipe.status}`}>
                        {STATUS_LABELS[recipe.status] || recipe.status}
                      </span>
                    </div>

                    <div className="admin-comment-author">
                      {recipe.author} · {formatDate(recipe.createdAt)}
                    </div>

                    {recipe.description && (
                      <p className="admin-recipe-desc">{recipe.description}</p>
                    )}

                    <p className="admin-recipe-ingredients">
                      <b>{recipe.ingredients.length} nguyên liệu:</b>{" "}
                      {recipe.ingredients.map((item) => item.name).join(", ")}
                    </p>

                    {recipe.status === "rejected" && recipe.rejectionReason && (
                      <p className="admin-recipe-reason">
                        Lý do từ chối: {recipe.rejectionReason}
                      </p>
                    )}
                  </div>
                </div>

                {rejectingId === recipe.id ? (
                  <form
                    className="admin-recipe-reject-form"
                    onSubmit={(event) => handleReject(event, recipe.id)}
                  >
                    <label htmlFor={`reason-${recipe.id}`}>
                      Lý do từ chối (không bắt buộc, giúp thành viên sửa lại)
                    </label>

                    <textarea
                      id={`reason-${recipe.id}`}
                      rows={3}
                      maxLength={MAX_REASON_LENGTH}
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="Ví dụ: Thiếu định lượng nguyên liệu, ảnh không đúng món..."
                    />

                    <small>
                      {reason.length} / {MAX_REASON_LENGTH}
                    </small>

                    <div className="admin-comment-actions">
                      <button
                        type="submit"
                        className="reject"
                        disabled={workingId === recipe.id}
                      >
                        Xác nhận từ chối
                      </button>

                      <button
                        type="button"
                        className="reject"
                        onClick={cancelReject}
                        disabled={workingId === recipe.id}
                      >
                        Hủy
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="admin-comment-actions">
                    <Link
                      to={`/cong-thuc/${recipe.id}`}
                      className="admin-recipe-link"
                    >
                      Xem chi tiết
                    </Link>

                    {recipe.status !== "approved" && (
                      <button
                        type="button"
                        disabled={workingId === recipe.id}
                        onClick={() => moderate(recipe.id, "approve")}
                      >
                        {recipe.status === "rejected" ? "Duyệt lại" : "Duyệt công thức"}
                      </button>
                    )}

                    {recipe.status !== "rejected" && (
                      <button
                        type="button"
                        className="reject"
                        disabled={workingId === recipe.id}
                        onClick={() => startReject(recipe.id)}
                      >
                        Từ chối
                      </button>
                    )}
                  </div>
                )}

                {workingId === recipe.id && <small>Đang cập nhật...</small>}
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default AdminRecipesPage;
