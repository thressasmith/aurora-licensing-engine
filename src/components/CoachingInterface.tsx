import React, { useState } from 'react';
import { Calendar, Clock, Video, MessageSquare, Plus, Edit, Trash2, Users, Star } from 'lucide-react';

interface CoachingInterfaceProps {
  participantId: string;
  coachId?: string;
}

interface CoachingSession {
  id: string;
  date: string;
  time: string;
  duration: number;
  type: 'onboarding' | 'weekly_checkin' | 'strategy' | 'troubleshooting';
  status: 'scheduled' | 'completed' | 'no_show' | 'rescheduled';
  platform: 'zoom' | 'teams' | 'google_meet';
  meetingUrl?: string;
  recordingUrl?: string;
  agenda: string[];
  notes?: string;
  actionItems: string[];
}

interface CoachNote {
  id: string;
  type: 'private' | 'public';
  content: string;
  createdAt: string;
  updatedAt: string;
}

const CoachingInterface: React.FC<CoachingInterfaceProps> = ({ participantId, coachId }) => {
  const [activeTab, setActiveTab] = useState<'sessions' | 'notes'>('sessions');
  const [showAddSession, setShowAddSession] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);
  const [editingNote, setEditingNote] = useState<CoachNote | null>(null);

  // Mock data - replace with API calls
  const mockCoach = {
    id: 'coach123',
    name: 'Sarah Johnson',
    title: 'Senior Licensing Strategist',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    rating: 4.9,
    sessionsCompleted: 47,
    specialties: ['B2B Licensing', 'Enterprise Deals', 'Market Entry']
  };

  const mockSessions: CoachingSession[] = [
    {
      id: '1',
      date: '2024-01-20',
      time: '10:00 AM',
      duration: 60,
      type: 'weekly_checkin',
      status: 'scheduled',
      platform: 'zoom',
      meetingUrl: 'https://zoom.us/j/123456789',
      agenda: [
        'Review last week\'s progress',
        'Discuss pricing strategy challenges',
        'Plan next week\'s milestones'
      ],
      actionItems: []
    },
    {
      id: '2',
      date: '2024-01-13',
      time: '2:00 PM',
      duration: 45,
      type: 'strategy',
      status: 'completed',
      platform: 'teams',
      recordingUrl: 'https://teams.microsoft.com/recording/123',
      agenda: [
        'Market research findings',
        'Competitive analysis review',
        'Go-to-market strategy refinement'
      ],
      notes: 'Great progress on market research. Focus on differentiating factors and pricing positioning.',
      actionItems: [
        'Complete competitive analysis by Friday',
        'Draft initial outreach emails',
        'Schedule follow-up session next week'
      ]
    },
    {
      id: '3',
      date: '2024-01-06',
      time: '11:00 AM',
      duration: 60,
      type: 'onboarding',
      status: 'completed',
      platform: 'google_meet',
      agenda: [
        'Program overview and expectations',
        'Goal setting and milestone planning',
        'Resource access and tools introduction'
      ],
      notes: 'Excellent initial assessment. Clear goals and strong foundation for success.',
      actionItems: [
        'Complete Day 1 tasks by end of week',
        'Review resource library',
        'Set up tracking systems'
      ]
    }
  ];

  const mockNotes: CoachNote[] = [
    {
      id: '1',
      type: 'private',
      content: 'Participant shows strong analytical skills but needs confidence building in sales conversations. Recommend role-playing exercises.',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      type: 'public',
      content: 'Great progress on pricing model development. The tiered approach aligns well with market expectations.',
      createdAt: '2024-01-13T14:00:00Z',
      updatedAt: '2024-01-13T14:00:00Z'
    },
    {
      id: '3',
      type: 'private',
      content: 'Follow up on action items from last session. Participant may need additional support with technical aspects.',
      createdAt: '2024-01-10T16:45:00Z',
      updatedAt: '2024-01-10T16:45:00Z'
    }
  ];

  const getSessionTypeColor = (type: string) => {
    switch (type) {
      case 'onboarding': return 'bg-blue-100 text-blue-800';
      case 'weekly_checkin': return 'bg-green-100 text-green-800';
      case 'strategy': return 'bg-purple-100 text-purple-800';
      case 'troubleshooting': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSessionStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'no_show': return 'bg-red-100 text-red-800';
      case 'rescheduled': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'zoom': return '🔵';
      case 'teams': return '🔷';
      case 'google_meet': return '🟢';
      default: return '📹';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const upcomingSessions = mockSessions.filter(s => s.status === 'scheduled');
  const completedSessions = mockSessions.filter(s => s.status === 'completed');

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">Coaching Interface</h3>
        <div className="flex items-center space-x-2">
          <Users className="w-5 h-5 text-blue-600" />
          <span className="text-sm text-blue-600 font-medium">VIP Program</span>
        </div>
      </div>

      {/* Coach Info */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-6">
        <div className="flex items-center space-x-4">
          <img
            src={mockCoach.avatar}
            alt={mockCoach.name}
            className="w-16 h-16 rounded-full border-4 border-white shadow-lg"
          />
          <div className="flex-1">
            <h4 className="text-lg font-bold text-gray-900">{mockCoach.name}</h4>
            <p className="text-sm text-gray-600 mb-2">{mockCoach.title}</p>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="text-gray-700">{mockCoach.rating}</span>
              </div>
              <span className="text-gray-500">•</span>
              <span className="text-gray-700">{mockCoach.sessionsCompleted} sessions</span>
            </div>
          </div>
          <div className="text-right">
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
              <MessageSquare className="w-4 h-4" />
              <span>Message</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
        <button
          onClick={() => setActiveTab('sessions')}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'sessions'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Sessions
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'notes'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Coach Notes
        </button>
      </div>

      {/* Sessions Tab */}
      {activeTab === 'sessions' && (
        <div className="space-y-6">
          {/* Upcoming Sessions */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-md font-semibold text-gray-900">Upcoming Sessions</h4>
              <button
                onClick={() => setShowAddSession(true)}
                className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Schedule</span>
              </button>
            </div>
            
            {upcomingSessions.length > 0 ? (
              <div className="space-y-3">
                {upcomingSessions.map((session) => (
                  <div key={session.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{getPlatformIcon(session.platform)}</span>
                        <div>
                          <h5 className="font-medium text-gray-900">
                            {formatDate(session.date)} at {session.time}
                          </h5>
                          <p className="text-sm text-gray-600">{session.duration} minutes</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSessionTypeColor(session.type)}`}>
                          {session.type.replace('_', ' ')}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSessionStatusColor(session.status)}`}>
                          {session.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <h6 className="text-sm font-medium text-gray-700 mb-2">Agenda:</h6>
                      <ul className="space-y-1">
                        {session.agenda.map((item, index) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start space-x-2">
                            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
                        <Video className="w-4 h-4" />
                        <span>Join Meeting</span>
                      </button>
                      <button className="text-gray-500 hover:text-gray-700 transition-colors">
                        <Calendar className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No upcoming sessions scheduled</p>
                <button
                  onClick={() => setShowAddSession(true)}
                  className="mt-3 text-blue-600 hover:text-blue-700 font-medium"
                >
                  Schedule your first session
                </button>
              </div>
            )}
          </div>

          {/* Recent Sessions */}
          <div>
            <h4 className="text-md font-semibold text-gray-900 mb-4">Recent Sessions</h4>
            <div className="space-y-3">
              {completedSessions.slice(0, 3).map((session) => (
                <div key={session.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getPlatformIcon(session.platform)}</span>
                      <div>
                        <h5 className="font-medium text-gray-900">
                          {formatDate(session.date)} at {session.time}
                        </h5>
                        <p className="text-sm text-gray-600">{session.duration} minutes</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSessionTypeColor(session.type)}`}>
                      {session.type.replace('_', ' ')}
                    </span>
                  </div>
                  
                  {session.notes && (
                    <div className="mb-3 p-3 bg-blue-50 rounded-lg">
                      <h6 className="text-sm font-medium text-blue-900 mb-1">Coach Notes:</h6>
                      <p className="text-sm text-blue-800">{session.notes}</p>
                    </div>
                  )}
                  
                  {session.actionItems.length > 0 && (
                    <div className="mb-3">
                      <h6 className="text-sm font-medium text-gray-700 mb-2">Action Items:</h6>
                      <ul className="space-y-1">
                        {session.actionItems.map((item, index) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start space-x-2">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    {session.recordingUrl && (
                      <button className="text-blue-600 hover:text-blue-700 transition-colors flex items-center space-x-2">
                        <Video className="w-4 h-4" />
                        <span>Watch Recording</span>
                      </button>
                    )}
                    <span className="text-sm text-gray-500">Completed</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Notes Tab */}
      {activeTab === 'notes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-md font-semibold text-gray-900">Coach Notes</h4>
            <button
              onClick={() => setShowAddNote(true)}
              className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Note</span>
            </button>
          </div>
          
          <div className="space-y-3">
            {mockNotes.map((note) => (
              <div key={note.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      note.type === 'private' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {note.type === 'private' ? 'Private' : 'Public'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setEditingNote(note)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="text-gray-400 hover:text-red-600 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <p className="text-gray-700 mb-3">{note.content}</p>
                
                {note.updatedAt !== note.createdAt && (
                  <p className="text-xs text-gray-500">
                    Last updated: {new Date(note.updatedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CoachingInterface;
