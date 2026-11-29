import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import MealSlot from "../components/MealSlot";
import RecipePicker from "../components/RecipePicker";
import ShoppingList from "../components/ShoppingList";
import WeekNavigator from "../components/WeekNavigator";
import useAuth from "../hooks/useAuth";
import {
  clearMeal,
  clearWeek,
  fetchMealPlan,
  selectMealMap,
  selectMealPlan,
  selectShoppingList,
  setMeal,
  setWeekStart
} from "../store/mealPlanSlice";
import {
  addDays,
  formatWeekRange,
  MEAL_TYPES,
  parseISODate,
  startOfWeek,
  toISODate,
  weekDays
} from "../utils/dateHelpers";

function MealPlannerPage() {
  const dispatch = useDispatch();
  const { user, token, loading: authLoading } = useAuth();

  const { weekStart, meals, loading, saving, error } = useSelector(selectMealPlan);
  const mealMap = useSelector(selectMealMap);
  const shoppingList = useSelector(selectShoppingList);

  // Ô đang được chọn món: { date, mealType, title }
  const [picking, setPicking] = useState(null);

  const days = useMemo(() => weekDays(weekStart), [weekStart]);

  // Tải thực đơn mỗi khi đổi tuần hoặc khi đăng nhập/đăng xuất.
  // Chờ AuthContext khôi phục đăng nhập xong để biết lấy từ server hay từ trình duyệt.
  useEffect(() => {
    if (!authLoading) {
      dispatch(fetchMealPlan({ token, weekStart }));
    }
  }, [dispatch, token, weekStart, authLoading]);

  function changeWeek(offset) {
    const next = addDays(parseISODate(weekStart), offset * 7);

    dispatch(setWeekStart(toISODate(next)));
  }

  function goToThisWeek() {
    dispatch(setWeekStart(toISODate(startOfWeek(new Date()))));
  }

  function openPicker(day, meal) {
    setPicking({
      date: day.iso,
      mealType: meal.key,
      title: `${meal.label} – ${day.label} ${day.short}`
    });
  }

  const closePicker = useCallback(() => setPicking(null), []);

  function handleSelect(recipe) {
    dispatch(
      setMeal({
        token,
        weekStart,
        date: picking.date,
        mealType: picking.mealType,
        recipeId: recipe.id
      })
    );

    setPicking(null);
  }

  function handleClear(day, meal) {
    dispatch(clearMeal({ token, weekStart, date: day.iso, mealType: meal.key }));
  }

  // Mở hộp thoại in của trình duyệt; chọn "Lưu dưới dạng PDF" để có file PDF.
  // Giao diện khi in được quy định bằng @media print trong meal-planner.css.
  function handlePrint() {
    window.print();
  }

  function handleClearWeek() {
    if (window.confirm("Xóa toàn bộ thực đơn của tuần này?")) {
      dispatch(clearWeek({ token, weekStart }));
    }
  }

  return (
    <div className="planner-page">
      <header className="planner-header">
        <div>
          <h1>Thực đơn tuần</h1>

          <p>
            Lên kế hoạch 3 bữa mỗi ngày trong tuần, danh sách đi chợ sẽ được gộp tự động.
          </p>
        </div>

        <div className="planner-actions">
          <button
            type="button"
            className="planner-print"
            onClick={handlePrint}
            disabled={loading || meals.length === 0}
          >
            In / Lưu PDF
          </button>

          <button
            type="button"
            className="planner-clear"
            onClick={handleClearWeek}
            disabled={saving || meals.length === 0}
          >
            Xóa cả tuần
          </button>
        </div>
      </header>

      {/* Tiêu đề chỉ hiện khi in */}
      <div className="print-only print-title">
        <h2>Bếp Nhà · Thực đơn tuần {formatWeekRange(weekStart)}</h2>
      </div>

      <WeekNavigator
        label={formatWeekRange(weekStart)}
        onPrevious={() => changeWeek(-1)}
        onToday={goToThisWeek}
        onNext={() => changeWeek(1)}
        disabled={loading}
      />

      {!authLoading && !user && (
        <p className="form-message" role="status">
          Bạn chưa đăng nhập nên thực đơn chỉ được lưu trên trình duyệt này.{" "}
          <Link to="/dang-nhap">Đăng nhập</Link> để lưu vào tài khoản của bạn.
        </p>
      )}

      {error && (
        <p className="form-message" role="alert">
          {error}
        </p>
      )}

      {loading || authLoading ? (
        <p>Đang tải thực đơn...</p>
      ) : (
        <>
          <p className="planner-count">
            Đã chọn {meals.length} / {days.length * MEAL_TYPES.length} bữa.
          </p>

          <div className="planner-grid">
            {days.map((day) => (
              <section className="planner-day" key={day.iso} aria-label={day.label}>
                <h2>
                  {day.label}
                  <small>{day.short}</small>
                </h2>

                {MEAL_TYPES.map((meal) => (
                  <MealSlot
                    key={meal.key}
                    label={meal.label}
                    meal={mealMap[`${day.iso}|${meal.key}`]}
                    disabled={saving}
                    onPick={() => openPicker(day, meal)}
                    onClear={() => handleClear(day, meal)}
                  />
                ))}
              </section>
            ))}
          </div>

          <ShoppingList items={shoppingList} />
        </>
      )}

      {picking && (
        <RecipePicker
          title={picking.title}
          onSelect={handleSelect}
          onClose={closePicker}
        />
      )}
    </div>
  );
}

export default MealPlannerPage;
