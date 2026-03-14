import { Request, Response, NextFunction } from 'express';
import { StyleModelService } from '../services/styleModelService';
import { AppError } from '../middleware/errorHandler';
import { supabase, supabaseConfigured } from '../config/supabase';

export class StyleModelController {
  private styleModelService: StyleModelService;

  constructor() {
    this.styleModelService = new StyleModelService();
  }

  /**
   * Create a new style model
   * POST /api/style-models
   */
  createStyleModel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, description, styleTags, trainingImages, modelType, isPublic } = req.body;
      const designerId = (req as any).user?.id;

      if (!designerId) {
        return next(new AppError('Designer ID is required', 400));
      }

      if (!name || !description || !styleTags || !trainingImages || !modelType) {
        return next(new AppError('All required fields must be provided', 400));
      }

      const styleModel = await this.styleModelService.createStyleModel({
        designerId,
        name,
        description,
        styleTags,
        trainingImages,
        modelType,
        isPublic: isPublic || false
      });

      res.status(201).json({
        success: true,
        data: {
          styleModel,
          message: 'Style model created successfully and training started'
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Generate artwork using a style model
   * POST /api/style-models/generate
   */
  generateArtwork = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { prompt, styleModelId, parameters } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return next(new AppError('User ID is required', 400));
      }

      if (!prompt || !styleModelId) {
        return next(new AppError('Prompt and style model ID are required', 400));
      }

      let designerIdForGen = userId;
      try {
        if (supabaseConfigured) {
          const { data: styleModel } = await supabase
            .from('style_models')
            .select('designer_id')
            .eq('id', styleModelId)
            .single();
          if (styleModel?.designer_id) {
            designerIdForGen = styleModel.designer_id;
          }
        }
      } catch {}

      const count = Math.max(1, Math.min(10, Number(req.body.count ?? parameters?.count ?? 3)));
      const costPerImage = 10; // credits
      const totalCost = count * costPerImage;

      // Check and deduct credits
      if (supabaseConfigured) {
        // Get current balance
        const { data: creditRecord, error: fetchError } = await supabase
          .from('user_credits')
          .select('balance, id')
          .eq('user_id', userId)
          .single();

        if (fetchError && fetchError.code === 'PGRST116') {
          // No record, treat as 0 balance
          return next(new AppError('Insufficient credit balance', 402));
        }
        if (fetchError) {
          return next(new AppError(`Failed to fetch credit record: ${fetchError.message}`, 500));
        }

        const currentBalance = creditRecord.balance;
        if (currentBalance < totalCost) {
          return next(new AppError('Insufficient credit balance', 402));
        }

        // Deduct the total cost
        const newBalance = currentBalance - totalCost;
        const { data, error: updateError } = await supabase
          .from('user_credits')
          .update({
            balance: newBalance,
            updated_at: new Date().toISOString()
          })
          .eq('id', creditRecord.id)
          .select('balance')
          .single();

        if (updateError) {
          return next(new AppError(`Failed to deduct credits: ${updateError.message}`, 500));
        }

        // Record the transaction
        await supabase
          .from('credit_transactions')
          .insert({
            user_id: userId,
            amount: -totalCost, // negative for deduction
            type: 'purchase',
            description: `生成${count}张图片，消耗${totalCost}积分`,
            created_at: new Date().toISOString()
          });
      } else {
        // Mock mode: just check and deduct (not persisting)
        // We'll assume a mock balance of 1000 for demo
        const mockBalance = 1000;
        if (mockBalance < totalCost) {
          return next(new AppError('Insufficient credit balance', 402));
        }
        // No actual deduction in mock, but we can log or just proceed.
      }

      const results = [] as any[];
      for (let i = 0; i < count; i++) {
        const r = await this.styleModelService.generateArtwork({
          prompt,
          styleModelId,
          designerId: designerIdForGen,
          parameters: parameters || {}
        });
        results.push(r);
      }

      res.status(201).json({
        success: true,
        data: {
          generatedArtworks: results,
          message: 'Artwork generated successfully'
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all style models for a designer
   * GET /api/style-models/designer/:designerId
   */
  getDesignerStyleModels = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { designerId } = req.params;
      const { includePublic } = req.query;

      if (!designerId) {
        return next(new AppError('Designer ID is required', 400));
      }

      const styleModels = await this.styleModelService.getDesignerStyleModels(
        designerId,
        includePublic === 'true'
      );

      res.status(200).json({
        success: true,
        data: {
          styleModels,
          total: styleModels.length
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get public style models for discovery
   * GET /api/style-models/discover
   */
  getPublicStyleModels = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { tags, limit } = req.query;
      
      const tagsArray = tags ? (tags as string).split(',').map(tag => tag.trim()) : undefined;
      const limitNumber = limit ? parseInt(limit as string) : 20;

      const styleModels = await this.styleModelService.getPublicStyleModels(tagsArray, limitNumber);

      res.status(200).json({
        success: true,
        data: {
          styleModels,
          total: styleModels.length,
          tags: tagsArray
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get single style model details
   * GET /api/style-models/:styleModelId
   */
  getStyleModel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { styleModelId } = req.params;

      if (!styleModelId) {
        return next(new AppError('Style model ID is required', 400));
      }

      const { data: styleModel } = await supabase
        .from('style_models')
        .select('*')
        .eq('id', styleModelId)
        .single();

      if (!styleModel) {
        return next(new AppError('Style model not found', 404));
      }

      res.status(200).json({
        success: true,
        data: {
          styleModel: this.styleModelService['mapToStyleModel'](styleModel)
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update style model
   * PUT /api/style-models/:styleModelId
   */
  updateStyleModel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { styleModelId } = req.params;
      const { name, description, styleTags, isPublic } = req.body;
      const designerId = (req as any).user?.id;

      if (!designerId) {
        return next(new AppError('Designer ID is required', 400));
      }

      if (!styleModelId) {
        return next(new AppError('Style model ID is required', 400));
      }

      const updatedStyleModel = await this.styleModelService.updateStyleModel(
        styleModelId,
        designerId,
        { name, description, styleTags, isPublic }
      );

      res.status(200).json({
        success: true,
        data: {
          styleModel: updatedStyleModel,
          message: 'Style model updated successfully'
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete style model
   * DELETE /api/style-models/:styleModelId
   */
  deleteStyleModel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { styleModelId } = req.params;
      const designerId = (req as any).user?.id;

      if (!designerId) {
        return next(new AppError('Designer ID is required', 400));
      }

      if (!styleModelId) {
        return next(new AppError('Style model ID is required', 400));
      }

      await this.styleModelService.deleteStyleModel(styleModelId, designerId);

      res.status(200).json({
        success: true,
        data: {
          message: 'Style model deleted successfully'
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Rate a style model
   * POST /api/style-models/:styleModelId/rate
   */
  rateStyleModel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { styleModelId } = req.params;
      const { rating } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        return next(new AppError('User ID is required', 400));
      }

      if (!styleModelId) {
        return next(new AppError('Style model ID is required', 400));
      }

      if (rating === undefined || rating === null) {
        return next(new AppError('Rating is required', 400));
      }

      await this.styleModelService.rateStyleModel(styleModelId, rating, userId);

      res.status(200).json({
        success: true,
        data: {
          message: 'Style model rated successfully'
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get style model analytics
   * GET /api/style-models/:styleModelId/analytics
   */
  getStyleModelAnalytics = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { styleModelId } = req.params;
      const designerId = (req as any).user?.id;

      if (!designerId) {
        return next(new AppError('Designer ID is required', 400));
      }

      if (!styleModelId) {
        return next(new AppError('Style model ID is required', 400));
      }

      const analytics = await this.styleModelService.getStyleModelAnalytics(styleModelId, designerId);

      res.status(200).json({
        success: true,
        data: analytics
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get style model gallery
   * GET /api/style-models/:styleModelId/gallery
   */
  getStyleModelGallery = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { styleModelId } = req.params;
      const { limit = 20, page = 1 } = req.query;

      if (!styleModelId) {
        return next(new AppError('Style model ID is required', 400));
      }

      const limitNumber = parseInt(limit as string);
      const pageNumber = parseInt(page as string);
      const offset = (pageNumber - 1) * limitNumber;

      const { data: artworks, error, count } = await supabase
        .from('generated_artworks')
        .select('*', { count: 'exact' })
        .eq('style_model_id', styleModelId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limitNumber - 1);

      if (error) {
        throw new AppError(`Failed to fetch gallery: ${error.message}`, 500);
      }

      res.status(200).json({
        success: true,
        data: {
          artworks: artworks || [],
          pagination: {
            page: pageNumber,
            limit: limitNumber,
            total: count || 0,
            totalPages: Math.ceil((count || 0) / limitNumber)
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get trending style models
   * GET /api/style-models/trending
   */
  getTrendingStyleModels = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit = 10, timeframe = '7d' } = req.query;
      const limitNumber = parseInt(limit as string);

      // Calculate date range based on timeframe
      const now = new Date();
      let startDate: Date;
      
      switch (timeframe) {
        case '1d':
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          break;
        case '7d':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      const { data: trendingModels, error } = await supabase
        .from('style_models')
        .select('*')
        .eq('status', 'ready')
        .eq('is_public', true)
        .gte('created_at', startDate.toISOString())
        .order('usage_count', { ascending: false })
        .limit(limitNumber);

      if (error) {
        throw new AppError(`Failed to fetch trending models: ${error.message}`, 500);
      }

      res.status(200).json({
        success: true,
        data: {
          trendingModels: (trendingModels || []).map((model: any) => this.styleModelService['mapToStyleModel'](model)),
          timeframe,
          total: trendingModels?.length || 0
        }
      });
    } catch (error) {
      next(error);
    }
  };
}
