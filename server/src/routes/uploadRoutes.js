import { Router } from 'express';

import { uploadRecipeImage } from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import { uploadSingleImage } from '../middleware/upload.js';

const router = Router();

// protect đứng trước để người chưa đăng nhập không ghi được file lên server
router.post('/recipe-image', protect, uploadSingleImage, uploadRecipeImage);

export default router;
