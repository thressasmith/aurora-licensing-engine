import React from 'react';
import { RotateCcw } from 'lucide-react';

interface PanelFooterProps {
  suggestionCount: number;
  autoRefresh: boolean;
  onAutoRefreshToggle: () => void;
}

const PanelFooter: React.FC<PanelFooterProps> = ({
  suggestionCount,
  autoRefresh,
  onAutoRefreshToggle
}) => {
  return (
    <div className="p-4 border-t border-gray-200 bg-gray-50">
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{suggestionCount} suggestions</span>
        <button
          onClick={onAutoRefreshToggle}
          className={`flex items-center space-x-1 transition-colors ${
            autoRefresh ? 'text-[#D4AF37]' : 'text-gray-400'
          }`}
        >
          <RotateCcw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
          <span>Auto-refresh</span>
        </button>
      </div>
    </div>
  );
};

export default PanelFooter;
