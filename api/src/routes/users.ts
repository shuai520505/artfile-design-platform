import express, { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All user routes require authentication
router.use(authenticateToken);

// Get current user info
router.get('/me', asyncHandler(async (req: Request, res: Response) => {
  res.json({
    success: true,
    data: (req as any).user,
    message: 'User info retrieved successfully',
  });
}));

// Get user by ID
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  // Implementation will be added later
  res.json({
    success: true,
    message: 'User routes placeholder',
  });
}));

export { router as userRoutes };
