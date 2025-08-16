import React, { useState } from 'react';
import { 
  Copy, 
  Palette, 
  DollarSign, 
  Check, 
  X, 
  Eye, 
  Clock, 
  TrendingUp 
} from 'lucide-react';
import { SmartSuggestion, SuggestionCategory } from '../../types/smart-suggestions';

interface SuggestionCardProps {
  suggestion: SmartSuggestion;
  onAction: (suggestion: SmartSuggestion, action: 'accept' | 'reject' | 'preview') => void;
}

const SuggestionCard: React.FC<SuggestionCardProps> = ({
  suggestion,
  onAction
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Get category icon
  const getCategoryIcon = (category: SuggestionCategory) => {
    switch (category) {
      case 'copy': return <Copy className="w-4 h-4" />;
      case 'design': return <Palette className="w-4 h-4" />;
      case 'pricing': return <DollarSign className="w-4 h-4" />;
      default: return <Copy className="w-4 h-4" />;
    }
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Get impact color
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'transformative': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'major': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'moderate': return 'text-indigo-600 bg-indigo-50 border-indigo-200';
      case 'minor': return 'text-gray-600 bg-gray-50 border-gray-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          {getCategoryIcon(suggestion.category)}
          <div>
            <h3 className="font-medium text-gray-900 text-sm">{suggestion.title}</h3>
            <p className="text-xs text-gray-600">{suggestion.description}</p>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <span className={`px-2 py-1 text-xs rounded-full border ${getPriorityColor(suggestion.priority)}`}>
            {suggestion.priority}
          </span>
          <span className={`px-2 py-1 text-xs rounded-full border ${getImpactColor(suggestion.impact)}`}>
            {suggestion.impact}
          </span>
        </div>
      </div>

      {/* Confidence and ROI */}
      <div className="flex items-center justify-between mb-3 text-xs">
        <div className="flex items-center space-x-2">
          <span className="text-gray-600">Confidence:</span>
          <div className="w-16 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-[#D4AF37] h-2 rounded-full transition-all duration-300"
              style={{ width: `${suggestion.confidence}%` }}
            />
          </div>
          <span className="text-gray-800 font-medium">{suggestion.confidence}%</span>
        </div>
        {suggestion.estimatedROI && (
          <div className="flex items-center space-x-1 text-green-600">
            <TrendingUp className="w-3 h-3" />
            <span>+{suggestion.estimatedROI}% ROI</span>
          </div>
        )}
      </div>

      {/* Before/After Preview */}
      {(suggestion.beforeText || suggestion.afterText) && (
        <div className="mb-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-[#D4AF37] hover:text-[#D4AF37]/80 font-medium"
          >
            {isExpanded ? 'Hide' : 'Show'} Preview
          </button>
          
          {isExpanded && (
            <div className="mt-2 space-y-2 text-xs">
              {suggestion.beforeText && (
                <div className="bg-red-50 p-2 rounded border-l-2 border-red-300">
                  <div className="font-medium text-red-800 mb-1">Before:</div>
                  <div className="text-red-700">{suggestion.beforeText}</div>
                </div>
              )}
              {suggestion.afterText && (
                <div className="bg-green-50 p-2 rounded border-l-2 border-green-300">
                  <div className="font-medium text-green-800 mb-1">After:</div>
                  <div className="text-green-700">{suggestion.afterText}</div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tags */}
      {suggestion.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {suggestion.tags.map(tag => (
            <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onAction(suggestion, 'accept')}
            className="px-3 py-1 bg-green-600 text-white text-xs rounded-md hover:bg-green-700 transition-colors flex items-center space-x-1"
          >
            <Check className="w-3 h-3" />
            <span>Accept</span>
          </button>
          
          <button
            onClick={() => onAction(suggestion, 'preview')}
            className="px-3 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-1"
          >
            <Eye className="w-3 h-3" />
            <span>Preview</span>
          </button>
          
          <button
            onClick={() => onAction(suggestion, 'reject')}
            className="px-3 py-1 bg-red-600 text-white text-xs rounded-md hover:bg-red-700 transition-colors flex items-center space-x-1"
          >
            <X className="w-3 h-3" />
            <span>Reject</span>
          </button>
        </div>
        
        <div className="flex items-center space-x-1 text-xs text-gray-500">
          <Clock className="w-3 h-3" />
          <span>{suggestion.timeToImplement}m</span>
        </div>
      </div>
    </div>
  );
};

export default SuggestionCard;
