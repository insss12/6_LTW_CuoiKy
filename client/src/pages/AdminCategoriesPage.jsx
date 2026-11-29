import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import EmptyState from "../components/EmptyState";
import useAuth from "../hooks/useAuth";
import { apiRequest, getErrorMessage } from "../services/api";

const MAX_NAME = 40;
const MAX_DESCRIPTION = 200;

// Trang Admin: thêm, sửa, ẩn/hiện, xóa loại món
function AdminCategoriesPage() {
  const { token } = useAuth();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [workingId, setWorkingId] = useState("");

  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const [editingId, setEditingId] = useState("");
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const loadCategories = useCallback(async () => {
    try {
      const data = await apiRequest("/admin/categories", { token });
      setCategories(data.items || []);
    } catch (requestError) {
      setCategories([]);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Chạy một thao tác gọi API, báo kết quả và tải lại danh sách. Trả về true nếu thành công.
  async function runAction(workingKey, successMessage, requestFn) {
    setWorkingId(workingKey);
    setMessage("");
    setError("");

    try {
      await requestFn();
      setMessage(successMessage);
      await loadCategories();
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setWorkingId("");
    }
  }

  async function handleCreate(event) {
    event.preventDefault();

    const ok = await runAction("new", "Đã thêm loại món.", () =>
      apiRequest("/admin/categories", {
        method: "POST",
        token,
        body: { name: newName, description: newDescription }
      })
    );

    if (ok) {
      setNewName("");
      setNewDescription("");
    }
  }

  function startEdit(category) {
    setEditingId(category.id);
    setEditName(category.name);
    setEditDescription(category.description);
    setMessage("");
    setError("");
  }

  function cancelEdit() {
    setEditingId("");
  }

  async function handleSaveEdit(event, categoryId) {
    event.preventDefault();

    const ok = await runAction(categoryId, "Đã cập nhật loại món.", () =>
      apiRequest(`/admin/categories/${categoryId}`, {
        method: "PUT",
        token,
        body: { name: editName, description: editDescription }
      })
    );

    if (ok) {
      cancelEdit();
    }
  }

  function handleToggleActive(category) {
    runAction(
      category.id,
      category.isActive ? "Đã ẩn loại món." : "Đã hiện lại loại món.",
      () =>
        apiRequest(`/admin/categories/${category.id}`, {
          method: "PUT",
          token,
          body: { isActive: !category.isActive }
        })
    );
  }

  function handleDelete(category) {
    if (!window.confirm(`Xóa loại món "${category.name}"?`)) {
      return;
    }

    runAction(category.id, "Đã xóa loại món.", () =>
      apiRequest(`/admin/categories/${category.id}`, {
        method: "DELETE",
        token
      })
    );
  }

  return (
    <div className="admin-comments-page">
      <div className="admin-comments-heading">
        <div>
          <span className="admin-eyebrow">BẾP NHÀ · QUẢN TRỊ</span>
          <h1>Quản lý loại món</h1>
          <p>
            Loại món đang hiện sẽ xuất hiện trong bộ lọc và form đăng công thức.
          </p>
        </div>
        <Link to="/" className="admin-back-link">← Về trang chủ</Link>
      </div>

      <form className="admin-category-form" onSubmit={handleCreate}>
        <h2>Thêm loại món</h2>

        <label htmlFor="new-category-name">Tên loại món</label>
        <input
          id="new-category-name"
          type="text"
          value={newName}
          maxLength={MAX_NAME}
          onChange={(event) => setNewName(event.target.value)}
          placeholder="Ví dụ: Món nướng"
          required
        />

        <label htmlFor="new-category-description">Mô tả (không bắt buộc)</label>
        <input
          id="new-category-description"
          type="text"
          value={newDescription}
          maxLength={MAX_DESCRIPTION}
          onChange={(event) => setNewDescription(event.target.value)}
          placeholder="Giới thiệu ngắn về loại món"
        />

        <div className="admin-comment-actions">
          <button type="submit" disabled={workingId === "new"}>
            {workingId === "new" ? "Đang thêm..." : "Thêm loại món"}
          </button>
        </div>
      </form>

      {message && <p className="admin-comment-message">{message}</p>}
      {error && (
        <p className="admin-comment-message admin-recipe-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Đang tải loại món...</p>
      ) : categories.length === 0 ? (
        <EmptyState
          title="Chưa có loại món nào"
          message="Hãy thêm loại món đầu tiên ở form phía trên."
        />
      ) : (
        <div className="admin-comment-list">
          {categories.map((category) => (
            <article className="admin-category-row" key={category.id}>
              {editingId === category.id ? (
                <form
                  className="admin-category-edit"
                  onSubmit={(event) => handleSaveEdit(event, category.id)}
                >
                  <label htmlFor={`edit-name-${category.id}`}>Tên loại món</label>
                  <input
                    id={`edit-name-${category.id}`}
                    type="text"
                    value={editName}
                    maxLength={MAX_NAME}
                    onChange={(event) => setEditName(event.target.value)}
                    required
                  />

                  <label htmlFor={`edit-description-${category.id}`}>Mô tả</label>
                  <input
                    id={`edit-description-${category.id}`}
                    type="text"
                    value={editDescription}
                    maxLength={MAX_DESCRIPTION}
                    onChange={(event) => setEditDescription(event.target.value)}
                  />

                  <div className="admin-comment-actions">
                    <button type="submit" disabled={workingId === category.id}>
                      Lưu
                    </button>
                    <button
                      type="button"
                      className="reject"
                      onClick={cancelEdit}
                      disabled={workingId === category.id}
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="admin-comment-card-head">
                    <div>
                      <strong>{category.name}</strong>
                      <small>
                        {category.slug} · {category.recipeCount} công thức
                      </small>
                    </div>

                    <span
                      className={`admin-comment-status ${
                        category.isActive ? "approved" : "hidden"
                      }`}
                    >
                      {category.isActive ? "Đang hiện" : "Đã ẩn"}
                    </span>
                  </div>

                  {category.description && (
                    <p className="admin-recipe-desc">{category.description}</p>
                  )}

                  <div className="admin-comment-actions">
                    <button
                      type="button"
                      disabled={workingId === category.id}
                      onClick={() => startEdit(category)}
                    >
                      Sửa
                    </button>

                    <button
                      type="button"
                      disabled={workingId === category.id}
                      onClick={() => handleToggleActive(category)}
                    >
                      {category.isActive ? "Ẩn" : "Hiện lại"}
                    </button>

                    <button
                      type="button"
                      className="reject"
                      disabled={workingId === category.id || category.recipeCount > 0}
                      title={
                        category.recipeCount > 0
                          ? "Loại món đang có công thức, hãy ẩn thay vì xóa"
                          : "Xóa loại món"
                      }
                      onClick={() => handleDelete(category)}
                    >
                      Xóa
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminCategoriesPage;
