import React, { useState, useCallback } from 'react';
import { 
  Settings, 
  Eye, 
  Volume2, 
  Smartphone, 
  Monitor, 
  Type, 
  Zap,
  Palette,
  Accessibility,
  X,
  Check,
  AlertTriangle
} from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { AccessibilityPreferences, TouchTargetSize, Orientation } from '../../types/accessibility';

interface AccessibilityControlsProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

const AccessibilityControls: React.FC<AccessibilityControlsProps> = ({
  isOpen,
  onClose,
  className = ''
}) => {
  const { 
    preferences, 
    devicePreferences,
    updatePreferences, 
    updateDevicePreferences,
    announceToScreenReader,
    triggerHapticFeedback
  } = useAccessibility();

  // Local state for form values
  const [localPreferences, setLocalPreferences] = useState<Partial<AccessibilityPreferences>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [activeTab, setActiveTab] = useState<'visual' | 'audio' | 'interaction' | 'mobile'>('visual');

  // Initialize local preferences when component opens
  React.useEffect(() => {
    if (isOpen && preferences) {
      setLocalPreferences({
        highContrastMode: preferences.highContrastMode,
        reducedMotion: preferences.reducedMotion,
        largeTextSize: preferences.largeTextSize,
        screenReaderOptimized: preferences.screenReaderOptimized,
        keyboardNavigationOnly: preferences.keyboardNavigationOnly,
        voiceCommandsEnabled: preferences.voiceCommandsEnabled,
        audioFeedbackEnabled: preferences.audioFeedbackEnabled,
        fontSizeMultiplier: preferences.fontSizeMultiplier,
        animationSpeedMultiplier: preferences.animationSpeedMultiplier,
        touchTargetSize: preferences.touchTargetSize,
        hapticFeedbackEnabled: preferences.hapticFeedbackEnabled,
        orientationLock: preferences.orientationLock
      });
      setHasUnsavedChanges(false);
    }
  }, [isOpen, preferences]);

  // Handle preference change
  const handlePreferenceChange = useCallback((key: keyof AccessibilityPreferences, value: any) => {
    setLocalPreferences(prev => ({
      ...prev,
      [key]: value
    }));
    setHasUnsavedChanges(true);
  }, []);

  // Save preferences
  const handleSave = useCallback(() => {
    if (preferences) {
      updatePreferences(localPreferences);
      setHasUnsavedChanges(false);
      
      // Haptic feedback
      triggerHapticFeedback({ type: 'success', duration: 200, intensity: 0.7 });
      
      // Screen reader announcement
      announceToScreenReader('Accessibility preferences saved successfully', 'polite');
      
      // Close after a short delay
      setTimeout(() => {
        onClose();
      }, 1000);
    }
  }, [localPreferences, preferences, updatePreferences, triggerHapticFeedback, announceToScreenReader, onClose]);

  // Reset to defaults
  const handleReset = useCallback(() => {
    if (preferences) {
      setLocalPreferences({
        highContrastMode: false,
        reducedMotion: false,
        largeTextSize: false,
        screenReaderOptimized: false,
        keyboardNavigationOnly: false,
        voiceCommandsEnabled: false,
        audioFeedbackEnabled: false,
        fontSizeMultiplier: 1.0,
        animationSpeedMultiplier: 1.0,
        touchTargetSize: 'standard',
        hapticFeedbackEnabled: true,
        orientationLock: 'auto'
      });
      setHasUnsavedChanges(true);
      
      announceToScreenReader('Preferences reset to defaults', 'polite');
    }
  }, [preferences, announceToScreenReader]);

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 ${className}`}>
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Accessibility className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Accessibility Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
            aria-label="Close accessibility settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200">
            {[
              { id: 'visual', label: 'Visual', icon: Eye },
              { id: 'audio', label: 'Audio', icon: Volume2 },
              { id: 'interaction', icon: Zap, label: 'Interaction' },
              { id: 'mobile', label: 'Mobile', icon: Smartphone }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-6 py-4 font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600 bg-blue-50'
                    : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6 overflow-y-auto max-h-96">
            {/* Visual Tab */}
            {activeTab === 'visual' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* High Contrast */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={localPreferences.highContrastMode || false}
                        onChange={(e) => handlePreferenceChange('highContrastMode', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Palette className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">High Contrast Mode</span>
                      </div>
                    </label>
                    <p className="text-sm text-gray-600 ml-8">
                      Increases color contrast for better visibility
                    </p>
                  </div>

                  {/* Large Text */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={localPreferences.largeTextSize || false}
                        onChange={(e) => handlePreferenceChange('largeTextSize', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Type className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">Large Text Size</span>
                      </div>
                    </label>
                    <p className="text-sm text-gray-600 ml-8">
                      Increases font size for better readability
                    </p>
                  </div>

                  {/* Font Size Multiplier */}
                  <div className="space-y-3">
                    <label className="block font-medium text-gray-700">
                      Font Size Multiplier
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="range"
                        min="0.5"
                        max="3.0"
                        step="0.1"
                        value={localPreferences.fontSizeMultiplier || 1.0}
                        onChange={(e) => handlePreferenceChange('fontSizeMultiplier', parseFloat(e.target.value))}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                      <span className="text-sm font-medium text-gray-600 w-12 text-center">
                        {((localPreferences.fontSizeMultiplier || 1.0) * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Adjust text size from 50% to 300%
                    </p>
                  </div>

                  {/* Animation Speed */}
                  <div className="space-y-3">
                    <label className="block font-medium text-gray-700">
                      Animation Speed
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="range"
                        min="0.1"
                        max="5.0"
                        step="0.1"
                        value={localPreferences.animationSpeedMultiplier || 1.0}
                        onChange={(e) => handlePreferenceChange('animationSpeedMultiplier', parseFloat(e.target.value))}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                      <span className="text-sm font-medium text-gray-600 w-12 text-center">
                        {((localPreferences.animationSpeedMultiplier || 1.0) * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Adjust animation speed from 10% to 500%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Audio Tab */}
            {activeTab === 'audio' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Voice Commands */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={localPreferences.voiceCommandsEnabled || false}
                        onChange={(e) => handlePreferenceChange('voiceCommandsEnabled', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Volume2 className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">Voice Commands</span>
                      </div>
                    </label>
                    <p className="text-sm text-gray-600 ml-8">
                      Enable voice control for navigation and actions
                    </p>
                  </div>

                  {/* Audio Feedback */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={localPreferences.audioFeedbackEnabled || false}
                        onChange={(e) => handlePreferenceChange('audioFeedbackEnabled', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Volume2 className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">Audio Feedback</span>
                      </div>
                    </label>
                    <p className="text-sm text-gray-600 ml-8">
                      Play sounds for actions and notifications
                    </p>
                  </div>

                  {/* Screen Reader Optimization */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={localPreferences.screenReaderOptimized || false}
                        onChange={(e) => handlePreferenceChange('screenReaderOptimized', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Accessibility className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">Screen Reader Optimized</span>
                      </div>
                    </label>
                    <p className="text-sm text-gray-600 ml-8">
                      Optimize interface for screen readers
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Interaction Tab */}
            {activeTab === 'interaction' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Reduced Motion */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={localPreferences.reducedMotion || false}
                        onChange={(e) => handlePreferenceChange('reducedMotion', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Zap className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">Reduced Motion</span>
                      </div>
                    </label>
                    <p className="text-sm text-gray-600 ml-8">
                      Reduce or eliminate animations and transitions
                    </p>
                  </div>

                  {/* Keyboard Navigation Only */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={localPreferences.keyboardNavigationOnly || false}
                        onChange={(e) => handlePreferenceChange('keyboardNavigationOnly', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Monitor className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">Keyboard Navigation Only</span>
                      </div>
                    </label>
                    <p className="text-sm text-gray-600 ml-8">
                      Disable mouse interactions, keyboard only
                    </p>
                  </div>

                  {/* Touch Target Size */}
                  <div className="space-y-3">
                    <label className="block font-medium text-gray-700">
                      Touch Target Size
                    </label>
                    <select
                      value={localPreferences.touchTargetSize || 'standard'}
                      onChange={(e) => handlePreferenceChange('touchTargetSize', e.target.value as TouchTargetSize)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="small">Small (32px)</option>
                      <option value="standard">Standard (44px)</option>
                      <option value="large">Large (56px)</option>
                      <option value="extra-large">Extra Large (72px)</option>
                    </select>
                    <p className="text-sm text-gray-600">
                      Minimum size for touch targets
                    </p>
                  </div>

                  {/* Haptic Feedback */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={localPreferences.hapticFeedbackEnabled || false}
                        onChange={(e) => handlePreferenceChange('hapticFeedbackEnabled', e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Smartphone className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">Haptic Feedback</span>
                      </div>
                    </label>
                    <p className="text-sm text-gray-600 ml-8">
                      Enable vibration feedback on mobile devices
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Tab */}
            {activeTab === 'mobile' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Orientation Lock */}
                  <div className="space-y-3">
                    <label className="block font-medium text-gray-700">
                      Orientation Lock
                    </label>
                    <select
                      value={localPreferences.orientationLock || 'auto'}
                      onChange={(e) => handlePreferenceChange('orientationLock', e.target.value as Orientation)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="auto">Auto (Follow device)</option>
                      <option value="portrait">Portrait Only</option>
                      <option value="landscape">Landscape Only</option>
                    </select>
                    <p className="text-sm text-gray-600">
                      Control screen orientation behavior
                    </p>
                  </div>

                  {/* Device Info */}
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-700">Device Information</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div>Type: {devicePreferences?.deviceType || 'Unknown'}</div>
                      <div>Screen: {devicePreferences?.screenResolution || 'Unknown'}</div>
                      <div>Touch: {devicePreferences?.touchSupport ? 'Yes' : 'No'}</div>
                      <div>Haptic: {devicePreferences?.hapticSupport ? 'Yes' : 'No'}</div>
                    </div>
                  </div>
                </div>

                {/* Mobile-specific settings */}
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="font-medium text-gray-700 mb-4">Mobile Optimizations</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h5 className="font-medium text-blue-900 mb-2">Touch Gestures</h5>
                      <p className="text-sm text-blue-700">
                        Swipe navigation, pinch-to-zoom, and haptic feedback enabled
                      </p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h5 className="font-medium text-green-900 mb-2">Responsive Design</h5>
                      <p className="text-sm text-green-700">
                        Automatic layout adjustment for different screen sizes
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {hasUnsavedChanges && (
                <div className="flex items-center space-x-2 text-amber-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-sm">Unsaved changes</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={handleReset}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Reset to Defaults
              </button>
              <button
                onClick={handleSave}
                disabled={!hasUnsavedChanges}
                className={`px-6 py-2 rounded-md font-medium transition-colors ${
                  hasUnsavedChanges
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <Check className="w-4 h-4 inline mr-2" />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccessibilityControls;
