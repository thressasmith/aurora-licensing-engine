import React from 'react';
import { Search, ChevronUp, ChevronDown, History } from 'lucide-react';
import { SuggestionCategory } from '../../types/smart-suggestions';

interface SearchAndFiltersProps {
  searchQuery: string;
  activeCategory: SuggestionCategory | 'all';
  sortBy: 'priority' | 'impact' | 'confidence' | 'roi' | 'time';
  sortOrder: 'asc' | 'desc';
  showUnappliedOnly: boolean;
  showHistory: boolean;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: SuggestionCategory | 'all') => void;
  onSortByChange: (sortBy: 'priority' | 'impact' | 'confidence' | 'roi' | 'time') => void;
  onSortOrderToggle: () => void;
  onShowUnappliedOnlyToggle: (show: boolean) => void;
  onShowHistoryToggle: () => void;
}

const SearchAndFilters: React.FC<SearchAndFiltersProps> = ({
  searchQuery,
  activeCategory,
  sortBy,
  sortOrder,
  showUnappliedOnly,
  showHistory,
  onSearchChange,
  onCategoryChange,
  onSortByChange,
  onSortOrderToggle,
  onShowUnappliedOnlyToggle,
  onShowHistoryToggle
}) => {
  return (
    <div className="p-4 border-b border-gray-200">
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search suggestions..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
        />
      </div>
      
      <div className="flex items-center space-x-2 mb-3">
        <select
          value={activeCategory}
          onChange={(e) => onCategoryChange(e.target.value as any)}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-[#D4AF37]"
        >
          <option value="all">All Categories</option>
          <option value="copy">Copy</option>
          <option value="design">Design</option>
          <option value="pricing">Pricing</option>
        </select>
        
        <select
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as any)}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-[#D4AF37]"
        >
          <option value="impact">Sort by Impact</option>
          <option value="priority">Sort by Priority</option>
          <option value="confidence">Sort by Confidence</option>
          <option value="roi">Sort by ROI</option>
          <option value="time">Sort by Time</option>
        </select>
        
        <button
          onClick={onSortOrderToggle}
          className="p-1 rounded border border-gray-300 hover:bg-gray-50"
        >
          {sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex items-center space-x-2">
        <label className="flex items-center space-x-2 text-sm">
          <input
            type="checkbox"
            checked={showUnappliedOnly}
            onChange={(e) => onShowUnappliedOnlyToggle(e.target.checked)}
            className="rounded border-gray-300 text-[#D4AF37] focus:ring-[#D4AF37]"
          />
          <span>Show unapplied only</span>
        </label>
        
        <button
          onClick={onShowHistoryToggle}
          className={`px-3 py-1 rounded-md text-sm transition-colors ${
            showHistory 
              ? 'bg-[#D4AF37] text-white' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <History className="w-4 h-4 inline mr-1" />
          History
        </button>
      </div>
    </div>
  );
};

export default SearchAndFilters;
