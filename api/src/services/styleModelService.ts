import { supabase, supabaseConfigured } from '../config/supabase';
import fs from 'fs';
import path from 'path';
import { AppError } from '../middleware/errorHandler';
import { config } from '../config';

export interface StyleModel {
  id: string;
  designerId: string;
  name: string;
  description: string;
  styleTags: string[];
  trainingImages: string[];
  modelUrl?: string;
  modelType: 'stable_diffusion' | 'midjourney' | 'dalle' | 'custom';
  status: 'training' | 'ready' | 'failed' | 'updating';
  accuracy: number;
  usageCount: number;
  rating: number;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface StyleGenerationRequest {
  prompt: string;
  styleModelId: string;
  designerId: string;
  parameters: {
    steps?: number;
    guidanceScale?: number;
    seed?: number;
    width?: number;
    height?: number;
    negativePrompt?: string;
  };
}

export interface GeneratedArtwork {
  id: string;
  url: string;
  prompt: string;
  styleModelId: string;
  parameters: any;
  generationTime: number;
  qualityScore: number;
}

export class StyleModelService {
  private static mem = {
    models: [] as StyleModel[],
  };

  private static memFile = path.join(__dirname, '../../tmp/style_models.json');

  constructor() {
    if (!supabaseConfigured) {
      try {
        const dir = path.dirname(StyleModelService.memFile);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        if (fs.existsSync(StyleModelService.memFile)) {
          const raw = fs.readFileSync(StyleModelService.memFile, 'utf8');
          const parsed = JSON.parse(raw || '[]');
          StyleModelService.mem.models = (parsed || []).map((m: any) => ({
            ...m,
            createdAt: new Date(m.createdAt),
            updatedAt: new Date(m.updatedAt),
          }));
        }
      } catch {}
    }
  }

  private saveMem() {
    try {
      const payload = StyleModelService.mem.models.map(m => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
        updatedAt: m.updatedAt.toISOString(),
      }));
      fs.writeFileSync(StyleModelService.memFile, JSON.stringify(payload, null, 2), 'utf8');
    } catch {}
  }
  /**
   * Create a new style model for a designer
   */
  async createStyleModel(data: {
    designerId: string;
    name: string;
    description: string;
    styleTags: string[];
    trainingImages: string[];
    modelType: StyleModel['modelType'];
    isPublic?: boolean;
  }): Promise<StyleModel> {
    try {
      if (!supabaseConfigured || config.nodeEnv === 'development') {
        const id = (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
        const now = new Date();
        const model: StyleModel = {
          id,
          designerId: data.designerId,
          name: data.name,
          description: data.description,
          styleTags: data.styleTags,
          trainingImages: data.trainingImages,
          modelUrl: undefined,
          modelType: data.modelType,
          status: 'training',
          accuracy: 0,
          usageCount: 0,
          rating: 0,
          isPublic: !!data.isPublic,
          createdAt: now,
          updatedAt: now,
        };
        StyleModelService.mem.models.unshift(model);
        this.saveMem();
        this.startTrainingProcess(id, data.trainingImages, data.modelType);
        return model;
      }

      const { data: designer, error: designerError } = await supabase
        .from('designer_profiles')
        .select('id')
        .eq('id', data.designerId)
        .single();

      if (designerError || !designer) {
        throw new AppError('Designer not found', 404);
      }

      const { data: styleModel, error } = await supabase
        .from('style_models')
        .insert({
          designer_id: data.designerId,
          name: data.name,
          description: data.description,
          style_tags: data.styleTags,
          training_images: data.trainingImages,
          model_type: data.modelType,
          status: 'training',
          accuracy: 0,
          usage_count: 0,
          rating: 0,
          is_public: data.isPublic || false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        throw new AppError(`Failed to create style model: ${error.message}`, 500);
      }

      this.startTrainingProcess(styleModel.id, data.trainingImages, data.modelType);
      return this.mapToStyleModel(styleModel);
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create style model', 500);
    }
  }

  /**
   * Generate artwork using a trained style model
   */
  async generateArtwork(request: StyleGenerationRequest): Promise<GeneratedArtwork> {
    try {
      if (!supabaseConfigured) {
        let m = StyleModelService.mem.models.find(x => x.id === request.styleModelId);
        if (!m) m = StyleModelService.mem.models.find(x => x.name === (request.styleModelId as any));
        if (m && m.status !== 'ready') throw new AppError('Style model is not ready for generation', 400);
        const startTime = Date.now();
        const generatedArtwork = await this.callAIGenerationService(request);
        const generationTime = Date.now() - startTime;
        if (m) {
          // Update mem usage/rating
          m.usageCount = (m.usageCount || 0) + 1;
          m.rating = Math.round(((m.rating || 0) * (m.usageCount - 1) + generatedArtwork.qualityScore) / m.usageCount * 100) / 100;
          m.updatedAt = new Date();
          this.saveMem();
        }
        return {
          id: globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2),
          url: generatedArtwork.url,
          prompt: request.prompt,
          styleModelId: m?.id || request.styleModelId,
          parameters: request.parameters,
          generationTime,
          qualityScore: generatedArtwork.qualityScore,
        };
      }

      const { data: styleModel, error: modelError } = await supabase
        .from('style_models')
        .select('*')
        .eq('id', request.styleModelId)
        .eq('designer_id', request.designerId)
        .single();

      if (modelError || !styleModel) {
        throw new AppError('Style model not found', 404);
      }

      if (styleModel.status !== 'ready') {
        throw new AppError('Style model is not ready for generation', 400);
      }

      // Generate artwork using AI service (mock implementation)
      const startTime = Date.now();
      const generatedArtwork = await this.callAIGenerationService(request);
      const generationTime = Date.now() - startTime;

      // Save generated artwork
      const { data: artwork, error } = await supabase
        .from('generated_artworks')
        .insert({
          style_model_id: request.styleModelId,
          designer_id: request.designerId,
          prompt: request.prompt,
          url: generatedArtwork.url,
          parameters: request.parameters,
          generation_time: generationTime,
          quality_score: generatedArtwork.qualityScore,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        throw new AppError(`Failed to save generated artwork: ${error.message}`, 500);
      }

      // Update usage count and rating
      await this.updateStyleModelUsage(request.styleModelId, generationTime, generatedArtwork.qualityScore);

      return {
        id: artwork.id,
        url: artwork.url,
        prompt: artwork.prompt,
        styleModelId: artwork.style_model_id,
        parameters: artwork.parameters,
        generationTime: artwork.generation_time,
        qualityScore: artwork.quality_score
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to generate artwork', 500);
    }
  }

  /**
   * Get all style models for a designer
   */
  async getDesignerStyleModels(designerId: string, includePublic = false): Promise<StyleModel[]> {
    try {
      if (!supabaseConfigured) {
        const list = StyleModelService.mem.models.filter(m => m.designerId === designerId || (includePublic && m.isPublic));
        return list.sort((a,b)=> (b.createdAt.getTime() - a.createdAt.getTime()));
      }

      let query = supabase
        .from('style_models')
        .select('*')
        .eq('designer_id', designerId);

      if (includePublic) {
        query = query.or(`designer_id.eq.${designerId},is_public.eq.true`);
      }

      const { data: styleModels, error } = await query
        .order('created_at', { ascending: false });

      if (error) {
        throw new AppError(`Failed to fetch style models: ${error.message}`, 500);
      }

      return (styleModels || []).map((model: any) => this.mapToStyleModel(model));
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch style models', 500);
    }
  }

  /**
   * Get public style models for discovery
   */
  async getPublicStyleModels(tags?: string[], limit = 20): Promise<StyleModel[]> {
    try {
      if (!supabaseConfigured) {
        let list = StyleModelService.mem.models.filter(m => m.isPublic && m.status === 'ready');
        if (tags && tags.length > 0) {
          list = list.filter(m => tags!.every(t => m.styleTags.includes(t)));
        }
        return list.sort((a,b)=> (b.rating - a.rating)).slice(0, limit);
      }

      let query = supabase
        .from('style_models')
        .select('*')
        .eq('is_public', true)
        .eq('status', 'ready')
        .order('rating', { ascending: false })
        .limit(limit);

      if (tags && tags.length > 0) {
        query = query.contains('style_tags', tags);
      }

      const { data: styleModels, error } = await query;

      if (error) {
        throw new AppError(`Failed to fetch public style models: ${error.message}`, 500);
      }

      return (styleModels || []).map((model: any) => this.mapToStyleModel(model));
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch public style models', 500);
    }
  }

  /**
   * Update style model
   */
  async updateStyleModel(
    styleModelId: string,
    designerId: string,
    updates: Partial<{
      name: string;
      description: string;
      styleTags: string[];
      isPublic: boolean;
    }>
  ): Promise<StyleModel> {
    try {
      const { data: styleModel, error } = await supabase
        .from('style_models')
        .update({
          ...updates,
          style_tags: updates.styleTags,
          updated_at: new Date().toISOString()
        })
        .eq('id', styleModelId)
        .eq('designer_id', designerId)
        .select()
        .single();

      if (error) {
        throw new AppError(`Failed to update style model: ${error.message}`, 500);
      }

      return this.mapToStyleModel(styleModel);
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update style model', 500);
    }
  }

  /**
   * Delete style model
   */
  async deleteStyleModel(styleModelId: string, designerId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('style_models')
        .delete()
        .eq('id', styleModelId)
        .eq('designer_id', designerId);

      if (error) {
        throw new AppError(`Failed to delete style model: ${error.message}`, 500);
      }
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete style model', 500);
    }
  }

  /**
   * Rate a style model
   */
  async rateStyleModel(styleModelId: string, rating: number, userId: string): Promise<void> {
    try {
      if (rating < 1 || rating > 5) {
        throw new AppError('Rating must be between 1 and 5', 400);
      }

      // Check if user has already rated
      const { data: existingRating } = await supabase
        .from('style_model_ratings')
        .select('id')
        .eq('style_model_id', styleModelId)
        .eq('user_id', userId)
        .single();

      if (existingRating) {
        // Update existing rating
        await supabase
          .from('style_model_ratings')
          .update({ rating, updated_at: new Date().toISOString() })
          .eq('id', existingRating.id);
      } else {
        // Create new rating
        await supabase
          .from('style_model_ratings')
          .insert({
            style_model_id: styleModelId,
            user_id: userId,
            rating,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
      }

      // Update average rating
      await this.updateStyleModelAverageRating(styleModelId);
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to rate style model', 500);
    }
  }

  /**
   * Get style model analytics
   */
  async getStyleModelAnalytics(styleModelId: string, designerId: string): Promise<any> {
    try {
      if (!supabaseConfigured) {
        let m = StyleModelService.mem.models.find(x => x.id === styleModelId || x.name === (styleModelId as any));
        if (!m || (m.designerId !== designerId && !m.isPublic)) throw new AppError('Style model not found', 404);
        return {
          styleModel: m,
          analytics: {
            totalGenerations: m.usageCount || 0,
            averageGenerationTime: 0,
            averageQualityScore: m.rating || 0,
            ratingDistribution: { 1:0,2:0,3:0,4:0,5: Math.round((m.rating||0)) },
            recentGenerations: []
          }
        };
      }

      const { data: styleModel } = await supabase
        .from('style_models')
        .select('*')
        .eq('id', styleModelId)
        .eq('designer_id', designerId)
        .single();

      if (!styleModel) {
        throw new AppError('Style model not found', 404);
      }

      const { count: totalGenerations } = await supabase
        .from('generated_artworks')
        .select('*', { count: 'exact', head: true })
        .eq('style_model_id', styleModelId);

      const { data: ratings } = await supabase
        .from('style_model_ratings')
        .select('rating')
        .eq('style_model_id', styleModelId);

      const ratingDistribution = this.calculateRatingDistribution(ratings || []);

      const { data: recentGenerations } = await supabase
        .from('generated_artworks')
        .select('*')
        .eq('style_model_id', styleModelId)
        .order('created_at', { ascending: false })
        .limit(10);

      return {
        styleModel: this.mapToStyleModel(styleModel),
        analytics: {
          totalGenerations: totalGenerations || 0,
          averageGenerationTime: this.calculateAverageGenerationTime(recentGenerations || []),
          averageQualityScore: this.calculateAverageQualityScore(recentGenerations || []),
          ratingDistribution,
          recentGenerations: recentGenerations || []
        }
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to get style model analytics', 500);
    }
  }

  // Private helper methods

  private async startTrainingProcess(styleModelId: string, trainingImages: string[], modelType: string): Promise<void> {
    try {
      console.log(`Starting training for style model ${styleModelId} with ${trainingImages.length} images`);
      setTimeout(async () => {
        try {
          const accuracy = 0.75 + Math.random() * 0.2;
          if (!supabaseConfigured) {
            const m = StyleModelService.mem.models.find(x => x.id === styleModelId);
            if (m) {
              m.status = 'ready';
              m.accuracy = Math.round(accuracy * 100) / 100;
              m.updatedAt = new Date();
            }
            this.saveMem();
            console.log(`Style model ${styleModelId} training completed with ${accuracy * 100}% accuracy`);
            return;
          }
          await supabase
            .from('style_models')
            .update({
              status: 'ready',
              accuracy: Math.round(accuracy * 100) / 100,
              updated_at: new Date().toISOString()
            })
            .eq('id', styleModelId);
          console.log(`Style model ${styleModelId} training completed with ${accuracy * 100}% accuracy`);
        } catch (error) {
          console.error(`Training failed for style model ${styleModelId}:`, error);
          if (!supabaseConfigured) {
            const m = StyleModelService.mem.models.find(x => x.id === styleModelId);
            if (m) {
              m.status = 'failed';
              m.updatedAt = new Date();
            }
            this.saveMem();
            return;
          }
          await supabase
            .from('style_models')
            .update({
              status: 'failed',
              updated_at: new Date().toISOString()
            })
            .eq('id', styleModelId);
        }
      }, 5000);
    } catch (error) {
      console.error('Failed to start training process:', error);
    }
  }

  private async callAIGenerationService(request: StyleGenerationRequest): Promise<any> {
    const mockGenerationTime = 5000 + Math.random() * 10000;
    const mockQualityScore = 0.7 + Math.random() * 0.3;

    const basePrompt = (request.prompt || '').trim();
    let styleTags: string[] = [];
    if (!supabaseConfigured) {
      let m = StyleModelService.mem.models.find(x => x.id === request.styleModelId);
      if (!m) m = StyleModelService.mem.models.find(x => x.name === (request.styleModelId as any));
      if (m && Array.isArray(m.styleTags)) styleTags = m.styleTags;
    }

    const segments = basePrompt.split(/[,，。；;\n]+/).map(s => s.trim()).filter(Boolean);
    const tokens = segments.flatMap(s => s.split(/\s+/)).filter(Boolean);
    const freq: Record<string, number> = {};
    for (const t of tokens) freq[t] = (freq[t] || 0) + 1;
    const steps = request.parameters?.steps ?? 25;
    const guidance = request.parameters?.guidanceScale ?? 7.5;
    const topK = Math.max(2, Math.min(6, Math.round(steps/10)));
    const boostW = Math.max(1.1, Math.min(1.8, 1.0 + (guidance - 7.5) / 8));
    const sorted = Object.entries(freq).sort((a,b)=> (b[1] - a[1]) || (b[0].length - a[0].length)).slice(0, topK).map(([k])=>k);
    const boosted = sorted.map(k => `(${k}:${boostW.toFixed(2)})`).join(' ');
    const styleBoost = styleTags.slice(0, 5).map(t => `(${t}:${Math.max(1.1, Math.min(1.6, 1.0 + (guidance - 7.5)/12)).toFixed(2)})`).join(' ');
    let seed = request.parameters?.seed ?? Math.floor(Math.random() * 1000000000);
    const finalPrompt = [basePrompt, boosted, styleBoost, `v_${steps}_${guidance}_${seed}`].filter(Boolean).join(' ').trim();

    const negative = (request.parameters?.negativePrompt || '').trim();
    const width = request.parameters?.width ?? undefined;
    const height = request.parameters?.height ?? undefined;
    const sizeParam = width && height ? `${width}x${height}` : 'square_hd';

    await new Promise(resolve => setTimeout(resolve, 2000));

    const qs = new URLSearchParams();
    qs.set('prompt', finalPrompt);
    if (negative) qs.set('negative_prompt', negative);
    qs.set('image_size', sizeParam);
    qs.set('steps', String(steps));
    qs.set('guidance', String(guidance));
    qs.set('seed', String(seed));

    return {
      url: `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?${qs.toString()}`,
      qualityScore: Math.round(mockQualityScore * 100) / 100,
      generationTime: mockGenerationTime
    };
  }

  private async updateStyleModelUsage(styleModelId: string, generationTime: number, qualityScore: number): Promise<void> {
    try {
      if (!supabaseConfigured) {
        const m = StyleModelService.mem.models.find(x => x.id === styleModelId);
        if (m) {
          m.usageCount = (m.usageCount || 0) + 1;
          m.rating = Math.round((((m.rating || 0) * (m.usageCount - 1)) + qualityScore) / m.usageCount * 100) / 100;
          m.updatedAt = new Date();
          this.saveMem();
        }
        return;
      }

      const { data: styleModel } = await supabase
        .from('style_models')
        .select('usage_count, rating')
        .eq('id', styleModelId)
        .single();

      if (styleModel) {
        const newUsageCount = styleModel.usage_count + 1;
        const newRating = ((styleModel.rating * styleModel.usage_count) + qualityScore) / newUsageCount;

        await supabase
          .from('style_models')
          .update({
            usage_count: newUsageCount,
            rating: Math.round(newRating * 100) / 100,
            updated_at: new Date().toISOString()
          })
          .eq('id', styleModelId);
      }
    } catch (error) {
      console.error('Failed to update style model usage:', error);
    }
  }

  private async updateStyleModelAverageRating(styleModelId: string): Promise<void> {
    try {
      const { data: ratings } = await supabase
        .from('style_model_ratings')
        .select('rating')
        .eq('style_model_id', styleModelId);

      if (ratings && ratings.length > 0) {
        const averageRating = (ratings as any[]).reduce((sum: number, r: any) => sum + r.rating, 0) / ratings.length;
        
        await supabase
          .from('style_models')
          .update({
            rating: Math.round(averageRating * 100) / 100,
            updated_at: new Date().toISOString()
          })
          .eq('id', styleModelId);
      }
    } catch (error) {
      console.error('Failed to update style model average rating:', error);
    }
  }

  private calculateRatingDistribution(ratings: any[]): any {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ratings.forEach(rating => {
      distribution[rating.rating as keyof typeof distribution]++;
    });
    return distribution;
  }

  private calculateAverageGenerationTime(generations: any[]): number {
    if (generations.length === 0) return 0;
    const totalTime = generations.reduce((sum, g) => sum + g.generation_time, 0);
    return Math.round((totalTime / generations.length) / 1000 * 100) / 100; // Convert to seconds
  }

  private calculateAverageQualityScore(generations: any[]): number {
    if (generations.length === 0) return 0;
    const totalScore = generations.reduce((sum, g) => sum + g.quality_score, 0);
    return Math.round((totalScore / generations.length) * 100) / 100;
  }

  private mapToStyleModel(data: any): StyleModel {
    return {
      id: data.id,
      designerId: data.designer_id,
      name: data.name,
      description: data.description,
      styleTags: data.style_tags || [],
      trainingImages: data.training_images || [],
      modelUrl: data.model_url,
      modelType: data.model_type,
      status: data.status,
      accuracy: data.accuracy,
      usageCount: data.usage_count,
      rating: data.rating,
      isPublic: data.is_public,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at)
    };
  }
}
