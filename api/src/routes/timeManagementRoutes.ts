import { Router } from 'express';
import { TimeManagementController } from '../controllers/timeManagementController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const router = Router();
const timeManagementController = new TimeManagementController();

/**
 * Time Management Routes (时间沙漏引擎)
 * 
 * These routes implement the AI-powered time management system that addresses
 * the common "拖稿-催稿" (deadline delay -催促) vicious cycle in the design industry.
 * 
 * Features:
 * - 3D timeline visualization for transparent collaboration
 * - Real-time heat index calculation based on availability, rating, demand, and efficiency
 * - AI-powered schedule recommendations with intelligent matching
 * - Conflict probability analysis and mitigation strategies
 * - Project timeline predictions with risk assessment
 */

// Get designer timeline with heat index and availability
router.get(
  '/timeline/:designerId',
  optionalAuth,
  timeManagementController.getDesignerTimeline
);

// Get optimal schedule recommendations using AI matching
router.post(
  '/recommendations',
  optionalAuth,
  timeManagementController.getOptimalSchedule
);

// Book time slot for designer
router.post(
  '/book-slot',
  authenticateToken,
  timeManagementController.bookTimeSlot
);

// Release booked time slot
router.delete(
  '/booking/:bookingId',
  authenticateToken,
  timeManagementController.releaseTimeSlot
);

// Get real-time heat index for designer
router.get(
  '/heat-index/:designerId',
  optionalAuth,
  timeManagementController.getHeatIndex
);

// Get designer availability for specific date and duration
router.get(
  '/availability/:designerId',
  optionalAuth,
  timeManagementController.getDesignerAvailability
);

// Get project timeline predictions with risk assessment
router.post(
  '/timeline-prediction',
  optionalAuth,
  timeManagementController.getTimelinePrediction
);

// Analyze conflict probability for proposed schedule
router.post(
  '/conflict-analysis',
  optionalAuth,
  timeManagementController.getConflictAnalysis
);

// Batch update heat indices for multiple designers
router.post(
  '/batch-heat-update',
  optionalAuth,
  timeManagementController.batchUpdateHeatIndices
);

export default router;
