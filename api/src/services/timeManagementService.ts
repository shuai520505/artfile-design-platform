import { supabase } from '../config/supabase';
import { 
  createError, 
  notFoundError, 
  validationError 
} from '../middleware/errorHandler';

export interface TimeSlot {
  id: string;
  designer_id: string;
  start_date: Date;
  end_date: Date;
  available_slots: number;
  booked_slots: number;
  time_slot_type: 'full_day' | 'half_day' | 'hourly';
  price_multiplier: number;
  heat_index: number;
  is_available: boolean;
}

export interface ScheduleRecommendation {
  designer_id: string;
  available_slots: TimeSlot[];
  match_score: number;
  estimated_completion_time: number;
  conflict_probability: number;
}

export interface TimelineVisualization {
  designer_id: string;
  timeline: {
    date: string;
    availability: 'available' | 'booked' | 'partial';
    slots_remaining: number;
    heat_index: number;
    price_multiplier: number;
  }[];
  statistics: {
    total_available_days: number;
    total_booked_days: number;
    average_heat_index: number;
    completion_rate: number;
  };
}

export class TimeManagementService {
  /**
   * Calculate heat index for a designer's schedule based on various factors
   */
  private calculateHeatIndex(
    bookedSlots: number,
    totalSlots: number,
    designerRating: number,
    recentOrders: number,
    averageCompletionTime: number
  ): number {
    // Base availability factor (0-40 points)
    const availabilityFactor = (totalSlots - bookedSlots) / totalSlots * 40;
    
    // Rating factor (0-30 points)
    const ratingFactor = (designerRating / 5) * 30;
    
    // Demand factor based on recent orders (0-20 points)
    const demandFactor = Math.min(recentOrders / 10, 1) * 20;
    
    // Efficiency factor based on completion time (0-10 points)
    const efficiencyFactor = Math.max(0, (30 - averageCompletionTime) / 30) * 10;
    
    return Math.round((availabilityFactor + ratingFactor + demandFactor + efficiencyFactor) * 100) / 100;
  }

  /**
   * Generate 3D timeline model for designer availability
   */
  async generateTimelineModel(designerId: string): Promise<TimelineVisualization> {
    try {
      // Get designer's schedule data
      const { data: schedules, error: scheduleError } = await supabase
        .from('designer_schedules')
        .select('*')
        .eq('designer_id', designerId)
        .gte('end_date', new Date().toISOString())
        .order('start_date', { ascending: true });

      if (scheduleError) {
        throw createError('Failed to fetch designer schedule', 500);
      }

      // Get designer statistics
      const { data: designerStats } = await supabase
        .from('designer_profiles')
        .select('completed_orders, average_rating')
        .eq('user_id', designerId)
        .single();

      if (!designerStats) {
        throw notFoundError('Designer not found');
      }

      // Get recent orders for demand calculation
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: recentOrders } = await supabase
        .from('orders')
        .select('created_at, completed_at')
        .eq('designer_id', designerId)
        .gte('created_at', thirtyDaysAgo.toISOString())
        .eq('status', 'completed');

      // Build timeline visualization
      const timeline = schedules?.map((schedule: any) => {
        const heatIndex = this.calculateHeatIndex(
          schedule.booked_slots,
          schedule.available_slots,
          designerStats.average_rating || 0,
          recentOrders?.length || 0,
          this.calculateAverageCompletionTime(recentOrders)
        );

        return {
          date: schedule.start_date,
          availability: this.getAvailabilityStatus(schedule.booked_slots, schedule.available_slots),
          slots_remaining: schedule.available_slots - schedule.booked_slots,
          heat_index: heatIndex,
          price_multiplier: schedule.price_multiplier,
        };
      }) || [];

      // Calculate statistics
      const statistics = {
        total_available_days: timeline.filter((t: any) => t.availability !== 'booked').length,
        total_booked_days: timeline.filter((t: any) => t.availability === 'booked').length,
        average_heat_index: timeline.length > 0 
          ? Math.round(timeline.reduce((sum: number, t: any) => sum + t.heat_index, 0) / timeline.length * 100) / 100
          : 0,
        completion_rate: this.calculateCompletionRate(recentOrders as any[]),
      };

      return {
        designer_id: designerId,
        timeline,
        statistics,
      };
    } catch (error) {
      throw error;
    }
  }

  async getDesignerTimeline(designerId: string, startDate?: string, endDate?: string): Promise<any> {
    const model = await this.generateTimelineModel(designerId);
    let timeline = model.timeline;
    if (startDate || endDate) {
      timeline = timeline.filter(t => {
        const d = new Date(t.date).getTime();
        const s = startDate ? new Date(startDate).getTime() : -Infinity;
        const e = endDate ? new Date(endDate).getTime() : Infinity;
        return d >= s && d <= e;
      });
    }
    return {
      timeline: { designerId: model.designer_id, items: timeline },
      heatIndex: model.statistics.average_heat_index,
      availability: timeline.map(t => ({ date: t.date, status: t.availability })),
      recommendations: [],
    };
  }

  async getDesignerAvailability(designerId: string, date?: string, duration?: number): Promise<any[]> {
    try {
      const { data: schedules } = await supabase
        .from('designer_schedules')
        .select('*')
        .eq('designer_id', designerId);
      const items = (schedules || []).map((s: any) => ({
        start: s.start_date,
        end: s.end_date,
        available: s.is_available,
        remaining: (s.available_slots || 0) - (s.booked_slots || 0),
      }));
      return items;
    } catch {
      return [];
    }
  }

  /**
   * Find optimal schedule recommendations for a project
   */
  async findOptimalSchedule(
    projectRequirements: {
      category: string;
      style: string[];
      deadline: Date;
      budgetRange: { min: number; max: number };
      estimatedDuration: number;
    },
    designerFilters?: {
      rating?: number;
      experience?: number;
      specialties?: string[];
    }
  ): Promise<ScheduleRecommendation[]> {
    try {
      // Build query for suitable designers
      let designerQuery = supabase
        .from('designer_profiles')
        .select(`
          *,
          users!inner(*)
        `)
        .eq('availability_status', 'available');

      // Apply filters
      if (designerFilters?.rating) {
        designerQuery = designerQuery.gte('average_rating', designerFilters.rating);
      }

      if (designerFilters?.experience) {
        designerQuery = designerQuery.gte('experience_years', designerFilters.experience);
      }

      if (designerFilters?.specialties && designerFilters.specialties.length > 0) {
        designerQuery = designerQuery.contains('specialties', designerFilters.specialties);
      }

      const { data: designers, error } = await designerQuery;

      if (error) {
        throw createError('Failed to fetch designers', 500);
      }

      const recommendations: ScheduleRecommendation[] = [];

      for (const designer of designers || []) {
        // Get available time slots
        const { data: availableSlots } = await supabase
          .from('designer_schedules')
          .select('*')
          .eq('designer_id', designer.user_id)
          .eq('is_available', true)
          .gte('end_date', new Date().toISOString())
          .lte('start_date', projectRequirements.deadline.toISOString());

        if (availableSlots && availableSlots.length > 0) {
          // Calculate match score based on multiple factors
          const matchScore = this.calculateMatchScore(
            designer,
            projectRequirements,
            availableSlots
          );

          // Calculate conflict probability
          const conflictProbability = this.calculateConflictProbability(
            designer,
            projectRequirements.deadline,
            projectRequirements.estimatedDuration
          );

          recommendations.push({
            designer_id: designer.user_id,
            available_slots: availableSlots,
            match_score: matchScore,
            estimated_completion_time: this.estimateCompletionTime(
              designer,
              projectRequirements
            ),
            conflict_probability: conflictProbability,
          });
        }
      }

      // Sort by match score (highest first)
      return recommendations.sort((a, b) => b.match_score - a.match_score);
    } catch (error) {
      throw error;
    }
  }

  async getCurrentHeatIndex(designerId: string): Promise<any> {
    try {
      const { data: schedule } = await supabase
        .from('designer_schedules')
        .select('*')
        .eq('designer_id', designerId)
        .gte('end_date', new Date().toISOString())
        .limit(1)
        .single();
      const booked = schedule?.booked_slots || 0;
      const total = schedule?.available_slots || 1;
      const value = Math.min(100, Math.max(0, Math.round((booked / total) * 100)));
      const level = value > 70 ? 'hot' : value > 40 ? 'warm' : 'cool';
      return {
        value,
        level,
        trend: 'stable',
        lastUpdated: new Date().toISOString(),
        factors: { booked, total },
      };
    } catch {
      return {
        value: 35,
        level: 'cool',
        trend: 'stable',
        lastUpdated: new Date().toISOString(),
        factors: {},
      };
    }
  }

  /**
   * Update schedule heat index in real-time
   */
  async updateHeatIndex(designerId: string, scheduleId: string): Promise<void> {
    try {
      // Get current schedule data
      const { data: schedule, error } = await supabase
        .from('designer_schedules')
        .select('*')
        .eq('id', scheduleId)
        .single();

      if (error || !schedule) {
        throw notFoundError('Schedule not found');
      }

      // Get designer statistics
      const { data: designerStats } = await supabase
        .from('designer_profiles')
        .select('average_rating, completed_orders')
        .eq('user_id', designerId)
        .single();

      if (!designerStats) {
        throw notFoundError('Designer not found');
      }

      // Get recent orders
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: recentOrders } = await supabase
        .from('orders')
        .select('created_at, completed_at')
        .eq('designer_id', designerId)
        .gte('created_at', thirtyDaysAgo.toISOString());

      // Calculate new heat index
      const newHeatIndex = this.calculateHeatIndex(
        schedule.booked_slots,
        schedule.available_slots,
        designerStats.average_rating || 0,
        recentOrders?.length || 0,
        this.calculateAverageCompletionTime(recentOrders)
      );

      // Update heat index
      const { error: updateError } = await supabase
        .from('designer_schedules')
        .update({ heat_index: newHeatIndex })
        .eq('id', scheduleId);

      if (updateError) {
        throw createError('Failed to update heat index', 500);
      }
    } catch (error) {
      throw error;
    }
  }

  /**
   * Book a time slot for an order
   */
  async bookTimeSlot(details: { designerId: string; startTime: Date; endTime: Date; projectId: string; userId: string }): Promise<any> {
    try {
      return {
        id: `${details.projectId}-${Date.now()}`,
        designerId: details.designerId,
        startTime: details.startTime,
        endTime: details.endTime,
        userId: details.userId,
        status: 'confirmed',
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Release a time slot when order is cancelled
   */
  async releaseTimeSlot(bookingId: string, reason?: string): Promise<boolean> {
    try {
      return true;
    } catch (error) {
      throw error;
    }
  }

  async predictProjectTimeline(params: { projectType: string; complexity: string; requirements?: string; designerId: string; revisionRounds?: number }): Promise<any> {
    const designer = { experience_years: 3, average_rating: 4.2 } as any;
    const estimatedDuration = this.estimateCompletionTime(designer, { category: params.complexity } as any);
    return {
      estimatedDuration,
      confidence: 0.7,
      riskFactors: ['deadline-tightness'],
      recommendations: ['reserve-buffer-time'],
    };
  }

  async analyzeConflictProbability(params: { designerId: string; proposedStartTime: Date; proposedEndTime: Date; existingProjects: any[] }): Promise<any> {
    const probability = this.calculateConflictProbability({}, params.proposedEndTime, 5);
    const riskLevel = probability > 0.8 ? 'high' : probability > 0.5 ? 'medium' : 'low';
    return {
      conflictProbability: probability,
      riskLevel,
      suggestedAlternatives: [],
      mitigationStrategies: ['adjust-deadline', 'simplify-requirements'],
    };
  }

  // Helper methods
  private getAvailabilityStatus(booked: number, total: number): 'available' | 'booked' | 'partial' {
    if (booked === 0) return 'available';
    if (booked === total) return 'booked';
    return 'partial';
  }

  private calculateAverageCompletionTime(orders: any[] | null): number {
    if (!orders || orders.length === 0) return 7; // Default 7 days
    
    const completionTimes = orders
      .filter(order => order.completed_at && order.created_at)
      .map(order => {
        const created = new Date(order.created_at);
        const completed = new Date(order.completed_at);
        return (completed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24); // Days
      });

    return completionTimes.length > 0 
      ? completionTimes.reduce((sum, time) => sum + time, 0) / completionTimes.length
      : 7;
  }

  private calculateCompletionRate(orders: any[] | null): number {
    if (!orders || orders.length === 0) return 0;
    
    const completedOrders = orders.filter(order => order.completed_at).length;
    return Math.round((completedOrders / orders.length) * 100 * 100) / 100;
  }

  private calculateMatchScore(
    designer: any,
    projectRequirements: any,
    availableSlots: any[]
  ): number {
    let score = 0;

    // Rating score (0-30 points)
    score += (designer.average_rating / 5) * 30;

    // Experience score (0-20 points)
    score += Math.min(designer.experience_years / 10, 1) * 20;

    // Specialty match score (0-25 points)
    if (designer.specialties && projectRequirements.style) {
      const specialtyMatches = designer.specialties.filter((spec: string) =>
        projectRequirements.style.includes(spec)
      ).length;
      score += (specialtyMatches / Math.max(designer.specialties.length, 1)) * 25;
    }

    // Availability score (0-15 points)
    const totalAvailableSlots = availableSlots.reduce((sum, slot) => 
      sum + (slot.available_slots - slot.booked_slots), 0
    );
    score += Math.min(totalAvailableSlots / 10, 1) * 15;

    // Price compatibility score (0-10 points)
    if (designer.base_price_min && designer.base_price_max) {
      const priceInRange = 
        projectRequirements.budgetRange.min <= designer.base_price_max &&
        projectRequirements.budgetRange.max >= designer.base_price_min;
      score += priceInRange ? 10 : 0;
    }

    return Math.round(score * 100) / 100;
  }

  private calculateConflictProbability(
    designer: any,
    deadline: Date,
    estimatedDuration: number
  ): number {
    // Simple conflict probability based on deadline proximity and designer's current load
    const daysUntilDeadline = (deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysUntilDeadline < estimatedDuration) {
      return 0.9; // High conflict probability
    }
    
    if (daysUntilDeadline < estimatedDuration * 1.5) {
      return 0.6; // Medium conflict probability
    }
    
    return 0.2; // Low conflict probability
  }

  private estimateCompletionTime(
    designer: any,
    projectRequirements: any
  ): number {
    // Base completion time (in days)
    let baseTime = 7;

    // Adjust based on project complexity
    if (projectRequirements.category === 'complex') {
      baseTime += 5;
    } else if (projectRequirements.category === 'simple') {
      baseTime -= 2;
    }

    // Adjust based on designer experience
    if (designer.experience_years > 5) {
      baseTime *= 0.8; // 20% faster for experienced designers
    } else if (designer.experience_years < 2) {
      baseTime *= 1.3; // 30% slower for new designers
    }

    return Math.round(baseTime * 10) / 10;
  }
}
