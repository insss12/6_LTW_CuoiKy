
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const ALLOWED_HOSTS = new Set([
  "www.knuspr.de",
  "cdn.knuspr.de",
  "snapcalorie-webflow-website.s3.us-east-2.amazonaws.com",
  "images.squarespace-cdn.com",
  "images2.thanhnien.vn",
  "i0.wp.com",
  "bookvietnamholiday.com",
  "statics.vinpearl.com"
]);

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif"
]);

const MAX_SIZE = 8 * 1024 * 1024;

const isAllowed = (url) =>
  url.protocol === "https:" &&
  ALLOWED_HOSTS.has(url.hostname.toLowerCase()) &&
  (!url.port || url.port === "443") &&
  !url.username &&
  !url.password;

export const proxyImage = asyncHandler(async (req, res) => {
  const rawUrl = req.query.url;

  if (typeof rawUrl !== "string" || rawUrl.length > 2048) {
    throw ApiError.badRequest("Địa chỉ ảnh không hợp lệ");
  }

  let target;

  try {
    target = new URL(rawUrl);
  } catch {
    throw ApiError.badRequest("Địa chỉ ảnh không hợp lệ");
  }

  if (!isAllowed(target)) {
    throw ApiError.forbidden("Nguồn ảnh chưa được cho phép");
  }

  let upstream;

  for (let i = 0; i < 4; i += 1) {
    try {
      upstream = await fetch(target, {
        redirect: "manual",
        headers: {
          Accept: "image/avif,image/webp,image/png,image/*,*/*;q=0.8",
          "User-Agent": "Mozilla/5.0 BepNha/1.0",
          Referer: `${target.origin}/`
        },
        signal: AbortSignal.timeout(15000)
      });
    } catch {
      throw new ApiError(502, "Không thể kết nối nguồn ảnh");
    }

    if (![301, 302, 303, 307, 308].includes(upstream.status)) {
      break;
    }

    const location = upstream.headers.get("location");

    await upstream.body?.cancel().catch(() => {});

    if (!location) {
      throw new ApiError(502, "Nguồn ảnh chuyển hướng không hợp lệ");
    }

    try {
      target = new URL(location, target);
    } catch {
      throw new ApiError(502, "Địa chỉ chuyển hướng không hợp lệ");
    }

    if (!isAllowed(target)) {
      throw ApiError.forbidden("Nguồn chuyển hướng chưa được cho phép");
    }

    upstream = null;
  }

  if (!upstream?.ok || !upstream.body) {
    await upstream?.body?.cancel().catch(() => {});
    throw new ApiError(502, "Không tải được ảnh từ nguồn");
  }

  const contentType = (
    upstream.headers.get("content-type") || ""
  ).split(";")[0].trim().toLowerCase();

  if (!ALLOWED_TYPES.has(contentType)) {
    await upstream.body.cancel().catch(() => {});
    throw new ApiError(502, "Nguồn trả về dữ liệu không phải ảnh");
  }

  const contentLength = Number(
    upstream.headers.get("content-length") || 0
  );

  if (contentLength > MAX_SIZE) {
    await upstream.body.cancel().catch(() => {});
    throw new ApiError(413, "Ảnh vượt quá dung lượng cho phép");
  }

  const reader = upstream.body.getReader();
  const chunks = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    total += value.byteLength;

    if (total > MAX_SIZE) {
      await reader.cancel().catch(() => {});
      throw new ApiError(413, "Ảnh vượt quá dung lượng cho phép");
    }

    chunks.push(Buffer.from(value));
  }

  if (total === 0) {
    throw new ApiError(502, "Ảnh rỗng");
  }

  const image = Buffer.concat(chunks);

  res.set({
    "Content-Type": contentType,
    "Content-Length": String(image.length),
    "Cache-Control": "public, max-age=86400",
    "Cross-Origin-Resource-Policy": "cross-origin",
    "X-Content-Type-Options": "nosniff"
  });

  res.status(200).send(image);
});
