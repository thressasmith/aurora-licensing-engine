import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  AccessibilityContextValue,
  AccessibilityPreferences,
  MobileDevicePreferences,
  HapticPattern,
  VoiceCommandResult,
  VoiceCommandAction,
  Breakpoint,
  Orientation,
  TouchTargetSize
} from '../types/accessibility';

// Default accessibility preferences
const defaultPreferences: AccessibilityPreferences = {
  id: '',
  userId: '',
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
  orientationLock: 'auto',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

// Default device preferences
const defaultDevicePreferences: MobileDevicePreferences = {
  id: '',
  userId: '',
  deviceId: '',
  deviceType: 'desktop',
  screenResolution: '1920x1080',
  screenDensity: 1.0,
  touchSupport: false,
  hapticSupport: false,
  gyroscopeSupport: false,
  accelerometerSupport: false,
  preferredBreakpoint: 'desktop',
  lastUsedAt: new Date().toISOString(),
  createdAt: new Date().toISOString()
};

// Create the accessibility context
const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(undefined);

// Hook to use the accessibility context
export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

// Accessibility provider component
interface AccessibilityProviderProps {
  children: ReactNode;
  userId?: string;
}

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({ 
  children, 
  userId = 'default-user' 
}) => {
  // State management
  const [preferences, setPreferences] = useState<AccessibilityPreferences>({
    ...defaultPreferences,
    userId
  });
  
  const [devicePreferences, setDevicePreferences] = useState<MobileDevicePreferences>({
    ...defaultDevicePreferences,
    userId
  });
  
  const [isScreenReaderActive, setIsScreenReaderActive] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isLargeText, setIsLargeText] = useState(false);
  const [currentBreakpoint, setCurrentBreakpoint] = useState<Breakpoint>('desktop');
  const [orientation, setOrientation] = useState<Orientation>('auto');
  const [touchTargetSize, setTouchTargetSize] = useState<TouchTargetSize>('standard');
  const [hapticFeedback, setHapticFeedback] = useState(false);
  const [voiceCommands, setVoiceCommands] = useState(false);
  const [audioFeedback, setAudioFeedback] = useState(false);

  // Detect device capabilities on mount
  useEffect(() => {
    detectDeviceCapabilities();
    detectAccessibilityFeatures();
    setupResponsiveListeners();
    setupOrientationListeners();
  }, []);

  // Update derived states when preferences change
  useEffect(() => {
    setIsReducedMotion(preferences.reducedMotion);
    setIsHighContrast(preferences.highContrastMode);
    setIsLargeText(preferences.largeTextSize);
    setTouchTargetSize(preferences.touchTargetSize);
    setHapticFeedback(preferences.hapticFeedbackEnabled);
    setVoiceCommands(preferences.voiceCommandsEnabled);
    setAudioFeedback(preferences.audioFeedbackEnabled);
  }, [preferences]);

  // Detect device capabilities
  const detectDeviceCapabilities = useCallback(() => {
    const userAgent = navigator.userAgent;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    const isTablet = /iPad|Android(?=.*\bMobile\b)(?=.*\bSafari\b)/i.test(userAgent);
    
    let deviceType: 'phone' | 'tablet' | 'desktop' = 'desktop';
    if (isMobile && !isTablet) deviceType = 'phone';
    else if (isTablet) deviceType = 'tablet';

    const touchSupport = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const hapticSupport = 'vibrate' in navigator;
    
    // Detect screen properties
    const screenResolution = `${screen.width}x${screen.height}`;
    const screenDensity = window.devicePixelRatio || 1;
    
    // Determine preferred breakpoint
    let preferredBreakpoint: Breakpoint = 'desktop';
    if (deviceType === 'phone') preferredBreakpoint = 'mobile';
    else if (deviceType === 'tablet') preferredBreakpoint = 'tablet';
    else if (screen.width >= 1440) preferredBreakpoint = 'large';

    const newDevicePreferences: MobileDevicePreferences = {
      ...defaultDevicePreferences,
      userId,
      deviceId: generateDeviceId(),
      deviceType,
      screenResolution,
      screenDensity,
      touchSupport,
      hapticSupport,
      gyroscopeSupport: 'DeviceOrientationEvent' in window,
      accelerometerSupport: 'DeviceMotionEvent' in window,
      preferredBreakpoint
    };

    setDevicePreferences(newDevicePreferences);
    setCurrentBreakpoint(preferredBreakpoint);
  }, [userId]);

  // Detect accessibility features
  const detectAccessibilityFeatures = useCallback(() => {
    // Check for reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(mediaQuery.matches);
    
    // Listen for changes
    mediaQuery.addEventListener('change', (e) => {
      setIsReducedMotion(e.matches);
    });

    // Check for high contrast preference
    const highContrastQuery = window.matchMedia('(prefers-contrast: high)');
    setIsHighContrast(highContrastQuery.matches);
    
    highContrastQuery.addEventListener('change', (e) => {
      setIsHighContrast(e.matches);
    });

    // Check for screen reader (basic detection)
    const isScreenReader = document.querySelector('[aria-live]') !== null || 
                          navigator.userAgent.includes('NVDA') ||
                          navigator.userAgent.includes('JAWS') ||
                          navigator.userAgent.includes('VoiceOver');
    setIsScreenReaderActive(isScreenReader);
  }, []);

  // Setup responsive listeners
  const setupResponsiveListeners = useCallback(() => {
    const updateBreakpoint = () => {
      const width = window.innerWidth;
      let breakpoint: Breakpoint = 'mobile';
      
      if (width >= 1440) breakpoint = 'large';
      else if (width >= 1024) breakpoint = 'desktop';
      else if (width >= 768) breakpoint = 'tablet';
      
      setCurrentBreakpoint(breakpoint);
    };

    updateBreakpoint();
    window.addEventListener('resize', updateBreakpoint);
    
    return () => window.removeEventListener('resize', updateBreakpoint);
  }, []);

  // Setup orientation listeners
  const setupOrientationListeners = useCallback(() => {
    const updateOrientation = () => {
      if (window.orientation !== undefined) {
        const isPortrait = window.orientation === 0 || window.orientation === 180;
        setOrientation(isPortrait ? 'portrait' : 'landscape');
      } else {
        setOrientation('auto');
      }
    };

    updateOrientation();
    window.addEventListener('orientationchange', updateOrientation);
    
    return () => window.removeEventListener('orientationchange', updateOrientation);
  }, []);

  // Generate unique device ID
  const generateDeviceId = useCallback(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillText('Device fingerprint', 2, 2);
      return btoa(canvas.toDataURL()).slice(0, 32);
    }
    return Math.random().toString(36).substring(2, 15);
  }, []);

  // Update preferences
  const updatePreferences = useCallback((updates: Partial<AccessibilityPreferences>) => {
    setPreferences(prev => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString()
    }));
  }, []);

  // Update device preferences
  const updateDevicePreferences = useCallback((updates: Partial<MobileDevicePreferences>) => {
    setDevicePreferences(prev => ({
      ...prev,
      ...updates,
      lastUsedAt: new Date().toISOString()
    }));
  }, []);

  // Announce to screen reader
  const announceToScreenReader = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    // Create or update live region
    let liveRegion = document.getElementById('screen-reader-announcements');
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.id = 'screen-reader-announcements';
      liveRegion.setAttribute('aria-live', priority);
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.style.position = 'absolute';
      liveRegion.style.left = '-10000px';
      liveRegion.style.width = '1px';
      liveRegion.style.height = '1px';
      liveRegion.style.overflow = 'hidden';
      document.body.appendChild(liveRegion);
    }

    // Update the live region
    liveRegion.textContent = message;
    
    // Clear after a delay
    setTimeout(() => {
      if (liveRegion) {
        liveRegion.textContent = '';
      }
    }, 1000);
  }, []);

  // Trigger haptic feedback
  const triggerHapticFeedback = useCallback((pattern: HapticPattern) => {
    if (!devicePreferences.hapticSupport || !preferences.hapticFeedbackEnabled) {
      return;
    }

    try {
      // Use Web Vibration API if available
      if ('vibrate' in navigator) {
        let vibrationPattern: number | number[] = 50;
        
        switch (pattern.type) {
          case 'light':
            vibrationPattern = 25;
            break;
          case 'medium':
            vibrationPattern = 50;
            break;
          case 'heavy':
            vibrationPattern = 100;
            break;
          case 'success':
            vibrationPattern = [50, 100, 50];
            break;
          case 'warning':
            vibrationPattern = [100, 50, 100];
            break;
          case 'error':
            vibrationPattern = [200, 100, 200, 100, 200];
            break;
        }
        
        navigator.vibrate(vibrationPattern);
      }
    } catch (error) {
      console.warn('Haptic feedback not supported:', error);
    }
  }, [devicePreferences.hapticSupport, preferences.hapticFeedbackEnabled]);

  // Execute voice command
  const executeVoiceCommand = useCallback(async (command: string): Promise<VoiceCommandResult> => {
    if (!preferences.voiceCommandsEnabled) {
      return {
        success: false,
        message: 'Voice commands are disabled',
        error: 'Voice commands not enabled'
      };
    }

    try {
      // Basic voice command processing
      const lowerCommand = command.toLowerCase();
      let action: VoiceCommandAction | undefined;
      let parameters: Record<string, any> = {};

      // Parse common commands
      if (lowerCommand.includes('navigate') || lowerCommand.includes('go to')) {
        action = 'navigate';
        if (lowerCommand.includes('dashboard')) parameters.destination = 'dashboard';
        else if (lowerCommand.includes('suggestions')) parameters.destination = 'suggestions';
        else if (lowerCommand.includes('analytics')) parameters.destination = 'analytics';
      } else if (lowerCommand.includes('apply')) {
        action = 'apply';
        if (lowerCommand.includes('first')) parameters.suggestionIndex = 0;
        else if (lowerCommand.includes('all')) parameters.applyAll = true;
      } else if (lowerCommand.includes('save')) {
        action = 'save';
      } else if (lowerCommand.includes('read') || lowerCommand.includes('describe')) {
        action = 'read';
      }

      if (action) {
        return {
          success: true,
          message: `Executed: ${command}`,
          action,
          parameters
        };
      } else {
        return {
          success: false,
          message: `Command not recognized: ${command}`,
          error: 'Unknown command'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: `Error executing command: ${error}`,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }, [preferences.voiceCommandsEnabled]);

  // Context value
  const contextValue: AccessibilityContextValue = {
    preferences,
    devicePreferences,
    isScreenReaderActive,
    isReducedMotion,
    isHighContrast,
    isLargeText,
    currentBreakpoint,
    orientation,
    touchTargetSize,
    hapticFeedback,
    voiceCommands,
    audioFeedback,
    updatePreferences,
    updateDevicePreferences,
    announceToScreenReader,
    triggerHapticFeedback,
    executeVoiceCommand
  };

  return (
    <AccessibilityContext.Provider value={contextValue}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export default AccessibilityProvider;
