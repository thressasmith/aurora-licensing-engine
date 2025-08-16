import React, { useState } from 'react';
import { Calendar, Clock, Video, Plus, ExternalLink, Users, Repeat, MapPin } from 'lucide-react';

interface CalendarIntegrationProps {
  participantId: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  duration: number;
  type: 'coaching' | 'group_session' | 'workshop' | 'office_hours' | 'milestone_review';
  platform: 'zoom' | 'teams' | 'google_meet' | 'in_person';
  meetingUrl?: string;
  location?: string;
  attendees: string[];
  isRecurring: boolean;
  recurrencePattern?: string;
  status: 'scheduled' | 'upcoming' | 'completed' | 'cancelled';
}

const CalendarIntegration: React.FC<CalendarIntegrationProps> = ({ participantId }) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  // Mock data - replace with API calls
  const mockEvents: CalendarEvent[] = [
    {
      id: '1',
      title: 'Weekly Coaching Session',
      description: '1:1 coaching session with Sarah Johnson. Topics: pricing strategy refinement and go-to-market planning.',
      date: '2024-01-20',
      time: '10:00 AM',
      duration: 60,
      type: 'coaching',
      platform: 'zoom',
      meetingUrl: 'https://zoom.us/j/123456789',
      attendees: ['You', 'Sarah Johnson'],
      isRecurring: true,
      recurrencePattern: 'Weekly on Monday',
      status: 'upcoming'
    },
    {
      id: '2',
      title: 'Fast Track Group Session',
      description: 'Group coaching session for Day 3 participants. Share progress and get feedback on one-pager development.',
      date: '2024-01-19',
      time: '2:00 PM',
      duration: 90,
      type: 'group_session',
      platform: 'teams',
      meetingUrl: 'https://teams.microsoft.com/l/meetup-join/123',
      attendees: ['You', 'Alex Chen', 'Sarah Williams', 'Mike Rodriguez', 'Coach Sarah'],
      isRecurring: false,
      status: 'upcoming'
    },
    {
      id: '3',
      title: 'Pricing Strategy Workshop',
      description: 'Deep dive into advanced pricing models and competitive analysis techniques.',
      date: '2024-01-18',
      time: '11:00 AM',
      duration: 120,
      type: 'workshop',
      platform: 'google_meet',
      meetingUrl: 'https://meet.google.com/abc-defg-hij',
      attendees: ['You', 'All VIP Participants', 'Guest Speaker: Pricing Expert'],
      isRecurring: false,
      status: 'completed'
    },
    {
      id: '4',
      title: 'Office Hours',
      description: 'Drop-in session for quick questions and troubleshooting.',
      date: '2024-01-17',
      time: '3:00 PM',
      duration: 60,
      type: 'office_hours',
      platform: 'zoom',
      meetingUrl: 'https://zoom.us/j/987654321',
      attendees: ['You', 'Any Participant', 'Coach Sarah'],
      isRecurring: true,
      recurrencePattern: 'Daily at 3 PM',
      status: 'completed'
    }
  ];

  const eventTypes = [
    { id: 'coaching', label: 'Coaching', icon: '👨‍🏫', color: 'bg-blue-100 text-blue-800' },
    { id: 'group_session', label: 'Group Session', icon: '👥', color: 'bg-green-100 text-green-800' },
    { id: 'workshop', label: 'Workshop', icon: '🔧', color: 'bg-purple-100 text-purple-800' },
    { id: 'office_hours', label: 'Office Hours', icon: '⏰', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'milestone_review', label: 'Milestone Review', icon: '🎯', color: 'bg-red-100 text-red-800' }
  ];

  const platforms = [
    { id: 'zoom', label: 'Zoom', icon: '🔵', color: 'bg-blue-100 text-blue-800' },
    { id: 'teams', label: 'Microsoft Teams', icon: '🔷', color: 'bg-purple-100 text-purple-800' },
    { id: 'google_meet', label: 'Google Meet', icon: '🟢', color: 'bg-green-100 text-green-800' },
    { id: 'in_person', label: 'In Person', icon: '📍', color: 'bg-gray-100 text-gray-800' }
  ];

  const getEventTypeColor = (type: string) => {
    return eventTypes.find(t => t.id === type)?.color || 'bg-gray-100 text-gray-800';
  };

  const getPlatformColor = (platform: string) => {
    return platforms.find(p => p.id === platform)?.color || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'scheduled': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const today = new Date().toISOString().split('T')[0];
  const todayEvents = mockEvents.filter(e => e.date === today);
  const upcomingEvents = mockEvents.filter(e => e.date > today).slice(0, 3);

  const handleJoinMeeting = (event: CalendarEvent) => {
    if (event.meetingUrl) {
      window.open(event.meetingUrl, '_blank');
    }
  };

  const handleAddToCalendar = (event: CalendarEvent) => {
    // In a real app, this would integrate with Google Calendar, Outlook, etc.
    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${event.date.replace(/-/g, '')}T${event.time.replace(':', '')}00/${event.date.replace(/-/g, '')}T${event.time.replace(':', '')}00&details=${encodeURIComponent(event.description)}`;
    window.open(calendarUrl, '_blank');
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">Calendar & Sessions</h3>
        <button
          onClick={() => setShowAddEvent(true)}
          className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule</span>
        </button>
      </div>

      {/* Today's Events */}
      {todayEvents.length > 0 && (
        <div className="mb-6">
          <h4 className="text-md font-semibold text-gray-900 mb-3 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-600" />
            Today's Events
          </h4>
          <div className="space-y-3">
            {todayEvents.map((event) => (
              <div key={event.id} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h5 className="font-medium text-blue-900 mb-1">{event.title}</h5>
                    <p className="text-sm text-blue-700 mb-2">{event.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-blue-600">
                      <span className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{event.time} ({event.duration} min)</span>
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEventTypeColor(event.type)}`}>
                        {eventTypes.find(t => t.id === event.type)?.icon} {eventTypes.find(t => t.id === event.type)?.label}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPlatformColor(event.platform)}`}>
                      {platforms.find(p => p.id === event.platform)?.icon} {platforms.find(p => p.id === event.platform)?.label}
                    </span>
                    {event.isRecurring && (
                      <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                        <Repeat className="w-3 h-3 inline mr-1" />
                        Recurring
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-blue-600">
                    <Users className="w-4 h-4" />
                    <span>{event.attendees.length} attendees</span>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleJoinMeeting(event)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                    >
                      <Video className="w-4 h-4" />
                      <span>Join</span>
                    </button>
                    <button
                      onClick={() => handleAddToCalendar(event)}
                      className="bg-white text-blue-600 border border-blue-600 px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      <Calendar className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Events */}
      <div className="mb-6">
        <h4 className="text-md font-semibold text-gray-900 mb-3 flex items-center">
          <Clock className="w-5 h-5 mr-2 text-green-600" />
          Upcoming Events
        </h4>
        {upcomingEvents.length > 0 ? (
          <div className="space-y-3">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900 mb-1">{event.title}</h5>
                    <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(event.date)} at {event.time}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{event.duration} min</span>
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEventTypeColor(event.type)}`}>
                      {eventTypes.find(t => t.id === event.type)?.icon} {eventTypes.find(t => t.id === event.type)?.label}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPlatformColor(event.platform)}`}>
                      {platforms.find(p => p.id === event.platform)?.icon} {platforms.find(p => p.id === event.platform)?.label}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Users className="w-4 h-4" />
                    <span>{event.attendees.length} attendees</span>
                  </div>
                  <div className="flex space-x-2">
                    {event.meetingUrl && (
                      <button
                        onClick={() => handleJoinMeeting(event)}
                        className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                      >
                        <Video className="w-4 h-4" />
                        <span>Join</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleAddToCalendar(event)}
                      className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <Calendar className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No upcoming events scheduled</p>
            <button
              onClick={() => setShowAddEvent(true)}
              className="mt-3 text-blue-600 hover:text-blue-700 font-medium"
            >
              Schedule your first event
            </button>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="border-t border-gray-200 pt-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Actions</h4>
        <div className="grid grid-cols-2 gap-3">
          <button className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-sm">
            <ExternalLink className="w-4 h-4 text-blue-600" />
            <span>Sync Calendar</span>
          </button>
          <button className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-sm">
            <MapPin className="w-4 h-4 text-green-600" />
            <span>Find Sessions</span>
          </button>
        </div>
      </div>

      {/* Platform Integration Status */}
      <div className="mt-6 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h5 className="text-sm font-medium text-blue-900">Calendar Integration</h5>
            <p className="text-xs text-blue-700">Connected to Google Calendar</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-xs text-green-700 font-medium">Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarIntegration;
