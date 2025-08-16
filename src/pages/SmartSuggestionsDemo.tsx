import React, { useState, useCallback } from 'react';
import { 
  Sparkles, 
  Lightbulb, 
  Brain, 
  Layers, 
  Settings, 
  BarChart3,
  ToggleLeft,
  ToggleRight,
  Maximize2,
  Minimize2,
  X,
  CheckCircle,
  AlertTriangle,
  Info
} from 'lucide-react';
import SmartSuggestionsPanel from '../components/SmartSuggestionsPanel';
import AIAdvancedFeatures from '../components/AIAdvancedFeatures';
import BatchOperationsManager from '../components/BatchOperationsManager';
import { SmartSuggestion } from '../types/smart-suggestions';

const SmartSuggestionsDemo: React.FC = () => {
  // Demo state
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [activeView, setActiveView] = useState<'panel' | 'advanced' | 'batch'>('panel');
  const [showNotifications, setShowNotifications] = useState(true);
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: 'success' | 'info' | 'warning' | 'error';
    message: string;
    timestamp: Date;
  }>>([
    {
      id: '1',
      type: 'success',
      message: 'AI Smart Suggestions Panel initialized successfully',
      timestamp: new Date()
    },
    {
      id: '2',
      type: 'info',
      message: '3 new copy suggestions available for your proposal',
      timestamp: new Date(Date.now() - 2 * 60 * 1000)
    }
  ]);

  // Mock suggestions for demo
  const mockSuggestions: SmartSuggestion[] = [
    {
      id: 'copy-1',
      category: 'copy',
      priority: 'high',
      impact: 'major',
      status: 'pending',
      title: 'Headline Enhancement',
      description: 'Replace generic headline with compelling, conversion-focused messaging',
      reasoning: 'Current headline lacks urgency and specific value proposition. Enhanced version includes social proof and clear benefit.',
      beforeText: 'Your Partner in Growth',
      afterText: 'Scale Faster with Proven Licensing Models - Join 1,500+ Success Stories',
      confidence: 87,
      estimatedROI: 45,
      timeToImplement: 2,
      tags: ['headline', 'conversion', 'social-proof'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aiModel: 'GPT-4',
      version: '1.0'
    },
    {
      id: 'copy-2',
      category: 'copy',
      priority: 'medium',
      impact: 'moderate',
      status: 'pending',
      title: 'Testimonial Integration',
      description: 'Add specific success story to build credibility and trust',
      reasoning: 'Specific testimonials with real results increase conversion by 2.3x compared to generic statements.',
      beforeText: 'Our clients love our service',
      afterText: 'Chaz scaled from idea → $180K in Year 1 using these exact frameworks',
      confidence: 92,
      estimatedROI: 28,
      timeToImplement: 3,
      tags: ['testimonial', 'credibility', 'results'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aiModel: 'GPT-4',
      version: '1.0'
    },
    {
      id: 'design-1',
      category: 'design',
      priority: 'medium',
      impact: 'moderate',
      status: 'pending',
      title: 'Layout Optimization',
      description: 'Convert grid layout to single-column spotlight for better focus',
      reasoning: 'Single-column layout improves readability by 40% and reduces cognitive load for complex proposals.',
      beforeText: 'Grid layout with multiple columns',
      afterText: 'Single-column spotlight layout with clear visual hierarchy',
      confidence: 78,
      estimatedROI: 22,
      timeToImplement: 15,
      tags: ['layout', 'readability', 'focus'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aiModel: 'Claude-3',
      version: '1.0'
    },
    {
      id: 'pricing-1',
      category: 'pricing',
      priority: 'critical',
      impact: 'transformative',
      status: 'pending',
      title: 'Tier Recommendation',
      description: 'Suggested: $35,000 Starter License based on consultant readiness score 72/100',
      reasoning: 'Market analysis shows 72% readiness score justifies premium pricing. Competitors charge $25K-40K for similar value.',
      beforeText: 'Basic License: $25,000',
      afterText: 'Starter License: $35,000',
      confidence: 94,
      estimatedROI: 180,
      timeToImplement: 5,
      tags: ['pricing', 'tier', 'market-analysis'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aiModel: 'Claude-3',
      version: '1.0'
    }
  ];

  // Handle suggestion actions
  const handleSuggestionApply = useCallback((suggestion: SmartSuggestion) => {
    addNotification('success', `Applied: ${suggestion.title}`);
    console.log('Suggestion applied:', suggestion);
  }, []);

  const handleSuggestionReject = useCallback((suggestion: SmartSuggestion) => {
    addNotification('warning', `Rejected: ${suggestion.title}`);
    console.log('Suggestion rejected:', suggestion);
  }, []);

  const handleSuggestionPreview = useCallback((suggestion: SmartSuggestion) => {
    addNotification('info', `Previewing: ${suggestion.title}`);
    console.log('Suggestion preview:', suggestion);
  }, []);

  // Add notification
  const addNotification = (type: 'success' | 'info' | 'warning' | 'error', message: string) => {
    const newNotification = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date()
    };
    setNotifications(prev => [newNotification, ...prev.slice(0, 4)]); // Keep only 5 notifications
  };

  // Remove notification
  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Get notification icon
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'info': return <Info className="w-4 h-4 text-blue-600" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return <Info className="w-4 h-4 text-gray-600" />;
    }
  };

  // Get notification color
  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-50 border-green-200 text-green-800';
      case 'info': return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'warning': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'error': return 'bg-red-50 border-red-200 text-red-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-8 h-8 text-[#D4AF37]" />
              <h1 className="text-2xl font-bold text-gray-900">Aurora AI Smart Suggestions</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                {showNotifications ? <ToggleLeft className="w-5 h-5" /> : <ToggleRight className="w-5 h-5" />}
              </button>
              
              <button
                onClick={() => setIsPanelOpen(!isPanelOpen)}
                className="px-4 py-2 bg-[#D4AF37] text-white rounded-lg hover:bg-[#D4AF37]/90 transition-colors flex items-center space-x-2"
              >
                {isPanelOpen ? (
                  <>
                    <X className="w-4 h-4" />
                    <span>Close Panel</span>
                  </>
                ) : (
                  <>
                    <Lightbulb className="w-4 h-4" />
                    <span>Open Panel</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Demo Introduction */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 mb-8">
          <div className="text-center">
            <Sparkles className="w-16 h-16 text-[#D4AF37] mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              AI-Powered Smart Suggestions Panel
            </h2>
            <p className="text-lg text-gray-600 mb-6 max-w-3xl mx-auto">
              Experience Aurora's intelligent co-pilot that transforms good proposals into exceptional licensing packages 
              through real-time optimization and guidance. This demo showcases the complete Smart Suggestions ecosystem.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="text-center p-4 bg-[#D4AF37]/10 rounded-lg border border-[#D4AF37]/20">
                <Lightbulb className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Smart Suggestions</h3>
                <p className="text-sm text-gray-600">AI-powered copy, design, and pricing optimization</p>
              </div>
              
              <div className="text-center p-4 bg-[#D4AF37]/10 rounded-lg border border-[#D4AF37]/20">
                <Brain className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Advanced AI Features</h3>
                <p className="text-sm text-gray-600">Learning, personalization, and contextual intelligence</p>
              </div>
              
              <div className="text-center p-4 bg-[#D4AF37]/10 rounded-lg border border-[#D4AF37]/20">
                <Layers className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Batch Operations</h3>
                <p className="text-sm text-gray-600">Manage multiple suggestions and refinement cycles</p>
              </div>
            </div>
          </div>
        </div>

        {/* View Selector */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[
              { id: 'panel', label: 'Smart Suggestions Panel', icon: Lightbulb, description: 'Main AI suggestions interface' },
              { id: 'advanced', label: 'Advanced AI Features', icon: Brain, description: 'Learning and contextual intelligence' },
              { id: 'batch', label: 'Batch Operations', icon: Layers, description: 'Manage multiple suggestions' }
            ].map(view => (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id as any)}
                className={`p-4 rounded-lg border-2 transition-all duration-200 text-center min-w-[200px] ${
                  activeView === view.id
                    ? 'border-[#D4AF37] bg-[#D4AF37]/5 shadow-lg'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <view.icon className={`w-8 h-8 mx-auto mb-2 ${
                  activeView === view.id ? 'text-[#D4AF37]' : 'text-gray-400'
                }`} />
                <h3 className={`font-semibold mb-1 ${
                  activeView === view.id ? 'text-[#D4AF37]' : 'text-gray-900'
                }`}>
                  {view.label}
                </h3>
                <p className={`text-sm ${
                  activeView === view.id ? 'text-[#D4AF37]/80' : 'text-gray-600'
                }`}>
                  {view.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Active View Content */}
        <div className="mb-8">
          {activeView === 'panel' && (
            <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
              <div className="text-center mb-6">
                <Lightbulb className="w-12 h-12 text-[#D4AF37] mx-auto mb-3" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Smart Suggestions Panel Demo</h3>
                <p className="text-gray-600">
                  The Smart Suggestions Panel is currently {isPanelOpen ? 'open' : 'closed'}. 
                  {isPanelOpen ? ' Use the panel on the right to interact with AI suggestions.' : ' Click "Open Panel" to start.'}
                </p>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Current Suggestions</h4>
                  <div className="space-y-3">
                    {mockSuggestions.slice(0, 2).map(suggestion => (
                      <div key={suggestion.id} className="bg-white p-3 rounded border border-gray-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">{suggestion.title}</span>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            suggestion.category === 'copy' ? 'bg-blue-100 text-blue-800' :
                            suggestion.category === 'design' ? 'bg-purple-100 text-purple-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {suggestion.category}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{suggestion.description}</p>
                        <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                          <span>Confidence: {suggestion.confidence}%</span>
                          {suggestion.estimatedROI && <span>ROI: +{suggestion.estimatedROI}%</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Panel Features</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Collapsible sections for Copy, Design, and Pricing</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Voice command integration</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Real-time suggestion filtering and sorting</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Before/after preview functionality</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Undo/redo capabilities</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeView === 'advanced' && (
            <AIAdvancedFeatures
              userId="demo-user"
              onPreferencesUpdate={(preferences) => {
                addNotification('success', 'User preferences updated successfully');
                console.log('Preferences updated:', preferences);
              }}
              onPerformanceUpdate={(performance) => {
                addNotification('info', 'Performance metrics updated');
                console.log('Performance updated:', performance);
              }}
            />
          )}

          {activeView === 'batch' && (
            <BatchOperationsManager
              suggestions={mockSuggestions}
              onBatchOperation={(operation) => {
                addNotification('success', `Batch operation executed: ${operation.operation}`);
                console.log('Batch operation:', operation);
              }}
              onRefinementCycleUpdate={(cycle) => {
                addNotification('info', `Refinement cycle updated: iteration ${cycle.currentIteration}`);
                console.log('Refinement cycle updated:', cycle);
              }}
              onSuggestionsUpdate={(suggestions) => {
                addNotification('success', `${suggestions.length} suggestions updated`);
                console.log('Suggestions updated:', suggestions);
              }}
            />
          )}
        </div>

        {/* Feature Showcase */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">Key Features Overview</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Copy Suggestions ✍️</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Headline optimization</li>
                <li>• Testimonial integration</li>
                <li>• CTA enhancement</li>
                <li>• Value proposition strengthening</li>
                <li>• Social proof enhancement</li>
              </ul>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Design Suggestions 🎨</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Layout optimization</li>
                <li>• Brand emphasis</li>
                <li>• Visual hierarchy</li>
                <li>• Accessibility improvements</li>
                <li>• Responsive optimization</li>
              </ul>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Pricing Suggestions 💰</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Tier recommendations</li>
                <li>• Revenue optimization</li>
                <li>• Market intelligence</li>
                <li>• Bundle opportunities</li>
                <li>• Risk assessment</li>
              </ul>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">AI Learning 🧠</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• User preference learning</li>
                <li>• Industry specialization</li>
                <li>• Performance correlation</li>
                <li>• Feedback loop integration</li>
                <li>• Continuous improvement</li>
              </ul>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Contextual Intelligence 🎯</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Document analysis</li>
                <li>• Audience awareness</li>
                <li>• Competitive intelligence</li>
                <li>• Market timing</li>
                <li>• Legal compliance</li>
              </ul>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Batch Operations ⚡</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Multi-suggestion selection</li>
                <li>• Bulk accept/reject</li>
                <li>• Refinement cycles</li>
                <li>• Progress tracking</li>
                <li>• Performance analytics</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Smart Suggestions Panel */}
      <SmartSuggestionsPanel
        isOpen={isPanelOpen}
        onToggle={() => setIsPanelOpen(!isPanelOpen)}
        documentContext={{
          documentId: 'demo-proposal',
          documentType: 'proposal',
          industry: 'consulting',
          targetAudience: ['entrepreneurs', 'consultants']
        }}
        onSuggestionApply={handleSuggestionApply}
        onSuggestionReject={handleSuggestionReject}
        onSuggestionPreview={handleSuggestionPreview}
      />

      {/* Notifications */}
      {showNotifications && notifications.length > 0 && (
        <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
          {notifications.map(notification => (
            <div
              key={notification.id}
              className={`p-4 rounded-lg border shadow-lg transition-all duration-300 ${getNotificationColor(notification.type)}`}
            >
              <div className="flex items-start space-x-3">
                {getNotificationIcon(notification.type)}
                <div className="flex-1">
                  <p className="text-sm font-medium">{notification.message}</p>
                  <p className="text-xs opacity-75 mt-1">
                    {notification.timestamp.toLocaleTimeString()}
                  </p>
                </div>
                <button
                  onClick={() => removeNotification(notification.id)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SmartSuggestionsDemo;
