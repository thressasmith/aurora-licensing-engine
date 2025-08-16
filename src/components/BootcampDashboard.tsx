import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Trophy, Target, Zap, Play, Star, Award, BookOpen } from 'lucide-react';
import DailyTaskPanel from './DailyTaskPanel';
import ProgressTracker from './ProgressTracker';
import AchievementSystem from './AchievementSystem';
import CoachingInterface from './CoachingInterface';
import CommunityFeed from './CommunityFeed';
import CalendarIntegration from './CalendarIntegration';

interface BootcampParticipant {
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
}

const BootcampDashboard: React.FC = () => {
  const [participant, setParticipant] = useState<BootcampParticipant | null>(null);
  const [currentDay, setCurrentDay] = useState(1);
  const [currentWeek, setCurrentWeek] = useState(1);
  const [showProgramSelection, setShowProgramSelection] = useState(false);
  const [liveSession, setLiveSession] = useState<{
    isActive: boolean;
    timeRemaining: number;
    nextSession: string;
  }>({
    isActive: false,
    timeRemaining: 0,
    nextSession: ''
  });

  useEffect(() => {
    checkBootcampEnrollment();
    startLiveSession();
  }, []);

  const checkBootcampEnrollment = async () => {
    // Mock data - replace with actual API call
    const mockParticipant: BootcampParticipant = {
      id: '1',
      userId: 'user123',
      tenantId: 'tenant456',
      programType: 'fast_track',
      cohortId: 'cohort-2024-Q1',
      enrollmentDate: '2024-01-15T10:00:00Z',
      startDate: '2024-01-15T10:00:00Z',
      status: 'active',
      completionPercentage: 60
    };
    setParticipant(mockParticipant);
    setCurrentDay(3); // Mock: Day 3
  };

  const startLiveSession = () => {
    // Mock live session countdown
    const now = new Date();
    const nextSession = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now
    
    setLiveSession({
      isActive: true,
      timeRemaining: 7200, // 2 hours in seconds
      nextSession: nextSession.toISOString()
    });

    // Countdown timer
    const timer = setInterval(() => {
      setLiveSession(prev => ({
        ...prev,
        timeRemaining: Math.max(0, prev.timeRemaining - 1)
      }));
    }, 1000);

    return () => clearInterval(timer);
  };

  const handleProgramSelection = async (programType: 'fast_track' | 'vip') => {
    try {
      // API call to enroll participant
      const newParticipant: BootcampParticipant = {
        id: Date.now().toString(),
        userId: 'user123',
        tenantId: 'tenant456',
        programType,
        cohortId: `cohort-${new Date().getFullYear()}-Q${Math.ceil((new Date().getMonth() + 1) / 3)}`,
        enrollmentDate: new Date().toISOString(),
        startDate: new Date().toISOString(),
        status: 'enrolled',
        completionPercentage: 0
      };
      
      setParticipant(newParticipant);
      setShowProgramSelection(false);
      setCurrentDay(1);
      setCurrentWeek(1);
    } catch (error) {
      console.error('Failed to enroll in bootcamp:', error);
    }
  };

  const renderFastTrackDay = (day: number) => {
    const dayConfigs = {
      1: {
        title: "Define Licensing Offer",
        description: "Create your core licensing strategy with guided frameworks",
        tasks: [
          { id: '1.1', title: 'Industry Selection', description: 'Choose your target industry', completed: true },
          { id: '1.2', title: 'Target Audience', description: 'Define your ideal customer persona', completed: true },
          { id: '1.3', title: 'Value Proposition', description: 'Craft your unique value statement', completed: false }
        ]
      },
      2: {
        title: "License & Leverage Calculator™",
        description: "Model pricing scenarios and calculate ROI projections",
        tasks: [
          { id: '2.1', title: 'Pricing Model', description: 'Set your base pricing structure', completed: true },
          { id: '2.2', title: 'ROI Analysis', description: 'Calculate customer ROI and break-even', completed: false },
          { id: '2.3', title: 'Export Models', description: 'Download pricing presentations', completed: false }
        ]
      },
      3: {
        title: "One-Pager Generation",
        description: "Create professional marketing materials with AI assistance",
        tasks: [
          { id: '3.1', title: 'Content Creation', description: 'Generate your one-pager content', completed: true },
          { id: '3.2', title: 'Visual Design', description: 'Customize layout and branding', completed: false },
          { id: '3.3', title: 'Final Review', description: 'Review and approve final version', completed: false }
        ]
      },
      4: {
        title: "7-Slide Deck Creation",
        description: "Build compelling presentation materials for prospects",
        tasks: [
          { id: '4.1', title: 'Slide Structure', description: 'Create slide outline and flow', completed: false },
          { id: '4.2', title: 'Content Development', description: 'Develop slide content and visuals', completed: false },
          { id: '4.3', title: 'Presentation Mode', description: 'Practice with speaker notes', completed: false }
        ]
      },
      5: {
        title: "Live Pitch Practice & Templates",
        description: "Perfect your pitch and set up outreach systems",
        tasks: [
          { id: '5.1', title: 'Pitch Practice', description: 'Record and review your pitch', completed: false },
          { id: '5.2', title: 'Email Templates', description: 'Create prospect outreach templates', completed: false },
          { id: '5.3', title: 'Implementation Plan', description: 'Plan your post-bootcamp execution', completed: false }
        ]
      }
    };

    const config = dayConfigs[day as keyof typeof dayConfigs];
    if (!config) return null;

    return (
      <DailyTaskPanel
        day={day}
        title={config.title}
        description={config.description}
        tasks={config.tasks}
        onTaskComplete={(taskId) => {
          // Handle task completion
          console.log(`Task ${taskId} completed`);
        }}
      />
    );
  };

  const renderVIPWeek = (week: number) => {
    const weekConfigs = {
      1: {
        title: "Foundation Building",
        description: "Deep-dive licensing strategy and market research",
        milestones: [
          'Licensing strategy development',
          'Market research and competitive analysis',
          'Advanced pricing model creation',
          'Initial outreach list development'
        ]
      },
      2: {
        title: "Content Development",
        description: "Professional asset creation and brand development",
        milestones: [
          'Professional asset creation and refinement',
          'Brand development and visual identity',
          'Advanced proposal templates',
          'Case study development'
        ]
      },
      3: {
        title: "Go-to-Market Strategy",
        description: "Sales process optimization and partnership planning",
        milestones: [
          'Sales process optimization',
          'Partnership development planning',
          'Marketing automation setup',
          'Lead generation system implementation'
        ]
      },
      4: {
        title: "Launch & Optimization",
        description: "Live market entry with coach support and optimization",
        milestones: [
          'Live market entry with coach support',
          'Real-time strategy adjustments',
          'Performance analytics review',
          'Scaling plan development'
        ]
      }
    };

    const config = weekConfigs[week as keyof typeof weekConfigs];
    if (!config) return null;

    return (
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Week {week}: {config.title}</h3>
            <p className="text-gray-600">{config.description}</p>
          </div>
          <div className="flex items-center space-x-2">
            <BookOpen className="w-6 h-6 text-blue-600" />
            <span className="text-sm font-medium text-blue-600">VIP Program</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {config.milestones.map((milestone, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
              <span className="text-sm text-gray-700">{milestone}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!participant) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Join Aurora Bootcamp</h2>
            <p className="text-gray-600 mb-6">
              Choose your path to licensing success with our proven bootcamp programs
            </p>
            
            <div className="space-y-3">
              <button
                onClick={() => handleProgramSelection('fast_track')}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <Zap className="w-5 h-5" />
                <span>5-Day Fast Track</span>
              </button>
              
              <button
                onClick={() => handleProgramSelection('vip')}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-700 transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <Star className="w-5 h-5" />
                <span>30-Day VIP Program</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Live Session Header */}
      {liveSession.isActive && (
        <div className="bg-red-600 text-white py-2 px-4 text-center">
          <div className="flex items-center justify-center space-x-2">
            <Play className="w-4 h-4 animate-pulse" />
            <span className="font-semibold">LIVE SESSION</span>
            <span>•</span>
            <span>Next: {new Date(liveSession.nextSession).toLocaleTimeString()}</span>
            <span>•</span>
            <span>{Math.floor(liveSession.timeRemaining / 60)}:{(liveSession.timeRemaining % 60).toString().padStart(2, '0')}</span>
          </div>
        </div>
      )}

      {/* Main Dashboard */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Aurora Bootcamp</h1>
              <p className="text-gray-600 mt-1">
                {participant.programType === 'fast_track' ? '5-Day Fast Track' : '30-Day VIP Program'} • 
                Cohort: {participant.cohortId}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Completion</p>
                <p className="text-2xl font-bold text-blue-600">{participant.completionPercentage}%</p>
              </div>
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Trophy className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <ProgressTracker participant={participant} currentDay={currentDay} currentWeek={currentWeek} />
          <AchievementSystem participantId={participant.id} />
          {participant.programType === 'vip' && (
            <CoachingInterface participantId={participant.id} coachId={participant.coachId} />
          )}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily/Weekly Tasks */}
          <div className="lg:col-span-2">
            {participant.programType === 'fast_track' ? (
              renderFastTrackDay(currentDay)
            ) : (
              renderVIPWeek(currentWeek)
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <CalendarIntegration participantId={participant.id} />
            <CommunityFeed participantId={participant.id} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BootcampDashboard;
