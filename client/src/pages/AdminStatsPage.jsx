import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import RecipeImage from "../components/RecipeImage";
import useAuth from "../hooks/useAuth";
import { apiRequest, getErrorMessage, resolveImageUrl } from "../services/api";

const TOP_COUNT = 10;

// Trang Admin: những món được đánh giá cao nhất
function AdminStatsPage() {
  const { token } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const data = await apiRequest(
          `/admin/stats/top-rated?limit=${TOP_COUNT}`,
          { token }
        );

        if (active) {
          setItems(
            (data.items || []).map((item) => ({
              ...item,
              image: resolveImageUrl(item.image)
            }))
          );
        }
      } catch (requestError) {
        if (active) {
          setItems([]);
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="admin-comments-page">
      <div className="admin-comments-heading">
        <div>
          <span className="admin-eyebrow">BẾP NHÀ · QUẢN TRỊ</span>
          <h1>Món được đánh giá cao nhất</h1>
          <p>
            Xếp theo điểm sao trung bình của các nhận xét đã duyệt; bằng điểm
            thì món nhiều lượt đánh giá hơn đứng trước.
          </p>
        </div>
        <Link to="/" className="admin-back-link">← Về trang chủ</Link>
      </div>

      {error && (
        <p className="admin-comment-message admin-recipe-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Đang tải thống kê...</p>
      ) : items.length === 0 ? (
        <div className="admin-comments-empty">
          Chưa có món nào được đánh giá. Hãy duyệt vài nhận xét trước.
        </div>
      ) : (
        <ol className="admin-rank-list">
          {items.map((item, index) => (
            <li className="admin-rank-item" key={item.id}>
              <span className="admin-rank-number">{index + 1}</span>

              <div className="admin-rank-thumb">
                <RecipeImage
                  recipe={item}
                  placeholderClassName="admin-recipe-thumb-empty"
                />
              </div>

              <div className="admin-rank-info">
                <Link to={`/cong-thuc/${item.id}`}>{item.title}</Link>
                <small>Bởi {item.author}</small>
              </div>

              <div className="admin-rank-score">
                <strong>★ {item.average.toFixed(1)}</strong>
                <small>{item.count} đánh giá</small>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default AdminStatsPage;
