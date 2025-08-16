import React, { useState, useEffect, useRef } from 'react';
import { 
  ActiveSession, 
  CursorPosition, 
  UserRole,
  USER_COLORS 
} from '../types/collaboration';

interface LivePresenceProps {
  draftId: string;
  currentUserId: string;
  activeSessions: ActiveSession[];
  onCursorUpdate: (position: CursorPosition) => void;
  onUserTyping: (isTyping: boolean) => void;
}

interface RemoteCursorProps {
  session: ActiveSession;
  isVisible: boolean;
}

const RemoteCursor: React.FC<RemoteCursorProps> = ({ session, isVisible }) => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<CursorPosition | null>(null);

  useEffect(() => {
    if (session.cursorPosition) {
      setPosition(session.cursorPosition);
    }
  }, [session.cursorPosition]);

  if (!isVisible || !position) return null;

  return (
    <div
      ref={cursorRef}
      className="fixed pointer-events-none z-50 transition-all duration-100"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)'
      }}
    >
      {/* Cursor pointer */}
      <div
        className="w-4 h-6 relative"
        style={{ color: session.userInfo.color }}
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M7 2l17 9.5L7 22V2z" />
        </svg>
      </div>
      
      {/* User label */}
      <div
        className="absolute top-6 left-0 bg-white border border-gray-200 rounded-lg px-2 py-1 shadow-lg whitespace-nowrap"
        style={{ borderColor: session.userInfo.color }}
      >
        <div className="flex items-center space-x-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: session.userInfo.color }}
          />
          <span className="text-sm font-medium text-gray-900">
            {session.userInfo.name}
          </span>
          {session.userInfo.isTyping && (
            <span className="text-xs text-gray-500">typing...</span>
          )}
        </div>
      </div>
    </div>
  );
};

export const LivePresence: React.FC<LivePresenceProps> = ({
  draftId,
  currentUserId,
  activeSessions,
  onCursorUpdate,
  onUserTyping
}) => {
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const [showPresenceBar, setShowPresenceBar] = useState(true);
  const [currentSection, setCurrentSection] = useState<string>('Overview');

  // Filter out current user's session
  const otherSessions = activeSessions.filter(s => s.userId !== currentUserId);

  // Handle typing events
  const handleTyping = () => {
    setIsTyping(true);
    onUserTyping(true);

    // Clear existing timeout
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    // Set new timeout to stop typing indicator
    const timeout = setTimeout(() => {
      setIsTyping(false);
      onUserTyping(false);
    }, 2000);

    setTypingTimeout(timeout);
  };

  // Handle cursor movement
  const handleCursorMove = (event: MouseEvent) => {
    const position: CursorPosition = {
      x: event.clientX,
      y: event.clientY,
      slideIndex: 0, // In real app, get current slide index
      elementId: (event.target as HTMLElement)?.id,
      selectionStart: window.getSelection()?.anchorOffset,
      selectionEnd: window.getSelection()?.focusOffset
    };

    onCursorUpdate(position);
  };

  // Add event listeners for typing and cursor movement
  useEffect(() => {
    const textInputs = document.querySelectorAll('input, textarea, [contenteditable="true"]');
    
    textInputs.forEach(input => {
      input.addEventListener('input', handleTyping);
      input.addEventListener('keydown', handleTyping);
    });

    document.addEventListener('mousemove', handleCursorMove);

    return () => {
      textInputs.forEach(input => {
        input.removeEventListener('input', handleTyping);
        input.removeEventListener('keydown', handleTyping);
      });
      document.removeEventListener('mousemove', handleCursorMove);
      
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
    };
  }, [typingTimeout]);

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
    };
  }, [typingTimeout]);

  return (
    <>
      {/* Live Presence Bar */}
      {showPresenceBar && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-white border border-gray-200 rounded-lg shadow-lg px-4 py-2 z-40">
          <div className="flex items-center space-x-3">
            {/* Current user indicator */}
            <div className="flex items-center space-x-2">
              <div
                className="w-3 h-3 rounded-full bg-green-500 animate-pulse"
                title="You are online"
              />
              <span className="text-sm font-medium text-gray-900">You</span>
              {isTyping && (
                <span className="text-xs text-gray-500">typing...</span>
              )}
            </div>

            {/* Other users */}
            {otherSessions.map(session => (
              <div key={session.id} className="flex items-center space-x-2">
                <div
                  className="w-3 h-3 rounded-full animate-pulse"
                  style={{ backgroundColor: session.userInfo.color }}
                  title={`${session.userInfo.name} is online`}
                />
                <span className="text-sm text-gray-700">
                  {session.userInfo.name}
                </span>
                {session.userInfo.isTyping && (
                  <span className="text-xs text-gray-500">typing...</span>
                )}
              </div>
            ))}

            {/* User count */}
            <div className="text-xs text-gray-500 border-l border-gray-200 pl-3">
              {activeSessions.length} online
            </div>

            {/* Toggle button */}
            <button
              onClick={() => setShowPresenceBar(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Show presence bar button when hidden */}
      {!showPresenceBar && (
        <button
          onClick={() => setShowPresenceBar(true)}
          className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 z-40 hover:bg-gray-50"
        >
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-sm text-gray-700">{activeSessions.length} online</span>
          </div>
        </button>
      )}

      {/* Remote cursors */}
      {otherSessions.map(session => (
        <RemoteCursor
          key={session.id}
          session={session}
          isVisible={!!session.cursorPosition}
        />
      ))}

      {/* Activity Feed (optional) */}
      {otherSessions.length > 0 && (
        <div className="fixed bottom-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg p-3 max-w-xs z-40">
          <div className="text-xs font-medium text-gray-700 mb-2">Recent Activity</div>
          <div className="space-y-1">
            {otherSessions.slice(0, 3).map(session => (
              <div key={session.id} className="text-xs text-gray-600">
                <span className="font-medium">{session.userInfo.name}</span>
                {session.userInfo.currentSection && (
                  <span> is editing {session.userInfo.currentSection}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

// User Avatar Component
interface UserAvatarProps {
  userId: string;
  name: string;
  avatar?: string;
  size?: 'sm' | 'md' | 'lg';
  showStatus?: boolean;
  isOnline?: boolean;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  userId,
  name,
  avatar,
  size = 'md',
  showStatus = false,
  isOnline = false
}) => {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getUserColor = (userId: string) => {
    const hash = userId.split('').reduce((a, b) => {
      a = ((a << 5) - a + b.charCodeAt(0)) & 0xffffffff;
      return a;
    }, 0);
    return USER_COLORS[Math.abs(hash) % USER_COLORS.length];
  };

  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-12 h-12 text-lg'
  };

  return (
    <div className="relative inline-block">
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          className={`${sizeClasses[size]} rounded-full object-cover`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-medium text-white`}
          style={{ backgroundColor: getUserColor(userId) }}
        >
          {getInitials(name)}
        </div>
      )}
      
      {showStatus && (
        <div
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
            isOnline ? 'bg-green-500' : 'bg-gray-400'
          }`}
        />
      )}
    </div>
  );
};

// User Presence Chip Component
interface UserPresenceChipProps {
  session: ActiveSession;
  onClick?: () => void;
}

export const UserPresenceChip: React.FC<UserPresenceChipProps> = ({ session, onClick }) => {
  return (
    <div
      className={`flex items-center space-x-2 px-3 py-2 rounded-full border cursor-pointer transition-all duration-200 hover:shadow-md ${
        onClick ? 'hover:scale-105' : ''
      }`}
      style={{ borderColor: session.userInfo.color }}
      onClick={onClick}
    >
      <UserAvatar
        userId={session.userId}
        name={session.userInfo.name}
        avatar={session.userInfo.avatar}
        size="sm"
        showStatus
        isOnline={true}
      />
      
      <div className="flex flex-col">
        <span className="text-sm font-medium text-gray-900">
          {session.userInfo.name}
        </span>
        <span className="text-xs text-gray-500">
          {session.userInfo.currentSection || 'Overview'}
        </span>
      </div>

      {session.userInfo.isTyping && (
        <div className="flex space-x-1">
          <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" />
          <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
          <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
        </div>
      )}
    </div>
  );
};
