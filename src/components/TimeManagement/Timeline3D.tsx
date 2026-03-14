import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Clock, TrendingUp, AlertTriangle } from 'lucide-react';

export interface TimelineEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  type: 'booking' | 'available' | 'busy' | 'deadline';
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  projectName?: string;
  clientName?: string;
  heatIndex?: number;
}

interface Timeline3DProps {
  designerId: string;
  events: TimelineEvent[];
  heatIndex: number;
  onEventClick?: (event: TimelineEvent) => void;
  onSlotSelect?: (startTime: Date, endTime: Date) => void;
  className?: string;
}

const Timeline3D: React.FC<Timeline3DProps> = ({
  designerId,
  events,
  heatIndex,
  onEventClick,
  onSlotSelect,
  className = ''
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      if (isPlaying) {
        setCurrentTime(new Date());
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying]);

  const getHeatIndexColor = (index: number): string => {
    if (index >= 80) return 'bg-red-500';
    if (index >= 60) return 'bg-orange-500';
    if (index >= 40) return 'bg-yellow-500';
    if (index >= 20) return 'bg-green-500';
    return 'bg-blue-500';
  };

  const getHeatIndexLabel = (index: number): string => {
    if (index >= 80) return '火爆';
    if (index >= 60) return '热门';
    if (index >= 40) return '适中';
    if (index >= 20) return '冷门';
    return '空闲';
  };

  const getEventColor = (event: TimelineEvent): string => {
    switch (event.type) {
      case 'booking':
        return event.status === 'confirmed' ? 'bg-blue-500' : 'bg-blue-300';
      case 'available':
        return 'bg-green-200';
      case 'busy':
        return 'bg-red-500';
      case 'deadline':
        return 'bg-purple-500';
      default:
        return 'bg-gray-300';
    }
  };

  const getEventBorder = (event: TimelineEvent): string => {
    if (event.status === 'cancelled') return 'border-dashed border-gray-400';
    return 'border-solid border-gray-600';
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric'
    });
  };

  const generateTimeSlots = (): Date[] => {
    const slots: Date[] = [];
    const startOfDay = new Date(currentTime);
    startOfDay.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 24; i++) {
      const slot = new Date(startOfDay);
      slot.setHours(i, 0, 0, 0);
      slots.push(slot);
    }
    
    return slots;
  };

  const getTimelinePosition = (event: TimelineEvent): { left: string; width: string } => {
    const startHour = event.startTime.getHours() + event.startTime.getMinutes() / 60;
    const duration = (event.endTime.getTime() - event.startTime.getTime()) / (1000 * 60 * 60);
    
    return {
      left: `${(startHour / 24) * 100}%`,
      width: `${(duration / 24) * 100}%`
    };
  };

  const handleSlotClick = (hour: number) => {
    const startTime = new Date(currentTime);
    startTime.setHours(hour, 0, 0, 0);
    
    const endTime = new Date(startTime);
    endTime.setHours(hour + 1, 0, 0, 0);
    
    onSlotSelect?.(startTime, endTime);
  };

  const handleEventClick = (event: TimelineEvent) => {
    setSelectedEvent(event);
    onEventClick?.(event);
  };

  const timeSlots = generateTimeSlots();

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <h3 className="text-xl font-bold text-gray-800">3D时间轴 - 设计师档期（{designerId}）</h3>
          <div className="flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-full text-white text-sm font-medium ${getHeatIndexColor(heatIndex)}`}>
              热度: {getHeatIndexLabel(heatIndex)} ({heatIndex.toFixed(1)})
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors"
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          
          <button
            onClick={() => setCurrentTime(new Date())}
            className="p-2 rounded-lg bg-gray-500 text-white hover:bg-gray-600 transition-colors"
          >
            <RotateCcw size={16} />
          </button>
          
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['day', 'week', 'month'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  viewMode === mode
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {mode === 'day' ? '日' : mode === 'week' ? '周' : '月'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Current Time Display */}
      <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <Clock className="text-gray-600" size={16} />
          <span className="font-mono text-lg font-medium text-gray-800">
            {formatTime(currentTime)}
          </span>
          <span className="text-gray-600">{formatDate(currentTime)}</span>
        </div>
        
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-blue-500 rounded"></div>
            <span>已预订</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-200 rounded"></div>
            <span>可预订</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span>忙碌</span>
          </div>
        </div>
      </div>

      {/* 3D Timeline Visualization */}
      <div className="relative">
        {/* Time Scale */}
        <div className="flex justify-between mb-2 text-xs text-gray-500">
          {Array.from({ length: 13 }, (_, i) => (
            <span key={i} className="font-mono">
              {String(i * 2).padStart(2, '0')}:00
            </span>
          ))}
        </div>

        {/* Timeline Container */}
        <div 
          ref={timelineRef}
          className="relative h-32 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 overflow-hidden"
          style={{
            transform: 'perspective(1000px) rotateX(15deg)',
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Grid Lines */}
          <div className="absolute inset-0">
            {Array.from({ length: 24 }, (_, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-0 border-l border-gray-200"
                style={{ left: `${(i / 24) * 100}%` }}
              />
            ))}
          </div>

          {/* Time Slots */}
          <div className="absolute inset-0 flex">
            {timeSlots.map((_, index) => (
              <div
                key={index}
                className="flex-1 border-r border-gray-200 cursor-pointer hover:bg-blue-50 transition-colors"
                onClick={() => handleSlotClick(index)}
                style={{ height: '100%' }}
              />
            ))}
          </div>

          {/* Events */}
          {events.map((event) => {
            const position = getTimelinePosition(event);
            const isSelected = selectedEvent?.id === event.id;
            
            return (
              <div
                key={event.id}
                className={`absolute top-2 bottom-2 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  getEventColor(event)
                } ${getEventBorder(event)} ${
                  isSelected ? 'ring-2 ring-blue-400 shadow-lg' : ''
                }`}
                style={{
                  ...position,
                  transform: isSelected ? 'translateZ(10px) scale(1.05)' : 'translateZ(5px)',
                  boxShadow: isSelected 
                    ? '0 10px 25px rgba(0,0,0,0.2)' 
                    : '0 5px 15px rgba(0,0,0,0.1)'
                }}
                onClick={() => handleEventClick(event)}
              >
                <div className="p-2 h-full flex flex-col justify-between text-white text-xs">
                  <div className="font-medium truncate">{event.title}</div>
                  <div className="opacity-75">
                    {formatTime(event.startTime)} - {formatTime(event.endTime)}
                  </div>
                  {event.heatIndex && (
                    <div className="flex items-center space-x-1 mt-1">
                      <TrendingUp size={10} />
                      <span>{event.heatIndex.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Current Time Indicator */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-red-500 rounded-full shadow-lg"
            style={{
              left: `${(currentTime.getHours() + currentTime.getMinutes() / 60) / 24 * 100}%`,
              transform: 'translateZ(15px)',
              boxShadow: '0 0 10px rgba(239, 68, 68, 0.8)'
            }}
          >
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-red-500"></div>
          </div>
        </div>
      </div>

      {/* Event Details Panel */}
      {selectedEvent && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-blue-900">{selectedEvent.title}</h4>
            <button
              onClick={() => setSelectedEvent(null)}
              className="text-blue-600 hover:text-blue-800"
            >
              ✕
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-blue-700 font-medium">开始时间:</span>
              <div className="text-blue-900">{selectedEvent.startTime.toLocaleString('zh-CN')}</div>
            </div>
            <div>
              <span className="text-blue-700 font-medium">结束时间:</span>
              <div className="text-blue-900">{selectedEvent.endTime.toLocaleString('zh-CN')}</div>
            </div>
            {selectedEvent.projectName && (
              <div>
                <span className="text-blue-700 font-medium">项目名称:</span>
                <div className="text-blue-900">{selectedEvent.projectName}</div>
              </div>
            )}
            {selectedEvent.clientName && (
              <div>
                <span className="text-blue-700 font-medium">客户名称:</span>
                <div className="text-blue-900">{selectedEvent.clientName}</div>
              </div>
            )}
            <div>
              <span className="text-blue-700 font-medium">状态:</span>
              <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                selectedEvent.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                selectedEvent.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                selectedEvent.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                'bg-red-100 text-red-800'
              }`}>
                {selectedEvent.status === 'confirmed' ? '已确认' :
                 selectedEvent.status === 'pending' ? '待确认' :
                 selectedEvent.status === 'completed' ? '已完成' : '已取消'}
              </div>
            </div>
            {selectedEvent.heatIndex && (
              <div>
                <span className="text-blue-700 font-medium">热度指数:</span>
                <div className="flex items-center space-x-1">
                  <span className="text-blue-900 font-medium">{selectedEvent.heatIndex.toFixed(1)}</span>
                  <div className={`w-3 h-3 rounded-full ${getHeatIndexColor(selectedEvent.heatIndex)}`}></div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Warning Indicators */}
      {heatIndex >= 80 && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
          <AlertTriangle className="text-red-500" size={16} />
          <span className="text-red-800 text-sm font-medium">
            该设计师档期非常紧张，建议尽早预订或考虑其他设计师
          </span>
        </div>
      )}
    </div>
  );
};

export default Timeline3D;
