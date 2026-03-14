import { useState, useCallback, useEffect } from 'react';
import { api } from '../api';

export interface TimelineEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  type: 'booking' | 'available' | 'busy' | 'deadline';
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  projectName?: string;
  clientName?: string;
  heatIndex?: number;
}

export interface HeatIndexData {
  value: number;
  level: string;
  trend: 'up' | 'down' | 'stable';
  lastUpdated: string;
  factors: {
    availability: number;
    rating: number;
    demand: number;
    efficiency: number;
  };
}

export interface ScheduleRecommendation {
  designerId: string;
  designerName: string;
  startTime: string;
  endTime: string;
  matchScore: number;
  estimatedPrice: number;
  confidence: number;
  reasons: string[];
  heatIndex: number;
}

export interface TimelinePrediction {
  estimatedDuration: number;
  confidence: number;
  riskFactors: string[];
  recommendations: string[];
  suggestedDeadline: string;
}

export interface ConflictAnalysis {
  conflictProbability: number;
  riskLevel: 'low' | 'medium' | 'high';
  suggestedAlternatives: Array<{
    startTime: string;
    endTime: string;
    reason: string;
  }>;
  mitigationStrategies: string[];
}

export const useTimeManagement = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get designer timeline with heat index
  const getDesignerTimeline = useCallback(async (designerId: string, startDate?: string, endDate?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      const data = await api(`/api/time-management/timeline/${designerId}?${params.toString()}`);
      return data;
    } catch (err: any) {
      setError(err.response?.data?.error || '获取设计师时间轴失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get optimal schedule recommendations
  const getOptimalSchedule = useCallback(async (params: {
    projectType: string;
    budget?: number;
    deadline: string;
    stylePreference?: string;
    complexity?: string;
    preferredDesignerIds?: string[];
  }) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api('/api/time-management/recommendations', { method: 'POST', body: JSON.stringify(params) });
      return data;
    } catch (err: any) {
      setError(err.response?.data?.error || '获取推荐档期失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Book time slot
  const bookTimeSlot = useCallback(async (params: {
    designerId: string;
    startTime: string;
    endTime: string;
    projectId: string;
    userId: string;
  }) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api('/api/time-management/book-slot', { method: 'POST', body: JSON.stringify(params) });
      return data;
    } catch (err: any) {
      setError(err.response?.data?.error || '预订时间槽失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Release time slot
  const releaseTimeSlot = useCallback(async (bookingId: string, reason?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api(`/api/time-management/booking/${bookingId}`, { method: 'DELETE', body: JSON.stringify({ reason }) });
      return data;
    } catch (err: any) {
      setError(err.response?.data?.error || '释放时间槽失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get current heat index
  const getHeatIndex = useCallback(async (designerId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api(`/api/time-management/heat-index/${designerId}`);
      return data;
    } catch (err: any) {
      setError(err.response?.data?.error || '获取热度指数失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get designer availability
  const getDesignerAvailability = useCallback(async (designerId: string, date?: string, duration?: number) => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (date) params.append('date', date);
      if (duration) params.append('duration', duration.toString());
      
      const data = await api(`/api/time-management/availability/${designerId}?${params.toString()}`);
      return data;
    } catch (err: any) {
      setError(err.response?.data?.error || '获取设计师可用性失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get project timeline prediction
  const getTimelinePrediction = useCallback(async (params: {
    projectType: string;
    complexity: string;
    requirements?: string;
    designerId: string;
    revisionRounds?: number;
  }) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api('/api/time-management/timeline-prediction', { method: 'POST', body: JSON.stringify(params) });
      return data;
    } catch (err: any) {
      setError(err.response?.data?.error || '获取项目时间预测失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Analyze conflict probability
  const analyzeConflict = useCallback(async (params: {
    designerId: string;
    proposedStartTime: string;
    proposedEndTime: string;
    existingProjects?: Array<{
      id: string;
      deadline: string;
      priority: number;
    }>;
  }) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api('/api/time-management/conflict-analysis', { method: 'POST', body: JSON.stringify(params) });
      return data;
    } catch (err: any) {
      setError(err.response?.data?.error || '分析冲突概率失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Batch update heat indices
  const batchUpdateHeatIndices = useCallback(async (designerIds: string[]) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api('/api/time-management/batch-heat-update', { method: 'POST', body: JSON.stringify({ designerIds }) });
      return data;
    } catch (err: any) {
      setError(err.response?.data?.error || '批量更新热度指数失败');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Real-time heat index subscription
  const useHeatIndexSubscription = (designerId: string) => {
    const [heatIndex, setHeatIndex] = useState<HeatIndexData | null>(null);

    useEffect(() => {
      if (!designerId) return;

      const fetchHeatIndex = async () => {
        try {
          const data = await getHeatIndex(designerId);
          setHeatIndex(data as any);
        } catch (err) {
          console.error('Failed to fetch heat index:', err);
        }
      };

      // Initial fetch
      fetchHeatIndex();

      // Set up polling for real-time updates (every 30 seconds)
      const interval = setInterval(fetchHeatIndex, 30000);

      return () => clearInterval(interval);
    }, [designerId]);

    return heatIndex;
  };

  return {
    // State
    loading,
    error,
    
    // Methods
    getDesignerTimeline,
    getOptimalSchedule,
    bookTimeSlot,
    releaseTimeSlot,
    getHeatIndex,
    getDesignerAvailability,
    getTimelinePrediction,
    analyzeConflict,
    batchUpdateHeatIndices,
    
    // Hooks
    useHeatIndexSubscription,
    
    // Utilities
    clearError: () => setError(null),
  };
};
