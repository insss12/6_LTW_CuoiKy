import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";

import { getErrorMessage } from "../services/api";
import * as guestMealPlan from "../services/guestMealPlan";
import * as mealPlanApi from "../services/mealPlanApi";
import { startOfWeek, toISODate } from "../utils/dateHelpers";
import { buildShoppingList } from "../utils/shoppingList";

// Đã đăng nhập (có token): lưu thực đơn vào tài khoản trên server.
// Chưa đăng nhập: lưu trên trình duyệt (cùng chữ ký hàm nên dùng thay nhau được).
const apiFor = (token) => (token ? mealPlanApi : guestMealPlan);

// Token đăng nhập nằm trong AuthContext nên component truyền vào mỗi lần gọi thunk.
const makeThunk = (type, request) =>
  createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      return await request(arg);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  });

export const fetchMealPlan = makeThunk("mealPlan/fetch", ({ token, weekStart }) =>
  apiFor(token).fetchMealPlan(token, weekStart)
);

export const setMeal = makeThunk("mealPlan/setMeal", ({ token, weekStart, ...meal }) =>
  apiFor(token).putMeal(token, weekStart, meal)
);

export const clearMeal = makeThunk("mealPlan/clearMeal", ({ token, weekStart, ...slot }) =>
  apiFor(token).deleteMeal(token, weekStart, slot)
);

export const clearWeek = makeThunk("mealPlan/clearWeek", ({ token, weekStart }) =>
  apiFor(token).deleteWeek(token, weekStart)
);

const initialState = {
  weekStart: toISODate(startOfWeek(new Date())),
  meals: [],
  loading: false,
  saving: false,
  error: ""
};

const mealPlanSlice = createSlice({
  name: "mealPlan",
  initialState,
  reducers: {
    setWeekStart(state, action) {
      state.weekStart = action.payload;
    },
    clearError(state) {
      state.error = "";
    },
    // Dùng khi đăng xuất để không giữ thực đơn của người trước
    resetMealPlan() {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    // Chỉ nhận kết quả của đúng tuần đang xem (người dùng có thể bấm đổi tuần nhanh)
    const applyPlan = (state, action) => {
      if (action.payload.weekStart === state.weekStart) {
        state.meals = action.payload.meals;
      }
    };

    builder
      .addCase(fetchMealPlan.pending, (state) => {
        state.loading = true;
        state.error = "";
        state.meals = [];
      })
      .addCase(fetchMealPlan.fulfilled, (state, action) => {
        state.loading = false;
        applyPlan(state, action);
      })
      .addCase(fetchMealPlan.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Không tải được thực đơn.";
      });

    [setMeal, clearMeal, clearWeek].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.saving = true;
          state.error = "";
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.saving = false;
          applyPlan(state, action);
        })
        .addCase(thunk.rejected, (state, action) => {
          state.saving = false;
          state.error = action.payload || "Không cập nhật được thực đơn.";
        });
    });
  }
});

export const { setWeekStart, clearError, resetMealPlan } = mealPlanSlice.actions;

export const selectMealPlan = (state) => state.mealPlan;

const selectMeals = (state) => state.mealPlan.meals;

// { "2026-11-23|lunch": meal } để tra nhanh từng ô trên lưới
export const selectMealMap = createSelector([selectMeals], (meals) =>
  meals.reduce((map, meal) => ({ ...map, [`${meal.date}|${meal.mealType}`]: meal }), {})
);

// Danh sách đi chợ chỉ tính lại khi thực đơn thay đổi
export const selectShoppingList = createSelector([selectMeals], buildShoppingList);

export default mealPlanSlice.reducer;
