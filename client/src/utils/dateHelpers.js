// Ngày được lưu và gửi lên server dưới dạng chuỗi "YYYY-MM-DD".
// Không dùng toISOString() vì nó đổi sang giờ UTC và có thể lệch một ngày (VD múi giờ Việt Nam).

export const DAY_LABELS = [
  "Thứ hai",
  "Thứ ba",
  "Thứ tư",
  "Thứ năm",
  "Thứ sáu",
  "Thứ bảy",
  "Chủ nhật"
];

export const MEAL_TYPES = [
  { key: "breakfast", label: "Bữa sáng" },
  { key: "lunch", label: "Bữa trưa" },
  { key: "dinner", label: "Bữa tối" }
];

const pad = (value) => String(value).padStart(2, "0");

export const toISODate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseISODate = (text) => {
  const [year, month, day] = text.split("-").map(Number);

  return new Date(year, month - 1, day);
};

export const addDays = (date, days) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

// Thứ Hai của tuần chứa `date` (getDay: 0 = Chủ nhật)
export const startOfWeek = (date) => addDays(date, -((date.getDay() + 6) % 7));

export const formatShort = (date) => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;

// 7 ngày của tuần bắt đầu từ weekStart: [{ iso, label, short }]
export const weekDays = (weekStart) =>
  Array.from({ length: 7 }, (_, index) => {
    const date = addDays(parseISODate(weekStart), index);

    return { iso: toISODate(date), label: DAY_LABELS[index], short: formatShort(date) };
  });

// "24/11 – 30/11/2026"
export const formatWeekRange = (weekStart) => {
  const start = parseISODate(weekStart);
  const end = addDays(start, 6);

  return `${formatShort(start)} – ${formatShort(end)}/${end.getFullYear()}`;
};
