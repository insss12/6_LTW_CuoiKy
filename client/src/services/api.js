const API_URL = (
  import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname}:5000/api`
).replace(/\/+$/, "");

const FILE_BASE_URL = API_URL.replace(/\/api\/?$/, "");
const IMAGE_PROXY_URL = `${API_URL}/image-proxy`;

const PROXY_HOSTS = new Set([
  "www.knuspr.de",
  "cdn.knuspr.de",
  "snapcalorie-webflow-website.s3.us-east-2.amazonaws.com",
  "images.squarespace-cdn.com",
  "images2.thanhnien.vn",
  "i0.wp.com",
  "bookvietnamholiday.com",
  "statics.vinpearl.com"
]);

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(path, {
  method = "GET",
  body,
  token
} = {}) {
  const headers = {
    "Content-Type": "application/json"
  };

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
      "Không kết nối được tới server.",
      0
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message || "Có lỗi xảy ra.",
      response.status,
      data.details
    );
  }

  return data;
}

export function getErrorMessage(error) {
  if (Array.isArray(error.details) && error.details.length > 0) {
    return error.details.map((item) => item.message).join(" ");
  }

  return error.message || "Có lỗi xảy ra.";
}

export function resolveImageUrl(src) {
  if (!src || typeof src !== "string") {
    return "";
  }

  if (src.startsWith("/uploads/")) {
    return `${FILE_BASE_URL}${src}`;
  }

  try {
    const imageUrl = new URL(src);

    if (
      imageUrl.protocol === "https:" &&
      PROXY_HOSTS.has(imageUrl.hostname.toLowerCase())
    ) {
      return `${IMAGE_PROXY_URL}?url=${encodeURIComponent(imageUrl.href)}`;
    }
  } catch {
    return src;
  }

  return src;
}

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
      "Không kết nối được tới server.",
      0
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message || "Không tải được file lên.",
      response.status,
      data.details
    );
  }

  return data;
}
