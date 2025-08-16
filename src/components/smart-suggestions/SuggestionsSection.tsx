import React from 'react';
import { Copy, Palette, DollarSign, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import { SmartSuggestion, SuggestionCategory } from '../../types/smart-suggestions';
import SuggestionCard from './SuggestionCard';

interface SuggestionsSectionProps {
  category: SuggestionCategory;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  suggestions: SmartSuggestion[];
  expandedSections: Record<string, boolean>;
  onToggleSection: (section: string) => void;
  onSuggestionAction: (suggestion: SmartSuggestion, action: 'accept' | 'reject' | 'preview') => void;
}

const SuggestionsSection: React.FC<SuggestionsSectionProps> = ({
  category,
  title,
  icon: Icon,
  color,
  suggestions,
  expandedSections,
  onToggleSection,
  onSuggestionAction
}) => {
  const isExpanded = expandedSections[category];
  const categorySuggestions = suggestions.filter(s => s.category === category);

  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => onToggleSection(category)}
        className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <Icon className={`w-5 h-5 ${color}`} />
          <span className="font-semibold text-gray-800">{title}</span>
          <span className={`px-2 py-1 text-xs rounded-full ${color.replace('text-', 'bg-').replace('-600', '-100')} ${color.replace('text-', 'text-').replace('-600', '-800')}`}>
            {categorySuggestions.length}
          </span>
        </div>
        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
      </button>
      
      {isExpanded && (
        <div className="px-4 pb-4 space-y-3">
          {categorySuggestions.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              <Lightbulb className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No {category} suggestions available</p>
            </div>
          ) : (
            categorySuggestions.map(suggestion => (
              <SuggestionCard
                key={suggestion.id}
                suggestion={suggestion}
                onAction={onSuggestionAction}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SuggestionsSection;
