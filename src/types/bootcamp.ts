// Aurora Bootcamp System Types

// Core Participant Types
export interface BootcampParticipant {
  id: string;
  userId: string;
  tenantId: string;
  programType: 'fast_track' | 'vip';
  cohortId: string;
  coachId?: string;
  enrollmentDate: string;
  startDate: string;
  completionDate?: string;
  status: 'enrolled' | 'active' | 'completed' | 'dropped';
  completionPercentage: number;
  currentDay?: number;
  currentWeek?: number;
  totalTimeSpent: number; // in minutes
  averageTimePerDay: number; // in minutes
  streakDays: number;
  lastActivityDate: string;
}

// Progress Tracking
export interface BootcampProgress {
  id: string;
  participantId: string;
  programDay: number; // Day 1-5 for Fast Track, Week 1-4 for VIP
  tasksCompleted: string[]; // Array of completed task IDs
  timeSpent: number; // Minutes spent on tasks
  completionDate?: string;
  notes?: string; // Participant notes
  coachNotes?: string; // Private coach observations
  createdAt: string;
  updatedAt: string;
}

// Task Definitions
export interface BootcampTask {
  id: string;
  programType: 'fast_track' | 'vip';
  day: number; // Day 1-5 for Fast Track, Week 1-4 for VIP
  taskNumber: number; // Task 1, 2, 3 within the day
  title: string;
  description: string;
  estimatedTime: number; // in minutes
  category: 'planning' | 'execution' | 'review' | 'practice';
  required: boolean;
  helpVideoUrl?: string;
  helpTranscript?: string;
  resources?: string[]; // URLs to helpful resources
  dependencies?: string[]; // Task IDs that must be completed first
}

// Coaching Sessions
export interface CoachingSession {
  id: string;
  participantId: string;
  coachId: string;
  sessionDate: string;
  time: string;
  duration: number; // in minutes
  sessionType: 'onboarding' | 'weekly_checkin' | 'strategy' | 'troubleshooting' | 'milestone_review';
  status: 'scheduled' | 'completed' | 'no_show' | 'rescheduled' | 'cancelled';
  platform: 'zoom' | 'teams' | 'google_meet' | 'in_person';
  meetingUrl?: string;
  recordingUrl?: string;
  location?: string;
  agenda: string[];
  notes?: string;
  actionItems: string[];
  participantRating?: number; // 1-5 rating of session
  participantFeedback?: string;
  coachRating?: number; // 1-5 rating of participant
  coachFeedback?: string;
  createdAt: string;
  updatedAt: string;
}

// Coach Notes
export interface CoachNote {
  id: string;
  participantId: string;
  sessionId?: string; // Optional: linked to specific session
  type: 'private' | 'public'; // Private: only visible to coaches, Public: visible to participant
  content: string;
  category: 'progress' | 'challenge' | 'achievement' | 'recommendation' | 'general';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
  createdBy: string; // Coach ID
}

// Achievement System
export interface Achievement {
  id: string;
  participantId: string;
  achievementType: string; // e.g., 'daily_completion', 'streak_7', 'perfect_week'
  title: string;
  description: string;
  icon: string; // Emoji or icon identifier
  category: 'daily' | 'streak' | 'milestone' | 'social' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  earned: boolean;
  earnedAt?: string;
  progress?: number;
  maxProgress?: number;
  badgeData?: {
    imageUrl?: string;
    backgroundColor?: string;
    textColor?: string;
  };
}

// Achievement Definitions (templates)
export interface AchievementDefinition {
  id: string;
  achievementType: string;
  title: string;
  description: string;
  icon: string;
  category: 'daily' | 'streak' | 'milestone' | 'social' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  criteria: {
    type: 'task_completion' | 'streak_days' | 'time_spent' | 'social_interaction' | 'custom';
    value: number;
    timeframe?: string; // e.g., 'daily', 'weekly', 'all_time'
    conditions?: Record<string, any>;
  };
  isActive: boolean;
  createdAt: string;
}

// Community Posts
export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  type: 'update' | 'question' | 'celebration' | 'resource' | 'general';
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
  updatedAt: string;
  isAnonymous: boolean;
  isLiked: boolean;
  isEdited: boolean;
  editHistory?: string[];
  status: 'active' | 'hidden' | 'deleted';
}

// Community Comments
export interface CommunityComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  likes: number;
  isLiked: boolean;
  isEdited: boolean;
  parentCommentId?: string; // For nested replies
  status: 'active' | 'hidden' | 'deleted';
}

// Calendar Events
export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  duration: number; // in minutes
  type: 'coaching' | 'group_session' | 'workshop' | 'office_hours' | 'milestone_review' | 'guest_speaker';
  platform: 'zoom' | 'teams' | 'google_meet' | 'in_person';
  meetingUrl?: string;
  location?: string;
  attendees: string[]; // Array of participant/coach IDs
  maxAttendees?: number;
  isRecurring: boolean;
  recurrencePattern?: string; // e.g., 'weekly', 'daily', 'monthly'
  recurrenceEndDate?: string;
  status: 'scheduled' | 'upcoming' | 'in_progress' | 'completed' | 'cancelled';
  createdBy: string; // Coach or admin ID
  createdAt: string;
  updatedAt: string;
}

// Cohort Management
export interface BootcampCohort {
  id: string;
  name: string;
  programType: 'fast_track' | 'vip';
  startDate: string;
  endDate: string;
  maxParticipants: number;
  currentParticipants: number;
  status: 'forming' | 'active' | 'completed' | 'archived';
  coaches: string[]; // Array of coach IDs
  schedule: {
    timezone: string;
    defaultSessionTime: string; // e.g., "10:00 AM"
    defaultSessionDuration: number; // in minutes
    weeklySchedule: {
      monday?: string[];
      tuesday?: string[];
      wednesday?: string[];
      thursday?: string[];
      friday?: string[];
      saturday?: string[];
      sunday?: string[];
    };
  };
  settings: {
    allowAnonymousPosts: boolean;
    requireApprovalForPosts: boolean;
    enablePeerMentoring: boolean;
    maxDailyPosts: number;
  };
  createdAt: string;
  updatedAt: string;
}

// Coach Profiles
export interface Coach {
  id: string;
  userId: string;
  name: string;
  title: string;
  avatar: string;
  bio: string;
  specialties: string[];
  experience: {
    years: number;
    industries: string[];
    certifications: string[];
  };
  rating: number; // Average rating from participants
  totalSessions: number;
  activeParticipants: number;
  maxParticipants: number;
  availability: {
    timezone: string;
    workingHours: {
      start: string;
      end: string;
    };
    availableDays: string[]; // ['monday', 'tuesday', etc.]
    blockedDates: string[]; // Array of ISO date strings
  };
  status: 'active' | 'inactive' | 'on_leave';
  createdAt: string;
  updatedAt: string;
}

// Analytics and Metrics
export interface ParticipantAnalytics {
  participantId: string;
  overallCompletion: number; // Percentage
  dailyProgress: {
    date: string;
    tasksCompleted: number;
    timeSpent: number;
    achievementsEarned: number;
  }[];
  weeklyProgress: {
    week: number;
    tasksCompleted: number;
    timeSpent: number;
    achievementsEarned: number;
    coachSessions: number;
  }[];
  engagementMetrics: {
    totalPosts: number;
    totalComments: number;
    totalLikes: number;
    communityParticipation: number; // Percentage of community activities
    lastActivityDate: string;
  };
  learningPath: {
    currentPhase: string;
    phaseProgress: number;
    nextMilestone: string;
    estimatedCompletionDate: string;
  };
  performanceMetrics: {
    averageTaskCompletionTime: number;
    streakDays: number;
    longestStreak: number;
    totalAchievements: number;
    totalPoints: number;
  };
  updatedAt: string;
}

// Coach Analytics
export interface CoachAnalytics {
  coachId: string;
  participantOverview: {
    totalParticipants: number;
    activeParticipants: number;
    completedParticipants: number;
    averageCompletionRate: number;
  };
  sessionMetrics: {
    totalSessions: number;
    averageSessionRating: number;
    totalSessionTime: number;
    sessionCompletionRate: number;
  };
  participantProgress: {
    participantId: string;
    name: string;
    completionPercentage: number;
    lastActivity: string;
    riskLevel: 'low' | 'medium' | 'high';
    nextMilestone: string;
  }[];
  interventionAlerts: {
    participantId: string;
    alertType: 'inactive' | 'falling_behind' | 'low_engagement' | 'missed_sessions';
    severity: 'low' | 'medium' | 'high';
    description: string;
    createdAt: string;
  }[];
  updatedAt: string;
}

// System Settings and Configuration
export interface BootcampSettings {
  tenantId: string;
  bootcampEnabled: boolean;
  programs: {
    fastTrack: {
      enabled: boolean;
      price: number;
      maxParticipants: number;
      duration: number; // in days
      features: string[];
    };
    vip: {
      enabled: boolean;
      price: number;
      maxParticipants: number;
      duration: number; // in days
      features: string[];
      coachingIncluded: boolean;
      maxCoachingSessions: number;
    };
  };
  features: {
    achievementSystem: boolean;
    communityFeed: boolean;
    peerMentoring: boolean;
    guestSpeakers: boolean;
    resourceLibrary: boolean;
    progressTracking: boolean;
    analytics: boolean;
  };
  notifications: {
    email: boolean;
    sms: boolean;
    inApp: boolean;
    reminderFrequency: 'daily' | 'weekly' | 'custom';
    customReminders: {
      type: string;
      timing: string;
      message: string;
    }[];
  };
  integrations: {
    calendar: {
      google: boolean;
      outlook: boolean;
      ical: boolean;
    };
    video: {
      zoom: boolean;
      teams: boolean;
      meet: boolean;
    };
    payment: {
      stripe: boolean;
      paypal: boolean;
    };
  };
  updatedAt: string;
}

// Learning Paths and Milestones
export interface LearningPath {
  id: string;
  programType: 'fast_track' | 'vip';
  name: string;
  description: string;
  phases: LearningPhase[];
  prerequisites?: string[]; // Other learning path IDs
  estimatedDuration: number; // in days
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LearningPhase {
  id: string;
  name: string;
  description: string;
  order: number;
  duration: number; // in days
  milestones: Milestone[];
  requiredForCompletion: boolean;
}

export interface Milestone {
  id: string;
  name: string;
  description: string;
  order: number;
  type: 'task_completion' | 'assessment' | 'coaching_session' | 'community_engagement';
  criteria: {
    type: string;
    value: number;
    conditions?: Record<string, any>;
  };
  rewards: {
    points: number;
    achievements?: string[];
    unlockContent?: string[];
  };
  isRequired: boolean;
}

// Notifications
export interface Notification {
  id: string;
  userId: string;
  type: 'task_reminder' | 'coaching_session' | 'achievement_earned' | 'community_activity' | 'system_update';
  title: string;
  message: string;
  data?: Record<string, any>;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  isActionable: boolean;
  actionUrl?: string;
  actionText?: string;
  expiresAt?: string;
  createdAt: string;
}

// Resource Library
export interface Resource {
  id: string;
  title: string;
  description: string;
  type: 'document' | 'video' | 'audio' | 'link' | 'template';
  category: 'strategy' | 'pricing' | 'marketing' | 'sales' | 'legal' | 'case_study';
  url: string;
  fileSize?: number;
  duration?: number; // for video/audio in seconds
  tags: string[];
  programType: 'fast_track' | 'vip' | 'both';
  accessLevel: 'public' | 'participant' | 'vip_only' | 'coach_only';
  isActive: boolean;
  downloadCount: number;
  rating: number;
  reviews: ResourceReview[];
  createdAt: string;
  updatedAt: string;
}

export interface ResourceReview {
  id: string;
  resourceId: string;
  participantId: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: string;
}

// Export all types
export type {
  BootcampParticipant,
  BootcampProgress,
  BootcampTask,
  CoachingSession,
  CoachNote,
  Achievement,
  AchievementDefinition,
  CommunityPost,
  CommunityComment,
  CalendarEvent,
  BootcampCohort,
  Coach,
  ParticipantAnalytics,
  CoachAnalytics,
  BootcampSettings,
  LearningPath,
  LearningPhase,
  Milestone,
  Notification,
  Resource,
  ResourceReview
};
