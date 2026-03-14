import { Router } from 'express';
import { StyleModelController } from '../controllers/styleModelController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();
const styleModelController = new StyleModelController();

/**
 * Style Model Routes (风格模型生成)
 * 
 * These routes implement the AI-powered style model generation system that allows
 * designers to create custom AI models trained on their artistic style, enabling
 * them to generate artwork that matches their unique aesthetic.
 * 
 * Features:
 * - Custom style model training and management
 * - AI-powered artwork generation using trained models
 * - Public style model discovery and sharing
 * - Model performance analytics and rating system
 * - Gallery management for generated artworks
 */

// Create a new style model (requires designer authentication)
router.post(
  '/',
  authenticateToken,
  styleModelController.createStyleModel
);

// Generate artwork using a style model
router.post(
  '/generate',
  authenticateToken,
  styleModelController.generateArtwork
);

// Get all style models for a designer
router.get(
  '/designer/:designerId',
  optionalAuth,
  styleModelController.getDesignerStyleModels
);

// Get public style models for discovery
router.get(
  '/discover',
  optionalAuth,
  styleModelController.getPublicStyleModels
);

// Get trending style models
router.get(
  '/trending',
  optionalAuth,
  styleModelController.getTrendingStyleModels
);

// Get single style model details
router.get(
  '/:styleModelId',
  optionalAuth,
  styleModelController.getStyleModel
);

// Update style model (requires owner authentication)
router.put(
  '/:styleModelId',
  authenticateToken,
  styleModelController.updateStyleModel
);

// Delete style model (requires owner authentication)
router.delete(
  '/:styleModelId',
  authenticateToken,
  styleModelController.deleteStyleModel
);

// Rate a style model
router.post(
  '/:styleModelId/rate',
  authenticateToken,
  styleModelController.rateStyleModel
);

// Get style model analytics (requires owner authentication)
router.get(
  '/:styleModelId/analytics',
  authenticateToken,
  styleModelController.getStyleModelAnalytics
);

// Get style model gallery
router.get(
  '/:styleModelId/gallery',
  optionalAuth,
  styleModelController.getStyleModelGallery
);

export default router;
