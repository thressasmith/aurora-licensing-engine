import React, { useState, useEffect, useCallback } from 'react';
import { 
  Brain, 
  Target, 
  TrendingUp, 
  BarChart3, 
  Settings, 
  Zap, 
  Shield, 
  Clock, 
  Star, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  RefreshCw,
  Eye,
  Edit3,
  Trash2,
  Download,
  Upload,
  Database,
  Network,
  Globe,
  Users,
  Building,
  DollarSign,
  ChartBar,
  PieChart,
  Activity,
  Target as TargetIcon,
  Award,
  Lightbulb
} from 'lucide-react';
import {
  UserPreferences,
  SuggestionPerformance,
  AITrainingData,
  DocumentContext,
  CompetitiveIntelligence,
  SuggestionAnalytics,
  AIPerformance,
  RefinementCycle
} from '../types/smart-suggestions';

interface AIAdvancedFeaturesProps {
  userId: string;
  onPreferencesUpdate?: (preferences: UserPreferences) => void;
  onPerformanceUpdate?: (performance: SuggestionPerformance) => void;
}

const AIAdvancedFeatures: React.FC<AIAdvancedFeaturesProps> = ({
  userId,
  onPreferencesUpdate,
  onPerformanceUpdate
}) => {
  // Component States
  const [activeTab, setActiveTab] = useState<'learning' | 'context' | 'performance' | 'analytics'>('learning');
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [suggestionPerformance, setSuggestionPerformance] = useState<SuggestionPerformance[]>([]);
  const [aiTrainingData, setAiTrainingData] = useState<AITrainingData[]>([]);
  const [documentContext, setDocumentContext] = useState<DocumentContext | null>(null);
  const [competitiveIntelligence, setCompetitiveIntelligence] = useState<CompetitiveIntelligence | null>(null);
  const [aiPerformance, setAiPerformance] = useState<AIPerformance | null>(null);
  const [refinementCycles, setRefinementCycles] = useState<RefinementCycle[]>([]);
  const [isLearning, setIsLearning] = useState(false);
  const [learningProgress, setLearningProgress] = useState(0);

  // Mock Data - In production, this would come from AI APIs and databases
  const mockUserPreferences: UserPreferences = {
    userId,
    industry: 'consulting',
    targetAudience: ['entrepreneurs', 'consultants', 'small-business'],
    preferredTone: 'professional-yet-friendly',
    riskTolerance: 'moderate',
    suggestionFrequency: 'moderate',
    learningRate: 0.75,
    lastUpdated: new Date().toISOString()
  };

  const mockSuggestionPerformance: SuggestionPerformance[] = [
    {
      suggestionId: 'copy-1',
      category: 'copy',
      acceptanceRate: 87,
      averageROI: 45,
      userSatisfaction: 4.2,
      implementationSuccess: 92,
      totalApplications: 156,
      totalRejections: 23,
      feedbackScore: 4.1
    },
    {
      suggestionId: 'design-1',
      category: 'design',
      acceptanceRate: 73,
      averageROI: 22,
      userSatisfaction: 3.8,
      implementationSuccess: 85,
      totalApplications: 89,
      totalRejections: 33,
      feedbackScore: 3.9
    },
    {
      suggestionId: 'pricing-1',
      category: 'pricing',
      acceptanceRate: 94,
      averageROI: 180,
      userSatisfaction: 4.6,
      implementationSuccess: 98,
      totalApplications: 234,
      totalRejections: 15,
      feedbackScore: 4.5
    }
  ];

  const mockAITrainingData: AITrainingData[] = [
    {
      suggestionId: 'copy-1',
      userAction: 'accept',
      feedback: 'Excellent headline improvement that increased conversion by 23%',
      outcome: 'positive',
      context: { industry: 'consulting', audience: 'entrepreneurs', stage: 'proposal' },
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    },
    {
      suggestionId: 'design-1',
      userAction: 'reject',
      feedback: 'Layout change too drastic for our brand guidelines',
      outcome: 'negative',
      context: { industry: 'consulting', audience: 'consultants', stage: 'review' },
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const mockDocumentContext: DocumentContext = {
    documentId: 'proposal-001',
    documentType: 'proposal',
    industry: 'consulting',
    targetAudience: ['entrepreneurs', 'consultants'],
    currentStage: 'review',
    previousVersions: ['proposal-001-v1', 'proposal-001-v2'],
    competitorAnalysis: {
      'Competitor A': { pricing: 25000, positioning: 'budget-friendly' },
      'Competitor B': { pricing: 45000, positioning: 'premium' }
    },
    marketConditions: {
      economicOutlook: 'positive',
      industryGrowth: '12%',
      demandTrend: 'increasing'
    },
    userGoals: ['increase conversion rate', 'improve proposal quality', 'reduce revision cycles'],
    constraints: ['brand guidelines', 'budget limitations', 'timeline constraints']
  };

  const mockCompetitiveIntelligence: CompetitiveIntelligence = {
    competitors: [
      {
        name: 'Competitor A',
        pricing: { basic: 25000, premium: 35000, enterprise: 50000 },
        positioning: 'budget-friendly consulting',
        strengths: ['affordable', 'quick turnaround', 'good reviews'],
        weaknesses: ['limited expertise', 'no premium services', 'basic templates'],
        marketShare: 15
      },
      {
        name: 'Competitor B',
        pricing: { basic: 45000, premium: 65000, enterprise: 100000 },
        positioning: 'premium consulting services',
        strengths: ['expert team', 'comprehensive solutions', 'high success rate'],
        weaknesses: ['expensive', 'long timelines', 'complex processes'],
        marketShare: 25
      }
    ],
    industryTrends: [
      {
        trend: 'Increased demand for digital transformation',
        impact: 'positive',
        confidence: 85,
        timeframe: '6-12 months'
      },
      {
        trend: 'Rising consulting costs',
        impact: 'negative',
        confidence: 72,
        timeframe: '3-6 months'
      }
    ],
    marketOpportunities: [
      {
        opportunity: 'Mid-market consulting gap',
        potential: 8.5,
        timeframe: '12 months',
        requirements: ['scalable processes', 'quality assurance', 'competitive pricing']
      }
    ]
  };

  const mockAIPerformance: AIPerformance = {
    modelVersion: 'GPT-4-Advanced-v2.1',
    trainingDataSize: 15420,
    lastTrainingDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    accuracyMetrics: {
      copySuggestions: 87.3,
      designSuggestions: 78.9,
      pricingSuggestions: 94.2,
      overall: 86.8
    },
    biasDetection: {
      detected: false,
      factors: [],
      mitigation: ['diverse training data', 'regular bias audits', 'inclusive language guidelines']
    },
    ethicalCompliance: {
      score: 94.5,
      issues: ['minor gender bias in examples'],
      recommendations: ['update training examples', 'increase diversity in datasets']
    }
  };

  // Initialize data
  useEffect(() => {
    setUserPreferences(mockUserPreferences);
    setSuggestionPerformance(mockSuggestionPerformance);
    setAiTrainingData(mockAITrainingData);
    setDocumentContext(mockDocumentContext);
    setCompetitiveIntelligence(mockCompetitiveIntelligence);
    setAiPerformance(mockAIPerformance);
  }, []);

  // Handle preferences update
  const handlePreferencesUpdate = useCallback((field: keyof UserPreferences, value: any) => {
    if (userPreferences) {
      const updated = { ...userPreferences, [field]: value, lastUpdated: new Date().toISOString() };
      setUserPreferences(updated);
      onPreferencesUpdate?.(updated);
    }
  }, [userPreferences, onPreferencesUpdate]);

  // Start AI learning process
  const startLearning = useCallback(async () => {
    setIsLearning(true);
    setLearningProgress(0);
    
    // Simulate learning process
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setLearningProgress(i);
    }
    
    setIsLearning(false);
    setLearningProgress(100);
    
    // Update learning rate based on new data
    if (userPreferences) {
      const newLearningRate = Math.min(userPreferences.learningRate + 0.05, 1.0);
      handlePreferencesUpdate('learningRate', newLearningRate);
    }
  }, [userPreferences, handlePreferencesUpdate]);

  // Get performance color
  const getPerformanceColor = (value: number, threshold: number) => {
    if (value >= threshold) return 'text-green-600';
    if (value >= threshold * 0.8) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Get performance icon
  const getPerformanceIcon = (value: number, threshold: number) => {
    if (value >= threshold) return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (value >= threshold * 0.8) return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    return <XCircle className="w-4 h-4 text-red-600" />;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-[#D4AF37]/10 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Brain className="w-8 h-8 text-[#D4AF37]" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">AI Advanced Features</h2>
              <p className="text-gray-600">Intelligent learning, contextual intelligence, and performance analytics</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={startLearning}
              disabled={isLearning}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                isLearning
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-[#D4AF37] text-white hover:bg-[#D4AF37]/90'
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${isLearning ? 'animate-spin' : ''}`} />
              <span>{isLearning ? 'Learning...' : 'Start Learning'}</span>
            </button>
          </div>
        </div>

        {/* Learning Progress */}
        {isLearning && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>AI Learning Progress</span>
              <span>{learningProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-[#D4AF37] h-2 rounded-full transition-all duration-300"
                style={{ width: `${learningProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200">
        {[
          { id: 'learning', label: 'Learning & Personalization', icon: Brain },
          { id: 'context', label: 'Contextual Intelligence', icon: Target },
          { id: 'performance', label: 'Performance Analytics', icon: TrendingUp },
          { id: 'analytics', label: 'AI Analytics', icon: BarChart3 }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-6 py-4 font-medium transition-colors border-b-2 ${
              activeTab === tab.id
                ? 'border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/5'
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {/* Learning & Personalization Tab */}
        {activeTab === 'learning' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* User Preferences */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Settings className="w-5 h-5 text-[#D4AF37]" />
                  <span>User Preferences</span>
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                    <select
                      value={userPreferences?.industry || ''}
                      onChange={(e) => handlePreferencesUpdate('industry', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                    >
                      <option value="consulting">Consulting</option>
                      <option value="technology">Technology</option>
                      <option value="finance">Finance</option>
                      <option value="healthcare">Healthcare</option>
                      <option value="education">Education</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
                    <div className="space-y-2">
                      {['entrepreneurs', 'consultants', 'small-business', 'enterprise', 'startups'].map(audience => (
                        <label key={audience} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={userPreferences?.targetAudience.includes(audience) || false}
                            onChange={(e) => {
                              const current = userPreferences?.targetAudience || [];
                              const updated = e.target.checked
                                ? [...current, audience]
                                : current.filter(a => a !== audience);
                              handlePreferencesUpdate('targetAudience', updated);
                            }}
                            className="rounded border-gray-300 text-[#D4AF37] focus:ring-[#D4AF37]"
                          />
                          <span className="text-sm text-gray-700 capitalize">{audience.replace('-', ' ')}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Tone</label>
                    <select
                      value={userPreferences?.preferredTone || ''}
                      onChange={(e) => handlePreferencesUpdate('preferredTone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                    >
                      <option value="professional-yet-friendly">Professional yet Friendly</option>
                      <option value="formal">Formal</option>
                      <option value="casual">Casual</option>
                      <option value="persuasive">Persuasive</option>
                      <option value="educational">Educational</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Risk Tolerance</label>
                    <select
                      value={userPreferences?.riskTolerance || ''}
                      onChange={(e) => handlePreferencesUpdate('riskTolerance', e.target.value as any)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                    >
                      <option value="conservative">Conservative</option>
                      <option value="moderate">Moderate</option>
                      <option value="aggressive">Aggressive</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Suggestion Frequency</label>
                    <select
                      value={userPreferences?.suggestionFrequency || ''}
                      onChange={(e) => handlePreferencesUpdate('suggestionFrequency', e.target.value as any)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                    >
                      <option value="minimal">Minimal</option>
                      <option value="moderate">Moderate</option>
                      <option value="aggressive">Aggressive</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Learning Rate: {userPreferences?.learningRate ? Math.round(userPreferences.learningRate * 100) : 0}%
                    </label>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-[#D4AF37] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(userPreferences?.learningRate || 0) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Learning Analytics */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-[#D4AF37]" />
                  <span>Learning Analytics</span>
                </h3>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                      <div className="text-2xl font-bold text-[#D4AF37]">
                        {aiTrainingData.filter(d => d.outcome === 'positive').length}
                      </div>
                      <div className="text-sm text-gray-600">Positive Outcomes</div>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                      <div className="text-2xl font-bold text-blue-600">
                        {aiTrainingData.filter(d => d.outcome === 'negative').length}
                      </div>
                      <div className="text-sm text-gray-600">Learning Opportunities</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900">Recent Learning Data</h4>
                    {aiTrainingData.slice(0, 3).map((data, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                        <div className="flex items-center space-x-2">
                          {data.outcome === 'positive' ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-600" />
                          )}
                          <span className="text-sm text-gray-700">{data.feedback}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(data.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contextual Intelligence Tab */}
        {activeTab === 'context' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Document Context */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Eye className="w-5 h-5 text-[#D4AF37]" />
                  <span>Document Context</span>
                </h3>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Type:</span>
                      <span className="ml-2 text-gray-900 capitalize">{documentContext?.documentType}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Stage:</span>
                      <span className="ml-2 text-gray-900 capitalize">{documentContext?.currentStage}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Industry:</span>
                      <span className="ml-2 text-gray-900 capitalize">{documentContext?.industry}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Versions:</span>
                      <span className="ml-2 text-gray-900">{documentContext?.previousVersions.length}</span>
                    </div>
                  </div>

                  <div>
                    <span className="font-medium text-gray-700 text-sm">Target Audience:</span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {documentContext?.targetAudience.map(audience => (
                        <span key={audience} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full capitalize">
                          {audience.replace('-', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="font-medium text-gray-700 text-sm">User Goals:</span>
                    <div className="mt-2 space-y-1">
                      {documentContext?.userGoals.map((goal, index) => (
                        <div key={index} className="flex items-center space-x-2 text-sm">
                          <TargetIcon className="w-3 h-3 text-[#D4AF37]" />
                          <span className="text-gray-700">{goal}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="font-medium text-gray-700 text-sm">Constraints:</span>
                    <div className="mt-2 space-y-1">
                      {documentContext?.constraints.map((constraint, index) => (
                        <div key={index} className="flex items-center space-x-2 text-sm">
                          <AlertTriangle className="w-3 h-3 text-yellow-600" />
                          <span className="text-gray-700">{constraint}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Competitive Intelligence */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Network className="w-5 h-5 text-[#D4AF37]" />
                  <span>Competitive Intelligence</span>
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Competitors</h4>
                    <div className="space-y-3">
                      {competitiveIntelligence?.competitors.map((competitor, index) => (
                        <div key={index} className="p-3 bg-white rounded-lg border border-gray-200">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-gray-900">{competitor.name}</span>
                            <span className="text-sm text-gray-600">{competitor.marketShare}% market share</span>
                          </div>
                          <div className="text-sm text-gray-700 mb-2">{competitor.positioning}</div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="font-medium text-green-600">Strengths:</span>
                              <div className="text-gray-600">{competitor.strengths.join(', ')}</div>
                            </div>
                            <div>
                              <span className="font-medium text-red-600">Weaknesses:</span>
                              <div className="text-gray-600">{competitor.weaknesses.join(', ')}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Market Trends</h4>
                    <div className="space-y-2">
                      {competitiveIntelligence?.industryTrends.map((trend, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
                          <span className="text-sm text-gray-700">{trend.trend}</span>
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              trend.impact === 'positive' ? 'bg-green-100 text-green-800' :
                              trend.impact === 'negative' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {trend.impact}
                            </span>
                            <span className="text-xs text-gray-500">{trend.timeframe}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Performance Analytics Tab */}
        {activeTab === 'performance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Performance Overview */}
              <div className="lg:col-span-2 bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <BarChart3 className="w-5 h-5 text-[#D4AF37]" />
                  <span>Suggestion Performance Overview</span>
                </h3>
                
                <div className="space-y-4">
                  {suggestionPerformance.map((perf, index) => (
                    <div key={index} className="p-4 bg-white rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900 capitalize">{perf.category}</span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            {perf.totalApplications + perf.totalRejections} total
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getPerformanceIcon(perf.acceptanceRate, 80)}
                          <span className={`font-medium ${getPerformanceColor(perf.acceptanceRate, 80)}`}>
                            {perf.acceptanceRate}%
                          </span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-600">+{perf.averageROI}%</div>
                          <div className="text-gray-600">Avg ROI</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">{perf.userSatisfaction}/5</div>
                          <div className="text-gray-600">Satisfaction</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-purple-600">{perf.implementationSuccess}%</div>
                          <div className="text-gray-600">Success Rate</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-orange-600">{perf.feedbackScore}/5</div>
                          <div className="text-gray-600">Feedback</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-[#D4AF37]" />
                  <span>Key Metrics</span>
                </h3>
                
                <div className="space-y-4">
                  <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                    <div className="text-3xl font-bold text-[#D4AF37]">
                      {suggestionPerformance.reduce((sum, p) => sum + p.acceptanceRate, 0) / suggestionPerformance.length}%
                    </div>
                    <div className="text-sm text-gray-600">Overall Acceptance Rate</div>
                  </div>
                  
                  <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                    <div className="text-3xl font-bold text-green-600">
                      +{suggestionPerformance.reduce((sum, p) => sum + p.averageROI, 0) / suggestionPerformance.length}%
                    </div>
                    <div className="text-sm text-gray-600">Average ROI Improvement</div>
                  </div>
                  
                  <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                    <div className="text-3xl font-bold text-blue-600">
                      {suggestionPerformance.reduce((sum, p) => sum + p.userSatisfaction, 0) / suggestionPerformance.length}/5
                    </div>
                    <div className="text-sm text-gray-600">User Satisfaction</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* AI Performance */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-[#D4AF37]" />
                  <span>AI Model Performance</span>
                </h3>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Model Version:</span>
                      <span className="ml-2 text-gray-900">{aiPerformance?.modelVersion}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Training Data:</span>
                      <span className="ml-2 text-gray-900">{aiPerformance?.trainingDataSize.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Last Training:</span>
                      <span className="ml-2 text-gray-900">
                        {aiPerformance?.lastTrainingDate ? new Date(aiPerformance.lastTrainingDate).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Overall Accuracy:</span>
                      <span className="ml-2 text-gray-900">{aiPerformance?.accuracyMetrics.overall}%</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Accuracy by Category</h4>
                    <div className="space-y-2">
                      {aiPerformance && Object.entries(aiPerformance.accuracyMetrics).map(([category, accuracy]) => (
                        <div key={category} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700 capitalize">{category.replace(/([A-Z])/g, ' $1')}</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-[#D4AF37] h-2 rounded-full"
                                style={{ width: `${accuracy}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium text-gray-900">{accuracy}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Ethical Compliance</h4>
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                      <span className="text-sm text-gray-700">Compliance Score</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-[#D4AF37] h-2 rounded-full"
                            style={{ width: `${aiPerformance?.ethicalCompliance.score || 0}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900">{aiPerformance?.ethicalCompliance.score}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bias Detection & Mitigation */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-[#D4AF37]" />
                  <span>Bias Detection & Mitigation</span>
                </h3>
                
                <div className="space-y-4">
                  <div className={`p-3 rounded-lg border ${
                    aiPerformance?.biasDetection.detected 
                      ? 'bg-red-50 border-red-200' 
                      : 'bg-green-50 border-green-200'
                  }`}>
                    <div className="flex items-center space-x-2 mb-2">
                      {aiPerformance?.biasDetection.detected ? (
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                      <span className={`font-medium ${
                        aiPerformance?.biasDetection.detected ? 'text-red-800' : 'text-green-800'
                      }`}>
                        {aiPerformance?.biasDetection.detected ? 'Bias Detected' : 'No Bias Detected'}
                      </span>
                    </div>
                    {aiPerformance?.biasDetection.detected && (
                      <div className="text-sm text-red-700">
                        <div className="font-medium mb-1">Factors:</div>
                        <ul className="list-disc list-inside space-y-1">
                          {aiPerformance.biasDetection.factors.map((factor, index) => (
                            <li key={index}>{factor}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Mitigation Strategies</h4>
                    <div className="space-y-2">
                      {aiPerformance?.biasDetection.mitigation.map((strategy, index) => (
                        <div key={index} className="flex items-center space-x-2 p-2 bg-white rounded border border-gray-200">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-sm text-gray-700">{strategy}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {aiPerformance?.ethicalCompliance.issues.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Compliance Issues</h4>
                      <div className="space-y-2">
                        {aiPerformance.ethicalCompliance.issues.map((issue, index) => (
                          <div key={index} className="flex items-center space-x-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                            <AlertTriangle className="w-4 h-4 text-yellow-600" />
                            <span className="text-sm text-yellow-800">{issue}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAdvancedFeatures;
