import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";
import { resetMealPlan } from "../store/mealPlanSlice";
import ThemeToggle from "./ThemeToggle";

function SiteHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const navRef = useRef(null);

  // Trên điện thoại: tự cuộn menu để mục đang chọn luôn hiện ra giữa
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector(".nav-link.active");
    if (!nav || !active) return;
    nav.scrollTo({
      left: active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [location.pathname, user]);

  function handleLogout() {
    logout();
    // Xóa thực đơn của người vừa đăng xuất khỏi Redux
    dispatch(resetMealPlan());
    navigate("/");
  }

  return (
    <header className="site-header">
      <div className="header-container">

        <Link to="/" className="brand">
          <span className="brand-icon">✳</span>

          <span className="brand-text">
            <strong>Bếp Nhà</strong>
            <small>SỔ TAY CÔNG THỨC</small>
          </span>
        </Link>

        <nav className="main-nav" ref={navRef}>

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Trang chủ
          </NavLink>

          <NavLink
            to="/cong-dong"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Công thức cộng đồng
          </NavLink>

          <NavLink
            to="/yeu-thich"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Yêu thích
          </NavLink>

          <NavLink
            to="/cong-thuc-cua-toi"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Công thức của tôi
          </NavLink>
                    <NavLink
            to="/thuc-don-tuan"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Thực đơn tuần
          </NavLink>

          {user?.role === "admin" && (
            <>
              <NavLink
                to="/quan-tri/cong-thuc"
                className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
              >
                Duyệt công thức
              </NavLink>

              <NavLink
                to="/quan-tri/loai-mon"
                className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
              >
                Loại món
              </NavLink>

              <NavLink
                to="/quan-tri/thong-ke"
                className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
              >
                Thống kê
              </NavLink>

              <NavLink
                to="/quan-tri/binh-luan"
                className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
              >
                Kiểm duyệt bình luận
              </NavLink>
            </>
          )}

        </nav>

        <div className="header-actions">

          <ThemeToggle />

          {user ? (
            <>
              <span className="user-name">
                Xin chào, {user.name}
              </span>

              <button
                type="button"
                className="header-button"
                onClick={handleLogout}
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link to="/dang-nhap" className="login-link">
                Đăng nhập
              </Link>

              <Link to="/dang-ky" className="header-button">
                Đăng ký
              </Link>
            </>
          )}

        </div>

      </div>
    </header>
  );
}

export default SiteHeader;