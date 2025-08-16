import React, { useState } from 'react';
import { Award, Star, Trophy, Zap, Target, Users, Calendar, TrendingUp } from 'lucide-react';

interface AchievementSystemProps {
  participantId: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'daily' | 'streak' | 'milestone' | 'social' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  earned: boolean;
  earnedAt?: string;
  progress?: number;
  maxProgress?: number;
}

const AchievementSystem: React.FC<AchievementSystemProps> = ({ participantId }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showUnearned, setShowUnearned] = useState(false);

  // Mock achievements data - replace with API call
  const mockAchievements: Achievement[] = [
    {
      id: '1',
      title: 'First Steps',
      description: 'Complete your first bootcamp task',
      icon: '🎯',
      category: 'daily',
      rarity: 'common',
      points: 10,
      earned: true,
      earnedAt: '2 days ago'
    },
    {
      id: '2',
      title: '3-Day Streak',
      description: 'Complete tasks for 3 consecutive days',
      icon: '🔥',
      category: 'streak',
      rarity: 'rare',
      points: 25,
      earned: true,
      earnedAt: '1 day ago'
    },
    {
      id: '3',
      title: 'Quick Learner',
      description: 'Complete a day\'s tasks in under 20 minutes',
      icon: '⚡',
      category: 'daily',
      rarity: 'epic',
      points: 50,
      earned: true,
      earnedAt: '2 days ago'
    },
    {
      id: '4',
      title: 'Week Warrior',
      description: 'Complete all tasks in a single week',
      icon: '🛡️',
      category: 'milestone',
      rarity: 'rare',
      points: 75,
      earned: false,
      progress: 3,
      maxProgress: 7
    },
    {
      id: '5',
      title: 'Community Helper',
      description: 'Help 5 other participants in the community',
      icon: '🤝',
      category: 'social',
      rarity: 'epic',
      points: 100,
      earned: false,
      progress: 2,
      maxProgress: 5
    },
    {
      id: '6',
      title: 'Perfect Week',
      description: 'Complete every task for 7 consecutive days',
      icon: '⭐',
      category: 'streak',
      rarity: 'legendary',
      points: 200,
      earned: false,
      progress: 5,
      maxProgress: 7
    },
    {
      id: '7',
      title: 'Early Bird',
      description: 'Complete your first task before 9 AM',
      icon: '🌅',
      category: 'daily',
      rarity: 'common',
      points: 15,
      earned: false
    },
    {
      id: '8',
      title: 'Night Owl',
      description: 'Complete a task after 10 PM',
      icon: '🦉',
      category: 'daily',
      rarity: 'common',
      points: 15,
      earned: false
    }
  ];

  const categories = [
    { id: 'all', label: 'All', icon: Award },
    { id: 'daily', label: 'Daily', icon: Calendar },
    { id: 'streak', label: 'Streaks', icon: TrendingUp },
    { id: 'milestone', label: 'Milestones', icon: Target },
    { id: 'social', label: 'Social', icon: Users },
    { id: 'special', label: 'Special', icon: Star }
  ];

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'border-gray-300 bg-gray-50';
      case 'rare': return 'border-blue-300 bg-blue-50';
      case 'epic': return 'border-purple-300 bg-purple-50';
      case 'legendary': return 'border-yellow-300 bg-yellow-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  const getRarityTextColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-600';
      case 'rare': return 'text-blue-600';
      case 'epic': return 'text-purple-600';
      case 'legendary': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getRarityBadgeColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-800';
      case 'rare': return 'bg-blue-100 text-blue-800';
      case 'epic': return 'bg-purple-100 text-purple-800';
      case 'legendary': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredAchievements = mockAchievements.filter(achievement => {
    if (selectedCategory !== 'all' && achievement.category !== selectedCategory) return false;
    if (!showUnearned && !achievement.earned) return false;
    return true;
  });

  const earnedAchievements = mockAchievements.filter(a => a.earned);
  const totalPoints = earnedAchievements.reduce((sum, a) => sum + a.points, 0);
  const totalAchievements = mockAchievements.length;
  const earnedCount = earnedAchievements.length;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">Achievements</h3>
        <div className="flex items-center space-x-2">
          <Star className="w-5 h-5 text-yellow-500" />
          <span className="text-lg font-bold text-yellow-600">{totalPoints}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{earnedCount}</div>
          <div className="text-xs text-blue-600 font-medium">Earned</div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{totalAchievements}</div>
          <div className="text-xs text-green-600 font-medium">Total</div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const IconComponent = category.icon;
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-blue-100 text-blue-700 border border-blue-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <IconComponent className="w-4 h-4" />
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Toggle */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-gray-700">Show Unearned</span>
        <button
          onClick={() => setShowUnearned(!showUnearned)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            showUnearned ? 'bg-blue-600' : 'bg-gray-200'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              showUnearned ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Achievements List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredAchievements.map((achievement) => (
          <div
            key={achievement.id}
            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
              achievement.earned
                ? 'border-green-300 bg-green-50 hover:border-green-400'
                : getRarityColor(achievement.rarity)
            }`}
          >
            <div className="flex items-start space-x-3">
              <div className="text-2xl">{achievement.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className={`font-medium truncate ${
                    achievement.earned ? 'text-green-800' : 'text-gray-900'
                  }`}>
                    {achievement.title}
                  </h4>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRarityBadgeColor(achievement.rarity)}`}>
                      {achievement.rarity}
                    </span>
                    <span className="text-sm font-medium text-yellow-600">
                      +{achievement.points}
                    </span>
                  </div>
                </div>
                <p className={`text-sm mb-2 ${
                  achievement.earned ? 'text-green-700' : 'text-gray-600'
                }`}>
                  {achievement.description}
                </p>
                
                {achievement.earned ? (
                  <div className="flex items-center space-x-2">
                    <Trophy className="w-4 h-4 text-green-600" />
                    <span className="text-xs text-green-600 font-medium">
                      Earned {achievement.earnedAt}
                    </span>
                  </div>
                ) : achievement.progress !== undefined ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Progress</span>
                      <span>{achievement.progress}/{achievement.maxProgress}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-400 to-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(achievement.progress / achievement.maxProgress!) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Target className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-500 font-medium">
                      Not started
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Motivation */}
      {earnedCount < totalAchievements && (
        <div className="mt-6 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg text-center">
          <div className="flex items-center justify-center space-x-2">
            <Zap className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-800 font-medium">
              {earnedCount === 0 ? 'Start your journey to earn your first achievement!' :
               earnedCount < totalAchievements / 2 ? 'Great start! Keep going to unlock more!' :
               'You\'re doing amazing! Almost there!'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AchievementSystem;
