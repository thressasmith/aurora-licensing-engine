import React from 'react';
import { Calendar, Clock, Target, TrendingUp, Award, Zap } from 'lucide-react';

interface ProgressTrackerProps {
  participant: {
    id: string;
    programType: 'fast_track' | 'vip';
    completionPercentage: number;
    status: string;
  };
  currentDay: number;
  currentWeek: number;
}

const ProgressTracker: React.FC<ProgressTrackerProps> = ({ participant, currentDay, currentWeek }) => {
  // Mock data - replace with actual API data
  const mockProgress = {
    overallCompletion: participant.completionPercentage,
    currentDay: currentDay,
    currentWeek: currentWeek,
    streakDays: 7,
    totalTimeSpent: 145, // minutes
    averageTimePerDay: 24, // minutes
    tasksCompleted: 12,
    totalTasks: 20,
    recentAchievements: [
      { id: '1', title: 'First Task Complete', icon: '🎯', earnedAt: '2 hours ago' },
      { id: '2', title: '3-Day Streak', icon: '🔥', earnedAt: '1 day ago' },
      { id: '3', title: 'Quick Learner', icon: '⚡', earnedAt: '2 days ago' }
    ]
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return 'from-green-400 to-green-600';
    if (percentage >= 60) return 'from-blue-400 to-blue-600';
    if (percentage >= 40) return 'from-yellow-400 to-yellow-600';
    return 'from-red-400 to-red-600';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'enrolled': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">Progress Overview</h3>
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(participant.status)}`}>
          {participant.status.charAt(0).toUpperCase() + participant.status.slice(1)}
        </div>
      </div>

      {/* Overall Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm font-medium text-gray-700">{mockProgress.overallCompletion}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`bg-gradient-to-r ${getProgressColor(mockProgress.overallCompletion)} h-3 rounded-full transition-all duration-500`}
            style={{ width: `${mockProgress.overallCompletion}%` }}
          ></div>
        </div>
      </div>

      {/* Current Position */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">
            {participant.programType === 'fast_track' ? mockProgress.currentDay : mockProgress.currentWeek}
          </div>
          <div className="text-xs text-blue-600 font-medium">
            {participant.programType === 'fast_track' ? 'Current Day' : 'Current Week'}
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{mockProgress.streakDays}</div>
          <div className="text-xs text-green-600 font-medium">Day Streak</div>
        </div>
      </div>

      {/* Time Investment */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <Clock className="w-4 h-4 mr-2" />
          Time Investment
        </h4>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Total Time</span>
            <span className="text-sm font-medium text-gray-900">
              {Math.floor(mockProgress.totalTimeSpent / 60)}h {mockProgress.totalTimeSpent % 60}m
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Daily Average</span>
            <span className="text-sm font-medium text-gray-900">{mockProgress.averageTimePerDay}m</span>
          </div>
        </div>
      </div>

      {/* Task Completion */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <Target className="w-4 h-4 mr-2" />
          Task Completion
        </h4>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600">Completed</span>
          <span className="text-sm font-medium text-gray-900">
            {mockProgress.tasksCompleted}/{mockProgress.totalTasks}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(mockProgress.tasksCompleted / mockProgress.totalTasks) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Recent Achievements */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <Award className="w-4 h-4 mr-2" />
          Recent Achievements
        </h4>
        <div className="space-y-2">
          {mockProgress.recentAchievements.map((achievement) => (
            <div key={achievement.id} className="flex items-center space-x-3 p-2 bg-yellow-50 rounded-lg">
              <span className="text-lg">{achievement.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">{achievement.title}</div>
                <div className="text-xs text-gray-500">{achievement.earnedAt}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Motivation Bar */}
      <div className="mt-6 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg text-center">
        <div className="flex items-center justify-center space-x-2">
          <Zap className="w-4 h-4 text-blue-600" />
          <span className="text-sm text-blue-800 font-medium">
            {mockProgress.overallCompletion >= 80 ? 'Almost there! Keep pushing!' :
             mockProgress.overallCompletion >= 60 ? 'Great progress! You\'re on track!' :
             mockProgress.overallCompletion >= 40 ? 'Good start! Keep building momentum!' :
             'Every journey begins with a single step!'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProgressTracker;
