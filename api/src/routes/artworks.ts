import express, { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateToken, optionalAuth } from '../middleware/auth';
import { supabase } from '../config/supabase';

const router = express.Router();

// Public routes
router.get('/', optionalAuth, asyncHandler(async (req: Request, res: Response) => {
  try {
    const { data } = await supabase
      .from('artworks')
      .select('id,title,category,thumbnail_url')
      .eq('status', 'active')
      .limit(24)
      .order('created_at', { ascending: false });

    res.json({ success: true, data: { items: data || [] } });
  } catch (e) {
    res.json({ success: true, data: { items: [] } });
  }
}));

router.get('/:id', optionalAuth, asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params as any;
  try {
    const { data } = await supabase
      .from('artworks')
      .select('*')
      .eq('id', id)
      .single();
    res.json({ success: true, data });
  } catch (e) {
    res.status(404).json({ success: false, error: 'Artwork not found' });
  }
}));

// Protected routes
router.use(authenticateToken);

router.post('/', asyncHandler(async (req: any, res: Response) => {
  const { title, category, description } = req.body || {};
  if (!title || !category) {
    res.status(400).json({ success: false, error: 'title/category required' });
    return;
  }
  try {
    const { data, error } = await supabase
      .from('artworks')
      .insert({
        designer_id: req.user.id,
        title,
        category,
        description,
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      })
      .select('id')
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (e) {
    res.status(503).json({ success: false, error: 'Service not ready. Configure database.' });
  }
}));

router.put('/:id', asyncHandler(async (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Artwork update placeholder',
  });
}));

router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Artwork deletion placeholder',
  });
}));

export { router as artworkRoutes };
