import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, TrendingUp, AlertTriangle, Star, Users, BarChart3, Zap, CheckCircle } from 'lucide-react';
import Timeline3D from '../components/TimeManagement/Timeline3D';
import { useTimeManagement } from '../hooks/useTimeManagement';

interface TimelineEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  type: 'booking' | 'available' | 'busy' | 'deadline';
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  projectName?: string;
  clientName?: string;
  heatIndex: number;
}

interface HeatIndexData {
  value: number;
  level: string;
  trend: string;
  lastUpdated: string;
  factors: {
    availability: number;
    rating: number;
    demand: number;
    efficiency: number;
  };
}

interface Recommendation {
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

interface TimelineData {
  timeline: TimelineEvent[];
  heatIndex: number;
  availability: string;
}

const TimeManagementDemo: React.FC = () => {
  const { designerId } = useParams<{ designerId: string }>();
  const [selectedDesigner] = useState<string>(designerId || 'designer_123');
  const [projectType, setProjectType] = useState('logo_design');
  const [budget, setBudget] = useState(5000);
  const [deadline, setDeadline] = useState('');
  const [complexity, setComplexity] = useState('medium');
  const [timelineData, setTimelineData] = useState<TimelineData | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [heatIndex, setHeatIndex] = useState<HeatIndexData | null>(null);
  const [loading, setLoading] = useState(false);

  const { getDesignerTimeline, getOptimalSchedule, getHeatIndex } = useTimeManagement();

  // Real-time heat index subscription
  

  // Mock timeline events for demo
  const mockEvents: TimelineEvent[] = [
    {
      id: '1',
      title: '品牌Logo设计',
      startTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      type: 'booking',
      status: 'confirmed',
      projectName: '科技公司品牌升级',
      clientName: '张总',
      heatIndex: 75
    },
    {
      id: '2',
      title: 'UI界面设计',
      startTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      type: 'booking',
      status: 'pending',
      projectName: '移动应用界面',
      clientName: '李经理',
      heatIndex: 82
    },
    {
      id: '3',
      title: '可用时间',
      startTime: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      type: 'available',
      status: 'confirmed',
      heatIndex: 45
    },
    {
      id: '4',
      title: '项目截止',
      startTime: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
      type: 'deadline',
      status: 'confirmed',
      heatIndex: 90
    }
  ];

  // Load initial data
  useEffect(() => {
    loadTimelineData();
    loadHeatIndex();
  }, [selectedDesigner]);

  const loadTimelineData = async () => {
    try {
      const data = await getDesignerTimeline(selectedDesigner);
      setTimelineData(data as TimelineData);
    } catch (err) {
      console.error('Failed to load timeline:', err);
      // Use mock data for demo
      setTimelineData({
        timeline: mockEvents,
        heatIndex: 68.5,
        availability: 'moderate'
      });
    }
  };

  const loadHeatIndex = async () => {
    try {
      const data = await getHeatIndex(selectedDesigner);
      setHeatIndex(data as HeatIndexData);
    } catch (err) {
      console.error('Failed to load heat index:', err);
      // Use mock data for demo
      setHeatIndex({
        value: 68.5,
        level: '热门',
        trend: 'up',
        lastUpdated: new Date().toISOString(),
        factors: {
          availability: 25,
          rating: 28.5,
          demand: 15,
          efficiency: 8
        }
      });
    }
  };

  // Load initial data
  useEffect(() => {
    loadTimelineData();
    loadHeatIndex();
  }, [selectedDesigner, loadTimelineData, loadHeatIndex]);

  interface OptimalScheduleResponse {
  recommendations?: Recommendation[];
}

  const handleGetRecommendations = async () => {
    if (!deadline) {
      alert('请选择项目截止日期');
      return;
    }

    setLoading(true);
    try {
      const data = await getOptimalSchedule({
        projectType,
        budget,
        deadline,
        complexity
      });
      setRecommendations((data as OptimalScheduleResponse).recommendations || []);
    } catch (err) {
      console.error('Failed to get recommendations:', err);
      // Use mock recommendations for demo
      setRecommendations([
        {
          designerId: 'designer_123',
          designerName: '王设计师',
          startTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          endTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          matchScore: 92,
          estimatedPrice: 4500,
          confidence: 0.95,
          reasons: ['专业匹配度高', '档期合适', '价格合理', '评价优秀'],
          heatIndex: 68.5
        },
        {
          designerId: 'designer_456',
          designerName: '李创意',
          startTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
          endTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
          matchScore: 88,
          estimatedPrice: 5200,
          confidence: 0.88,
          reasons: ['经验丰富', '响应快速', '作品质量高'],
          heatIndex: 75.2
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getHeatIndexColor = (index: number) => {
    if (index >= 80) return 'text-red-600 bg-red-100';
    if (index >= 60) return 'text-orange-600 bg-orange-100';
    if (index >= 40) return 'text-yellow-600 bg-yellow-100';
    if (index >= 20) return 'text-green-600 bg-green-100';
    return 'text-blue-600 bg-blue-100';
  };

  const getHeatIndexLabel = (index: number) => {
    if (index >= 80) return '火爆';
    if (index >= 60) return '热门';
    if (index >= 40) return '适中';
    if (index >= 20) return '冷门';
    return '空闲';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">🕐 时间沙漏引擎</h1>
          <p className="text-lg text-gray-600">AI驱动的智能时间管理与档期优化系统</p>
          <div className="mt-4 inline-flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow">
            <Zap className="text-yellow-500" size={20} />
            <span className="text-sm font-medium text-gray-700">实时AI匹配 · 智能冲突预测 · 动态热度指数</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Controls */}
          <div className="space-y-6">
            {/* Heat Index Card */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">🔥 设计师热度指数</h3>
                <TrendingUp className="text-orange-500" size={20} />
              </div>
              
              {heatIndex && (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg ${getHeatIndexColor(heatIndex.value)}`}>
                      <span className="text-2xl font-bold">{heatIndex.value.toFixed(1)}</span>
                      <span className="font-medium">{getHeatIndexLabel(heatIndex.value)}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">可用性:</span>
                      <span className="font-medium">{heatIndex.factors.availability}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">评分:</span>
                      <span className="font-medium">{heatIndex.factors.rating}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">需求:</span>
                      <span className="font-medium">{heatIndex.factors.demand}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">效率:</span>
                      <span className="font-medium">{heatIndex.factors.efficiency}%</span>
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t text-xs text-gray-500">
                    最后更新: {new Date(heatIndex.lastUpdated).toLocaleString('zh-CN')}
                  </div>
                </div>
              )}
            </div>

            {/* Project Configuration */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <BarChart3 className="mr-2 text-blue-500" size={20} />
                项目配置
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">项目类型</label>
                  <select
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="logo_design">Logo设计</option>
                    <option value="ui_design">UI界面设计</option>
                    <option value="brand_design">品牌设计</option>
                    <option value="illustration">插画设计</option>
                    <option value="web_design">网页设计</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">预算范围 (¥)</label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="1000"
                    step="500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">截止日期</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">复杂度</label>
                  <select
                    value={complexity}
                    onChange={(e) => setComplexity(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">简单</option>
                    <option value="medium">中等</option>
                    <option value="high">复杂</option>
                  </select>
                </div>
                
                <button
                  onClick={handleGetRecommendations}
                  disabled={loading || !deadline}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>AI分析中...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Zap size={16} />
                      <span>获取AI推荐</span>
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Middle Panel - 3D Timeline */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Clock className="mr-2 text-green-500" size={20} />
                3D时间轴可视化
              </h3>
              
              <Timeline3D
                designerId={selectedDesigner}
                events={timelineData?.timeline || mockEvents}
                heatIndex={timelineData?.heatIndex || 68.5}
                onEventClick={(event) => console.log('Event clicked:', event)}
                onSlotSelect={(startTime, endTime) => console.log('Slot selected:', startTime, endTime)}
              />
            </div>
          </div>

          {/* Right Panel - AI Recommendations */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Star className="mr-2 text-yellow-500" size={20} />
                AI智能推荐
              </h3>
              
              {recommendations.length > 0 ? (
                <div className="space-y-4">
                  {recommendations.map((rec, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-800">{rec.designerName}</h4>
                        <div className="flex items-center space-x-2">
                          <div className={`px-2 py-1 rounded text-xs font-medium ${getHeatIndexColor(rec.heatIndex)}`}>
                            {getHeatIndexLabel(rec.heatIndex)}
                          </div>
                          <div className="flex items-center space-x-1">
                            <Star className="text-yellow-400" size={14} />
                            <span className="text-sm font-medium">{rec.matchScore}%</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center justify-between">
                          <span>时间:</span>
                          <span className="font-medium">
                            {new Date(rec.startTime).toLocaleDateString('zh-CN')} - 
                            {new Date(rec.endTime).toLocaleDateString('zh-CN')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>预估价格:</span>
                          <span className="font-medium text-green-600">¥{rec.estimatedPrice}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>置信度:</span>
                          <span className="font-medium">{(rec.confidence * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                      
                      <div className="mt-3">
                        <p className="text-xs text-gray-500 mb-1">推荐理由:</p>
                        <div className="flex flex-wrap gap-1">
                          {rec.reasons.map((reason: string, i: number) => (
                            <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                              {reason}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <button className="w-full mt-3 bg-blue-500 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2">
                        <CheckCircle size={14} />
                        <span>选择此档期</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 mb-2">
                    <Users size={48} className="mx-auto" />
                  </div>
                  <p className="text-gray-500">配置项目信息后点击"获取AI推荐"</p>
                  <p className="text-sm text-gray-400 mt-1">系统将为您匹配最适合的设计师档期</p>
                </div>
              )}
            </div>
            
            {/* Conflict Warning */}
            {deadline && new Date(deadline) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle className="text-red-500" size={16} />
                  <span className="font-medium text-red-800">时间紧迫警告</span>
                </div>
                <p className="text-sm text-red-700">
                  您的项目截止日期较为紧迫（{new Date(deadline).toLocaleDateString('zh-CN')}），
                  建议选择热度指数较低的设计师以确保项目按时完成。
                </p>
              </div>
            )}
            
            {/* System Features */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6">
              <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                <Zap className="mr-2 text-purple-500" size={16} />
                系统特色功能
              </h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>实时热度指数计算</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span>AI智能档期匹配</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span>3D时间轴可视化</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                  <span>冲突概率预测</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                  <span>项目时间预估</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeManagementDemo;
