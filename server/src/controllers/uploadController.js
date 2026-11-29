import fs from 'fs';

import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// Đọc vài byte đầu của file để chắc chắn đúng là ảnh JPG/PNG/WEBP
// (kiểu MIME do trình duyệt gửi có thể bị giả)
const hasImageSignature = async (filePath) => {
  const handle = await fs.promises.open(filePath, 'r');

  try {
    const buffer = Buffer.alloc(12);
    await handle.read(buffer, 0, 12, 0);

    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng = buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
    const isWebp =
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    return isJpeg || isPng || isWebp;
  } finally {
    await handle.close();
  }
};

// POST /api/uploads/recipe-image  (đăng nhập, multipart/form-data, trường "image")
export const uploadRecipeImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('Vui lòng chọn một ảnh (trường "image")');
  }

  if (!(await hasImageSignature(req.file.path))) {
    // File giả ảnh: xóa khỏi ổ đĩa rồi từ chối
    await fs.promises.unlink(req.file.path).catch(() => {});
    throw ApiError.badRequest('Nội dung file không phải ảnh JPG, PNG hoặc WEBP hợp lệ');
  }

  res.status(201).json({
    success: true,
    message: 'Tải ảnh lên thành công',
    url: `/uploads/recipes/${req.file.filename}`,
  });
});
