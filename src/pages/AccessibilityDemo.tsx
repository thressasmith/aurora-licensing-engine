import React, { useState, useCallback } from 'react';
import { 
  Accessibility, 
  Smartphone, 
  Volume2, 
  Eye, 
  Zap, 
  Settings,
  Mic,
  Menu,
  Home,
  FileText,
  BarChart3,
  Users,
  Plus,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  Info
} from 'lucide-react';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { ResponsiveContainer, ResponsiveSection, ResponsiveGrid, ResponsiveFlex } from '../components/responsive/ResponsiveLayout';
import VoiceCommandInterface from '../components/accessibility/VoiceCommandInterface';
import MobileNavigation from '../components/mobile/MobileNavigation';
import AccessibilityControls from '../components/accessibility/AccessibilityControls';
import { useAccessibility } from '../context/AccessibilityContext';

// Demo content component
const AccessibilityDemoContent: React.FC = () => {
  const { 
    currentBreakpoint, 
    orientation, 
    isScreenReaderActive, 
    isReducedMotion, 
    isHighContrast, 
    isLargeText,
    hapticFeedback,
    voiceCommands,
    audioFeedback,
    triggerHapticFeedback,
    announceToScreenReader
  } = useAccessibility();

  // State for demo features
  const [currentRoute, setCurrentRoute] = useState('/');
  const [showVoiceCommands, setShowVoiceCommands] = useState(false);
  const [showAccessibilityControls, setShowAccessibilityControls] = useState(false);
  const [demoNotifications, setDemoNotifications] = useState<string[]>([]);

  // Add demo notification
  const addNotification = useCallback((message: string) => {
    setDemoNotifications(prev => [message, ...prev.slice(0, 4)]);
    announceToScreenReader(message, 'polite');
  }, [announceToScreenReader]);

  // Handle haptic demo
  const handleHapticDemo = useCallback((type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') => {
    triggerHapticFeedback({ type, duration: 200, intensity: 0.7 });
    addNotification(`Haptic feedback: ${type}`);
  }, [triggerHapticFeedback, addNotification]);

  // Handle voice command result
  const handleVoiceCommandResult = useCallback((result: any) => {
    addNotification(`Voice command: ${result.message}`);
  }, [addNotification]);

  // Demo features
  const demoFeatures = [
    {
      title: 'Responsive Design',
      description: 'Adaptive layouts for mobile, tablet, and desktop',
      icon: Smartphone,
      status: 'active',
      details: [
        `Current breakpoint: ${currentBreakpoint}`,
        `Orientation: ${orientation}`,
        'Touch-optimized interactions',
        'Gesture support (swipe, pinch, long-press)'
      ]
    },
    {
      title: 'Accessibility Features',
      description: 'WCAG 2.1 AA compliant interface',
      icon: Accessibility,
      status: 'active',
      details: [
        `Screen reader: ${isScreenReaderActive ? 'Active' : 'Inactive'}`,
        `Reduced motion: ${isReducedMotion ? 'Enabled' : 'Disabled'}`,
        `High contrast: ${isHighContrast ? 'Enabled' : 'Disabled'}`,
        `Large text: ${isLargeText ? 'Enabled' : 'Disabled'}`
      ]
    },
    {
      title: 'Voice Commands',
      description: 'Natural language control and navigation',
      icon: Mic,
      status: voiceCommands ? 'active' : 'inactive',
      details: [
        'Navigation commands',
        'Content creation',
        'Editing operations',
        'Accessibility controls'
      ]
    },
    {
      title: 'Haptic Feedback',
      description: 'Tactile responses for mobile interactions',
      icon: Zap,
      status: hapticFeedback ? 'active' : 'inactive',
      details: [
        'Touch feedback',
        'Gesture recognition',
        'Action confirmation',
        'Error notifications'
      ]
    },
    {
      title: 'Audio Feedback',
      description: 'Sound cues and text-to-speech',
      icon: Volume2,
      status: audioFeedback ? 'active' : 'inactive',
      details: [
        'Action confirmations',
        'Progress updates',
        'Error notifications',
        'Content reading'
      ]
    },
    {
      title: 'Visual Enhancements',
      description: 'High contrast and large text support',
      icon: Eye,
      status: 'active',
      details: [
        'Color contrast optimization',
        'Font size scaling',
        'Focus indicators',
        'Motion reduction'
      ]
    }
  ];

  // Demo content sections
  const demoContent = [
    {
      title: 'Proposal Creation',
      description: 'AI-powered proposal generation with accessibility features',
      icon: FileText,
      route: '/proposals'
    },
    {
      title: 'Analytics Dashboard',
      description: 'Responsive data visualization with touch support',
      icon: BarChart3,
      route: '/analytics'
    },
    {
      title: 'Team Collaboration',
      description: 'Real-time collaboration with accessibility controls',
      icon: Users,
      route: '/team'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <ResponsiveContainer className="py-4">
          <ResponsiveFlex justify="between" align="center">
            <div className="flex items-center space-x-3">
              <Accessibility className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Aurora Accessibility Demo</h1>
                <p className="text-sm text-gray-600">Comprehensive mobile responsiveness & accessibility features</p>
              </div>
            </div>
            
            <ResponsiveFlex space="sm">
              <button
                onClick={() => setShowVoiceCommands(true)}
                disabled={!voiceCommands}
                className={`p-2 rounded-lg transition-colors ${
                  voiceCommands 
                    ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' 
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
                aria-label="Open voice commands"
              >
                <Mic className="w-5 h-5" />
              </button>
              
              <button
                onClick={() => setShowAccessibilityControls(true)}
                className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                aria-label="Open accessibility settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </ResponsiveFlex>
          </ResponsiveFlex>
        </ResponsiveContainer>
      </header>

      {/* Main Content */}
      <main className="py-8">
        <ResponsiveContainer>
          {/* Status Overview */}
          <ResponsiveSection className="mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Info className="w-5 h-5 text-blue-600" />
                <span>System Status</span>
              </h2>
              
              <ResponsiveGrid cols={{ mobile: 1, tablet: 2, desktop: 3, large: 3 }} gap="md">
                {demoFeatures.map((feature) => (
                  <div key={feature.title} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <feature.icon className={`w-6 h-6 ${
                        feature.status === 'active' ? 'text-green-600' : 'text-gray-400'
                      }`} />
                      <div>
                        <h3 className="font-medium text-gray-900">{feature.title}</h3>
                        <p className="text-sm text-gray-600">{feature.description}</p>
                      </div>
                      <div className={`ml-auto w-3 h-3 rounded-full ${
                        feature.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                      }`} />
                    </div>
                    
                    <ul className="space-y-1">
                      {feature.details.map((detail, index) => (
                        <li key={index} className="text-xs text-gray-600 flex items-center space-x-2">
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </ResponsiveGrid>
            </div>
          </ResponsiveSection>

          {/* Interactive Demo */}
          <ResponsiveSection className="mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Zap className="w-5 h-5 text-yellow-600" />
                <span>Interactive Features</span>
              </h2>
              
              <ResponsiveGrid cols={{ mobile: 1, tablet: 2, desktop: 3, large: 3 }} gap="md">
                {/* Haptic Feedback Demo */}
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-900">Haptic Feedback</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {(['light', 'medium', 'heavy', 'success', 'warning', 'error'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => handleHapticDemo(type)}
                        disabled={!hapticFeedback}
                        className={`px-3 py-2 text-xs rounded-md transition-colors ${
                          hapticFeedback
                            ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Voice Commands Demo */}
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-900">Voice Commands</h3>
                  <button
                    onClick={() => setShowVoiceCommands(true)}
                    disabled={!voiceCommands}
                    className={`w-full px-4 py-2 rounded-md transition-colors ${
                      voiceCommands
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <Mic className="w-4 h-4 inline mr-2" />
                    Try Voice Commands
                  </button>
                  <p className="text-xs text-gray-600">
                    Say: "Go to dashboard", "Show analytics", "Apply first suggestion"
                  </p>
                </div>

                {/* Accessibility Demo */}
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-900">Accessibility</h3>
                  <button
                    onClick={() => setShowAccessibilityControls(true)}
                    className="w-full px-4 py-2 bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition-colors"
                  >
                    <Settings className="w-4 h-4 inline mr-2" />
                    Accessibility Settings
                  </button>
                  <p className="text-xs text-gray-600">
                    Customize visual, audio, and interaction preferences
                  </p>
                </div>
              </ResponsiveGrid>
            </div>
          </ResponsiveSection>

          {/* Content Demo */}
          <ResponsiveSection className="mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <FileText className="w-5 h-5 text-green-600" />
                <span>Content Examples</span>
              </h2>
              
              <ResponsiveGrid cols={{ mobile: 1, tablet: 2, desktop: 3, large: 3 }} gap="md">
                {demoContent.map((content) => (
                  <div key={content.title} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center space-x-3 mb-3">
                      <content.icon className="w-6 h-6 text-blue-600" />
                      <h3 className="font-medium text-gray-900">{content.title}</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{content.description}</p>
                    <button
                      onClick={() => setCurrentRoute(content.route)}
                      className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      <span>Explore</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </ResponsiveGrid>
            </div>
          </ResponsiveSection>

          {/* Notifications */}
          {demoNotifications.length > 0 && (
            <ResponsiveSection>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  <span>Recent Notifications</span>
                </h2>
                
                <div className="space-y-2">
                  {demoNotifications.map((notification, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                      <CheckCircle className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-blue-800">{notification}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ResponsiveSection>
          )}
        </ResponsiveContainer>
      </main>

      {/* Mobile Navigation */}
      <MobileNavigation
        currentRoute={currentRoute}
        onRouteChange={setCurrentRoute}
      />

      {/* Voice Commands Interface */}
      <VoiceCommandInterface
        isOpen={showVoiceCommands}
        onClose={() => setShowVoiceCommands(false)}
        onCommandExecuted={handleVoiceCommandResult}
      />

      {/* Accessibility Controls */}
      <AccessibilityControls
        isOpen={showAccessibilityControls}
        onClose={() => setShowAccessibilityControls(false)}
      />
    </div>
  );
};

// Main demo component with provider
const AccessibilityDemo: React.FC = () => {
  return (
    <AccessibilityProvider userId="demo-user">
      <AccessibilityDemoContent />
    </AccessibilityProvider>
  );
};

export default AccessibilityDemo;
