import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Home, 
  Search, 
  Plus, 
  Settings, 
  User, 
  ChevronUp, 
  ChevronDown,
  Menu,
  X,
  Bell,
  MessageCircle,
  BarChart3,
  FileText,
  Lightbulb
} from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { TouchGestureEvent, GestureType } from '../../types/accessibility';

interface MobileNavigationProps {
  currentRoute: string;
  onRouteChange: (route: string) => void;
  className?: string;
}

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  route: string;
  badge?: number;
  disabled?: boolean;
}

const MobileNavigation: React.FC<MobileNavigationProps> = ({
  currentRoute,
  onRouteChange,
  className = ''
}) => {
  const { 
    currentBreakpoint, 
    hapticFeedback, 
    triggerHapticFeedback,
    announceToScreenReader 
  } = useAccessibility();

  // State management
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);
  const [isFABVisible, setIsFABVisible] = useState(true);
  const [activeTab, setActiveTab] = useState(currentRoute);
  const [gestureHistory, setGestureHistory] = useState<TouchGestureEvent[]>([]);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showQuickActions, setShowQuickActions] = useState(false);

  // Refs
  const bottomSheetRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const touchEndRef = useRef<{ x: number; y: number; time: number } | null>(null);

  // Navigation items
  const navigationItems: NavigationItem[] = [
    { id: 'home', label: 'Home', icon: Home, route: '/', badge: 0 },
    { id: 'proposals', label: 'Proposals', icon: FileText, route: '/proposals', badge: 3 },
    { id: 'suggestions', label: 'AI Suggestions', icon: Lightbulb, route: '/suggestions', badge: 5 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, route: '/analytics', badge: 0 },
    { id: 'messages', label: 'Messages', icon: MessageCircle, route: '/messages', badge: 2 },
    { id: 'notifications', label: 'Notifications', icon: Bell, route: '/notifications', badge: 1 },
    { id: 'search', label: 'Search', icon: Search, route: '/search', badge: 0 },
    { id: 'profile', label: 'Profile', icon: User, route: '/profile', badge: 0 },
    { id: 'settings', label: 'Settings', icon: Settings, route: '/settings', badge: 0 }
  ];

  // Quick actions for FAB
  const quickActions = [
    { id: 'new-proposal', label: 'New Proposal', icon: Plus, action: () => onRouteChange('/proposals/new') },
    { id: 'ai-suggestions', label: 'AI Suggestions', icon: Lightbulb, action: () => onRouteChange('/suggestions') },
    { id: 'quick-search', label: 'Quick Search', icon: Search, action: () => onRouteChange('/search') },
    { id: 'notifications', label: 'Notifications', icon: Bell, action: () => onRouteChange('/notifications') }
  ];

  // Handle scroll for FAB visibility
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollingDown = currentScrollY > lastScrollY;
      const scrollingUp = currentScrollY < lastScrollY;
      
      if (scrollingDown && currentScrollY > 100) {
        setIsFABVisible(false);
      } else if (scrollingUp || currentScrollY < 100) {
        setIsFABVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  // Touch gesture handling
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now()
    };
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStartRef.current) return;

    touchEndRef.current = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY,
      time: Date.now()
    };

    const start = touchStartRef.current;
    const end = touchEndRef.current;
    
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const deltaTime = end.time - start.time;
    
    // Minimum distance and time for gesture recognition
    const minDistance = 50;
    const minTime = 100;
    const maxTime = 1000;
    
    if (deltaTime < minTime || deltaTime > maxTime) return;
    
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    if (distance < minDistance) return;
    
    // Determine gesture type
    let gestureType: GestureType | null = null;
    let direction: 'left' | 'right' | 'up' | 'down' | null = null;
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal gesture
      if (deltaX > 0) {
        gestureType = 'swipe_right';
        direction = 'right';
      } else {
        gestureType = 'swipe_left';
        direction = 'left';
      }
    } else {
      // Vertical gesture
      if (deltaY > 0) {
        gestureType = 'swipe_down';
        direction = 'down';
      } else {
        gestureType = 'swipe_up';
        direction = 'up';
      }
    }
    
    // Handle gesture
    if (gestureType) {
      handleGesture(gestureType, direction, distance, deltaTime);
    }
    
    // Reset touch refs
    touchStartRef.current = null;
    touchEndRef.current = null;
  }, []);

  // Handle gestures
  const handleGesture = useCallback((type: GestureType, direction: string, distance: number, duration: number) => {
    const gestureEvent: TouchGestureEvent = {
      type,
      direction: direction as any,
      distance,
      velocity: distance / duration,
      duration,
      centerPoint: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
      timestamp: Date.now()
    };

    // Add to gesture history
    setGestureHistory(prev => [gestureEvent, ...prev.slice(0, 9)]);

    // Haptic feedback
    if (hapticFeedback) {
      triggerHapticFeedback({ type: 'light', duration: 50, intensity: 0.3 });
    }

    // Handle specific gestures
    switch (type) {
      case 'swipe_up':
        if (distance > 100) {
          setIsBottomSheetOpen(true);
          announceToScreenReader('Bottom navigation opened', 'polite');
        }
        break;
      case 'swipe_down':
        if (distance > 100) {
          setIsBottomSheetOpen(false);
          announceToScreenReader('Bottom navigation closed', 'polite');
        }
        break;
      case 'swipe_left':
        // Navigate to next tab
        const currentIndex = navigationItems.findIndex(item => item.route === currentRoute);
        if (currentIndex < navigationItems.length - 1) {
          const nextRoute = navigationItems[currentIndex + 1].route;
          onRouteChange(nextRoute);
          announceToScreenReader(`Navigated to ${navigationItems[currentIndex + 1].label}`, 'polite');
        }
        break;
      case 'swipe_right':
        // Navigate to previous tab
        const prevIndex = navigationItems.findIndex(item => item.route === currentRoute);
        if (prevIndex > 0) {
          const prevRoute = navigationItems[prevIndex - 1].route;
          onRouteChange(prevRoute);
          announceToScreenReader(`Navigated to ${navigationItems[prevIndex - 1].label}`, 'polite');
        }
        break;
    }
  }, [hapticFeedback, triggerHapticFeedback, announceToScreenReader, currentRoute, navigationItems, onRouteChange]);

  // Handle navigation item click
  const handleNavigationClick = useCallback((item: NavigationItem) => {
    if (item.disabled) return;

    onRouteChange(item.route);
    setActiveTab(item.route);
    setIsBottomSheetOpen(false);
    
    // Haptic feedback
    if (hapticFeedback) {
      triggerHapticFeedback({ type: 'light', duration: 100, intensity: 0.5 });
    }
    
    announceToScreenReader(`Navigated to ${item.label}`, 'polite');
  }, [onRouteChange, hapticFeedback, triggerHapticFeedback, announceToScreenReader]);

  // Handle FAB click
  const handleFABClick = useCallback(() => {
    setShowQuickActions(!showQuickActions);
    
    // Haptic feedback
    if (hapticFeedback) {
      triggerHapticFeedback({ type: 'medium', duration: 150, intensity: 0.6 });
    }
    
    announceToScreenReader(showQuickActions ? 'Quick actions closed' : 'Quick actions opened', 'polite');
  }, [showQuickActions, hapticFeedback, triggerHapticFeedback, announceToScreenReader]);

  // Handle quick action click
  const handleQuickActionClick = useCallback((action: typeof quickActions[0]) => {
    action.action();
    setShowQuickActions(false);
    
    // Haptic feedback
    if (hapticFeedback) {
      triggerHapticFeedback({ type: 'success', duration: 200, intensity: 0.7 });
    }
    
    announceToScreenReader(`Quick action: ${action.label}`, 'polite');
  }, [hapticFeedback, triggerHapticFeedback, announceToScreenReader]);

  // Close bottom sheet on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isBottomSheetOpen) {
        setIsBottomSheetOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isBottomSheetOpen]);

  // Only show on mobile/tablet
  if (currentBreakpoint === 'desktop' || currentBreakpoint === 'large') {
    return null;
  }

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav 
        className={`fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 ${className}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-around px-2 py-2">
          {navigationItems.slice(0, 5).map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigationClick(item)}
              disabled={item.disabled}
              className={`flex flex-col items-center justify-center w-16 h-16 rounded-lg transition-colors ${
                activeTab === item.route
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              aria-label={item.label}
              aria-current={activeTab === item.route ? 'page' : undefined}
            >
              <item.icon className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
              {item.badge && item.badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Floating Action Button */}
      <button
        ref={fabRef}
        onClick={handleFABClick}
        className={`fixed right-4 bottom-20 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg transition-all duration-300 z-50 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 ${
          isFABVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
        aria-label="Quick actions"
        aria-expanded={showQuickActions}
      >
        <Plus className="w-6 h-6 mx-auto" />
      </button>

      {/* Quick Actions Menu */}
      {showQuickActions && (
        <div className="fixed right-4 bottom-36 space-y-2 z-50">
          {quickActions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleQuickActionClick(action)}
              className="w-12 h-12 bg-white text-gray-700 rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
              aria-label={action.label}
            >
              <action.icon className="w-5 h-5" />
            </button>
          ))}
        </div>
      )}

      {/* Bottom Sheet */}
      {isBottomSheetOpen && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setIsBottomSheetOpen(false)}
            aria-hidden="true"
          />
          
          {/* Sheet */}
          <div
            ref={bottomSheetRef}
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl max-h-[80vh] overflow-hidden"
            role="dialog"
            aria-label="Navigation menu"
            aria-modal="true"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1 bg-gray-300 rounded-full" />
            </div>
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Navigation</h2>
              <p className="text-sm text-gray-600">Swipe down to close</p>
            </div>
            
            {/* Navigation Items */}
            <div className="px-6 py-4 space-y-2 max-h-96 overflow-y-auto">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigationClick(item)}
                  disabled={item.disabled}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === item.route
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                  aria-label={item.label}
                  aria-current={activeTab === item.route ? 'page' : undefined}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
            
            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
              <p className="text-xs text-gray-500 text-center">
                Swipe gestures: Left/Right to navigate, Up to open menu, Down to close
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Gesture History Debug (only in development) */}
      {process.env.NODE_ENV === 'development' && gestureHistory.length > 0 && (
        <div className="fixed top-4 left-4 bg-black bg-opacity-75 text-white p-2 rounded text-xs z-50">
          <div>Last Gesture: {gestureHistory[0]?.type}</div>
          <div>Direction: {gestureHistory[0]?.direction}</div>
          <div>Distance: {Math.round(gestureHistory[0]?.distance || 0)}px</div>
        </div>
      )}
    </>
  );
};

export default MobileNavigation;
