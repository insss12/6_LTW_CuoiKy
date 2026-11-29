// Không đặt VITE_API_URL thì tự dùng cùng địa chỉ với trang web (localhost trên máy tính,
// IP mạng nội bộ khi mở bằng điện thoại), server luôn ở cổng 5000.
const API_URL =
  import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname}:5000/api`;

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Gọi API, trả về JSON. Nếu server báo lỗi thì ném ApiError.
export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError(
      "Không kết nối được tới server. Hãy kiểm tra server đã chạy chưa.",
      0
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message || "Có lỗi xảy ra, vui lòng thử lại.",
      response.status,
      data.details
    );
  }

  return data;
}

// Lấy thông báo lỗi để hiển thị (gộp lỗi từng trường nếu server trả về)
export function getErrorMessage(error) {
  if (Array.isArray(error.details) && error.details.length > 0) {
    return error.details.map((item) => item.message).join(" ");
  }

  return error.message || "Có lỗi xảy ra, vui lòng thử lại.";
}

// Gốc của server (bỏ đuôi /api) để ghép đường dẫn file tĩnh như /uploads/...
const FILE_BASE_URL = API_URL.replace(/\/api\/?$/, "");

// Ảnh do server lưu có dạng "/uploads/..." nên cần ghép thêm địa chỉ server;
// ảnh dán từ link ngoài (http/https) giữ nguyên.
export function resolveImageUrl(src) {
  if (!src) {
    return "";
  }

  return src.startsWith("/uploads/") ? `${FILE_BASE_URL}${src}` : src;
}

// Gửi file (multipart/form-data). Không tự đặt Content-Type để trình duyệt thêm boundary.
export async function apiUpload(path, formData, { token } = {}) {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers,
      body: formData
    });
  } catch {
    throw new ApiError(
      "Không kết nối được tới server. Hãy kiểm tra server đã chạy chưa.",
      0
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message || "Không tải được file lên, vui lòng thử lại.",
      response.status,
      data.details
    );
  }

  return data;
}
