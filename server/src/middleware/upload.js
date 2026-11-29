import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import multer from 'multer';

import ApiError from '../utils/ApiError.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

// Thư mục gốc chứa file người dùng tải lên: server/uploads
export const UPLOAD_ROOT = path.resolve(currentDir, '../../uploads');
const RECIPE_DIR = path.join(UPLOAD_ROOT, 'recipes');

fs.mkdirSync(RECIPE_DIR, { recursive: true });

export const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

// Chỉ nhận 3 định dạng ảnh phổ biến; đuôi file do server tự đặt, không tin tên file người dùng gửi
const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, RECIPE_DIR),
  filename: (req, file, cb) => {
    const unique = crypto.randomBytes(8).toString('hex');
    cb(null, `${Date.now()}-${unique}${EXTENSIONS[file.mimetype]}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!EXTENSIONS[file.mimetype]) {
    return cb(ApiError.badRequest('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP'));
  }

  return cb(null, true);
};

// Nhận đúng 1 file ở trường "image", tối đa 2MB
export const uploadSingleImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_IMAGE_SIZE, files: 1 },
}).single('image');
