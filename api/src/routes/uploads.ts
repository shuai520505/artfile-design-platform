import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import Jimp from 'jimp';
import { asyncHandler } from '../middleware/errorHandler';
import {
  authenticateToken,
} from '../middleware/auth';

const router = express.Router();

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '_');
    cb(null, `${base}_${timestamp}${ext}`);
  },
});

const upload = multer({ storage });

// Upload image and generate a watermarked preview
router.post('/image', authenticateToken, upload.single('file'), asyncHandler(async (req: any, res: express.Response) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file uploaded' });
  }

  const filePath = req.file.path;
  const watermarkPath = path.join(uploadDir, `wm_${req.file.filename}`);

  try {
    const image = await Jimp.read(filePath);
    const watermarkText = '画档Artfile PREVIEW';
    const font = await Jimp.loadFont(Jimp.FONT_SANS_16_WHITE);

    image.opacity(0.96);
    image.print(font, 10, 10, watermarkText);
    image.quality(85);
    await image.writeAsync(watermarkPath);

    const publicUrl = `/uploads/${req.file.filename}`;
    const wmPublicUrl = `/uploads/${path.basename(watermarkPath)}`;

    res.status(201).json({
      success: true,
      data: {
        file_url: publicUrl,
        watermark_url: wmPublicUrl,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
      message: 'File uploaded successfully',
    });
    return;
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, error: 'Failed to process image' });
    return;
  }
}));

export { router as uploadRoutes };
