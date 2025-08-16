// Aurora Accessibility & Mobile Responsiveness Types
// Comprehensive support for WCAG 2.1 AA compliance and mobile-first design

// Breakpoint definitions
export type Breakpoint = 'mobile' | 'tablet' | 'desktop' | 'large';
export type DeviceType = 'phone' | 'tablet' | 'desktop';
export type Orientation = 'portrait' | 'landscape' | 'auto';

// Touch target sizes
export type TouchTargetSize = 'small' | 'standard' | 'large' | 'extra-large';

// Accessibility preferences
export interface AccessibilityPreferences {
  id: string;
  userId: string;
  highContrastMode: boolean;
  reducedMotion: boolean;
  largeTextSize: boolean;
  screenReaderOptimized: boolean;
  keyboardNavigationOnly: boolean;
  voiceCommandsEnabled: boolean;
  audioFeedbackEnabled: boolean;
  customColorScheme?: CustomColorScheme;
  fontSizeMultiplier: number; // 0.5 to 3.0
  animationSpeedMultiplier: number; // 0.1 to 5.0
  touchTargetSize: TouchTargetSize;
  hapticFeedbackEnabled: boolean;
  orientationLock: Orientation;
  createdAt: string;
  updatedAt: string;
}

// Custom color scheme for accessibility
export interface CustomColorScheme {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  error: string;
  success: string;
  warning: string;
  info: string;
}

// Mobile device preferences
export interface MobileDevicePreferences {
  id: string;
  userId: string;
  deviceId: string;
  deviceType: DeviceType;
  screenResolution: string;
  screenDensity: number;
  touchSupport: boolean;
  hapticSupport: boolean;
  gyroscopeSupport: boolean;
  accelerometerSupport: boolean;
  preferredBreakpoint: Breakpoint;
  lastUsedAt: string;
  createdAt: string;
}

// Voice command patterns
export interface VoiceCommandPattern {
  id: string;
  userId: string;
  commandPattern: string;
  successCount: number;
  failureCount: number;
  lastUsedAt: string;
  createdAt: string;
}

// Gesture preferences
export interface GesturePreference {
  id: string;
  userId: string;
  gestureType: GestureType;
  gestureAction: string;
  enabled: boolean;
  sensitivity: number; // 0.1 to 2.0
  hapticFeedback: boolean;
  createdAt: string;
  updatedAt: string;
}

// Gesture types
export type GestureType = 
  | 'swipe_left' 
  | 'swipe_right' 
  | 'swipe_up' 
  | 'swipe_down'
  | 'pinch_in' 
  | 'pinch_out' 
  | 'long_press' 
  | 'double_tap'
  | 'rotate' 
  | 'shake';

// Accessibility usage tracking
export interface AccessibilityUsage {
  id: string;
  userId: string;
  featureUsed: AccessibilityFeature;
  usageContext: string;
  sessionDuration?: number;
  successRate?: number;
  deviceType?: DeviceType;
  osPlatform?: string;
  browserInfo?: BrowserInfo;
  accessibilityFeatures?: string[];
  createdAt: string;
}

// Accessibility features
export type AccessibilityFeature = 
  | 'screen_reader'
  | 'voice_command'
  | 'touch_gesture'
  | 'keyboard_navigation'
  | 'high_contrast'
  | 'reduced_motion'
  | 'large_text'
  | 'haptic_feedback'
  | 'audio_feedback'
  | 'gesture_navigation';

// Browser information
export interface BrowserInfo {
  userAgent: string;
  browser: string;
  version: string;
  platform: string;
  capabilities: BrowserCapabilities;
}

// Browser capabilities
export interface BrowserCapabilities {
  touch: boolean;
  webGL: boolean;
  serviceWorker: boolean;
  webSpeech: boolean;
  webAudio: boolean;
  webRTC: boolean;
  webAssembly: boolean;
  webShare: boolean;
  webPush: boolean;
}

// Screen reader announcements
export interface ScreenReaderAnnouncement {
  id: string;
  message: string;
  priority: 'polite' | 'assertive';
  timeout?: number;
  createdAt: string;
}

// Voice command interface
export interface VoiceCommand {
  id: string;
  command: string;
  action: VoiceCommandAction;
  parameters: Record<string, any>;
  confidence: number;
  timestamp: string;
}

// Voice command actions
export type VoiceCommandAction = 
  | 'navigate'
  | 'create'
  | 'edit'
  | 'delete'
  | 'apply'
  | 'reject'
  | 'preview'
  | 'save'
  | 'share'
  | 'export'
  | 'filter'
  | 'search'
  | 'read'
  | 'describe';

// Touch gesture events
export interface TouchGestureEvent {
  type: GestureType;
  direction?: 'left' | 'right' | 'up' | 'down';
  distance: number;
  velocity: number;
  duration: number;
  centerPoint: { x: number; y: number };
  timestamp: number;
}

// Haptic feedback patterns
export interface HapticPattern {
  type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';
  duration: number;
  intensity: number; // 0.0 to 1.0
}

// Responsive layout configuration
export interface ResponsiveLayoutConfig {
  breakpoints: Record<Breakpoint, number>;
  containerMaxWidths: Record<Breakpoint, string>;
  spacing: Record<Breakpoint, Record<string, string>>;
  typography: Record<Breakpoint, Record<string, string>>;
}

// Accessibility context
export interface AccessibilityContextValue {
  preferences: AccessibilityPreferences | null;
  devicePreferences: MobileDevicePreferences | null;
  isScreenReaderActive: boolean;
  isReducedMotion: boolean;
  isHighContrast: boolean;
  isLargeText: boolean;
  currentBreakpoint: Breakpoint;
  orientation: Orientation;
  touchTargetSize: TouchTargetSize;
  hapticFeedback: boolean;
  voiceCommands: boolean;
  audioFeedback: boolean;
  updatePreferences: (updates: Partial<AccessibilityPreferences>) => void;
  updateDevicePreferences: (updates: Partial<MobileDevicePreferences>) => void;
  announceToScreenReader: (message: string, priority?: 'polite' | 'assertive') => void;
  triggerHapticFeedback: (pattern: HapticPattern) => void;
  executeVoiceCommand: (command: string) => Promise<VoiceCommandResult>;
}

// Voice command result
export interface VoiceCommandResult {
  success: boolean;
  message: string;
  action?: VoiceCommandAction;
  parameters?: Record<string, any>;
  error?: string;
}

// Mobile navigation state
export interface MobileNavigationState {
  isBottomSheetOpen: boolean;
  isFABVisible: boolean;
  activeTab: string;
  gestureHistory: TouchGestureEvent[];
  hapticEnabled: boolean;
}

// Accessibility testing results
export interface AccessibilityTestResult {
  testName: string;
  category: 'wcag' | 'mobile' | 'voice' | 'gesture';
  status: 'pass' | 'fail' | 'warning';
  description: string;
  recommendations: string[];
  timestamp: string;
}

// Performance metrics for mobile
export interface MobilePerformanceMetrics {
  touchResponseTime: number; // milliseconds
  animationFrameRate: number; // FPS
  memoryUsage: number; // MB
  batteryImpact: 'low' | 'medium' | 'high';
  networkEfficiency: number; // 0.0 to 1.0
  timestamp: string;
}

// Offline capability tracking
export interface OfflineCapability {
  feature: string;
  available: boolean;
  dataSize?: number; // bytes
  lastSync?: string;
  syncRequired: boolean;
}

// Export all types
export type {
  AccessibilityPreferences as default,
  AccessibilityPreferences,
  MobileDevicePreferences,
  VoiceCommandPattern,
  GesturePreference,
  AccessibilityUsage,
  ScreenReaderAnnouncement,
  VoiceCommand,
  TouchGestureEvent,
  HapticPattern,
  ResponsiveLayoutConfig,
  AccessibilityContextValue,
  VoiceCommandResult,
  MobileNavigationState,
  AccessibilityTestResult,
  MobilePerformanceMetrics,
  OfflineCapability
};
