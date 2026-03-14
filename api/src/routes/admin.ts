import express, { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { requireAdmin, authenticateToken } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/stats', asyncHandler(async (_req: Request, res: Response) => {
  res.json({ success: true, message: 'Admin stats placeholder' });
}));

router.get('/health', asyncHandler(async (_req: Request, res: Response) => {
  res.json({ success: true, message: 'Admin health placeholder' });
}));

export { router as adminRoutes };
