import React from 'react';
import { Brain, Target, TrendingUp, BarChart3 } from 'lucide-react';

interface AITabNavigationProps {
  activeTab: 'learning' | 'context' | 'performance' | 'analytics';
  onTabChange: (tab: 'learning' | 'context' | 'performance' | 'analytics') => void;
}

const AITabNavigation: React.FC<AITabNavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'learning', label: 'Learning & Personalization', icon: Brain },
    { id: 'context', label: 'Contextual Intelligence', icon: Target },
    { id: 'performance', label: 'Performance Analytics', icon: TrendingUp },
    { id: 'analytics', label: 'AI Analytics', icon: BarChart3 }
  ] as const;

  return (
    <div className="flex border-b border-gray-200">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex items-center space-x-2 px-6 py-4 font-medium transition-colors border-b-2 ${
            activeTab === tab.id
              ? 'border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/5'
              : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
          }`}
        >
          <tab.icon className="w-5 h-5" />
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

export default AITabNavigation;
