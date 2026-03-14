import { Request, Response, NextFunction } from 'express';
import { TimeManagementService } from '../services/timeManagementService';
import { AppError } from '../middleware/errorHandler';
import { supabase } from '../config/supabase';

export class TimeManagementController {
  private timeManagementService: TimeManagementService;

  constructor() {
    this.timeManagementService = new TimeManagementService();
  }

  /**
   * Get designer timeline visualization with heat index
   * GET /api/time-management/timeline/:designerId
   */
  getDesignerTimeline = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { designerId } = req.params;
      const { startDate, endDate } = req.query;

      if (!designerId) {
        return next(new AppError('Designer ID is required', 400));
      }

      const timeline = await this.timeManagementService.getDesignerTimeline(
        designerId,
        startDate as string,
        endDate as string
      );

      res.status(200).json({
        success: true,
        data: {
          timeline,
          heatIndex: timeline.heatIndex,
          availability: timeline.availability,
          recommendations: timeline.recommendations
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get optimal schedule recommendations using AI matching
   * POST /api/time-management/recommendations
   */
  getOptimalSchedule = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { 
        projectType, 
        budget, 
        deadline, 
        stylePreference, 
        complexity, 
        preferredDesignerIds 
      } = req.body;

      if (!projectType || !deadline) {
        return next(new AppError('Project type and deadline are required', 400));
      }

      const projectRequirements = {
        category: projectType,
        style: stylePreference ? [stylePreference] : [],
        deadline: new Date(deadline),
        budgetRange: { min: 0, max: Number(budget || 0) },
        estimatedDuration: complexity === 'complex' ? 12 : complexity === 'simple' ? 5 : 7,
      };

      const recommendations = await this.timeManagementService.findOptimalSchedule(projectRequirements, {});

      res.status(200).json({
        success: true,
        data: {
          recommendations,
          totalOptions: recommendations.length,
          bestMatch: recommendations[0] || null
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Book time slot for designer
   * POST /api/time-management/book-slot
   */
  bookTimeSlot = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { designerId, startTime, endTime, projectId, userId } = req.body;

      if (!designerId || !startTime || !endTime || !projectId || !userId) {
        return next(new AppError('All booking details are required', 400));
      }

      // Verify user authentication
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return next(new AppError('Authentication required', 401));
      }

      const booking = await this.timeManagementService.bookTimeSlot({
        designerId,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        projectId,
        userId
      });

      res.status(201).json({
        success: true,
        data: {
          booking,
          message: 'Time slot booked successfully',
          heatIndexUpdated: true
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Release booked time slot
   * DELETE /api/time-management/booking/:bookingId
   */
  releaseTimeSlot = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { bookingId } = req.params;
      const { reason } = req.body;

      if (!bookingId) {
        return next(new AppError('Booking ID is required', 400));
      }

      const result = await this.timeManagementService.releaseTimeSlot(bookingId, reason);

      res.status(200).json({
        success: true,
        data: {
          released: result,
          message: 'Time slot released successfully',
          heatIndexUpdated: true
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get real-time heat index updates
   * GET /api/time-management/heat-index/:designerId
   */
  getHeatIndex = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { designerId } = req.params;

      if (!designerId) {
        return next(new AppError('Designer ID is required', 400));
      }

      const heatIndex = await this.timeManagementService.getCurrentHeatIndex(designerId);

      res.status(200).json({
        success: true,
        data: {
          designerId,
          heatIndex: heatIndex.value,
          level: heatIndex.level,
          trend: heatIndex.trend,
          lastUpdated: heatIndex.lastUpdated,
          factors: heatIndex.factors
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get designer availability for time slots
   * GET /api/time-management/availability/:designerId
   */
  getDesignerAvailability = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { designerId } = req.params;
      const { date, duration } = req.query;

      if (!designerId) {
        return next(new AppError('Designer ID is required', 400));
      }

      const availability = await this.timeManagementService.getDesignerAvailability(
        designerId,
        date as string,
        parseInt(duration as string) || 60
      );

      res.status(200).json({
        success: true,
        data: {
          designerId,
          availability,
          date: date || new Date().toISOString().split('T')[0],
          duration: duration || 60
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get project timeline predictions
   * POST /api/time-management/timeline-prediction
   */
  getTimelinePrediction = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { 
        projectType, 
        complexity, 
        requirements, 
        designerId,
        revisionRounds 
      } = req.body;

      if (!projectType || !complexity || !designerId) {
        return next(new AppError('Project type, complexity, and designer ID are required', 400));
      }

      const prediction = await this.timeManagementService.predictProjectTimeline({
        projectType,
        complexity,
        requirements: requirements || '',
        designerId,
        revisionRounds: revisionRounds || 2
      });

      res.status(200).json({
        success: true,
        data: {
          prediction,
          estimatedDuration: prediction.estimatedDuration,
          confidence: prediction.confidence,
          riskFactors: prediction.riskFactors,
          recommendations: prediction.recommendations
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get conflict probability analysis
   * POST /api/time-management/conflict-analysis
   */
  getConflictAnalysis = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { 
        designerId, 
        proposedStartTime, 
        proposedEndTime,
        existingProjects 
      } = req.body;

      if (!designerId || !proposedStartTime || !proposedEndTime) {
        return next(new AppError('Designer ID and proposed time range are required', 400));
      }

      const analysis = await this.timeManagementService.analyzeConflictProbability({
        designerId,
        proposedStartTime: new Date(proposedStartTime),
        proposedEndTime: new Date(proposedEndTime),
        existingProjects: existingProjects || []
      });

      res.status(200).json({
        success: true,
        data: {
          analysis,
          conflictProbability: analysis.conflictProbability,
          riskLevel: analysis.riskLevel,
          suggestedAlternatives: analysis.suggestedAlternatives,
          mitigationStrategies: analysis.mitigationStrategies
        }
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Batch update multiple designer heat indices
   * POST /api/time-management/batch-heat-update
   */
  batchUpdateHeatIndices = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { designerIds } = req.body;

      if (!designerIds || !Array.isArray(designerIds)) {
        return next(new AppError('Designer IDs array is required', 400));
      }

      const results = await Promise.all(
        designerIds.map(designerId => 
          this.timeManagementService.getCurrentHeatIndex(designerId)
        )
      );

      const heatIndexMap = designerIds.reduce((acc, designerId, index) => {
        acc[designerId] = results[index];
        return acc;
      }, {} as Record<string, any>);

      res.status(200).json({
        success: true,
        data: {
          heatIndices: heatIndexMap,
          updatedCount: designerIds.length,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      next(error);
    }
  };
}
