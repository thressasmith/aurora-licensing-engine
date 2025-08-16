import React from 'react';
import { Sparkles, Mic, MicOff, ChevronUp, ChevronDown, X } from 'lucide-react';

interface PanelHeaderProps {
  isCollapsed: boolean;
  voiceCommandsEnabled: boolean;
  onVoiceCommandsToggle: () => void;
  onCollapseToggle: () => void;
  onClose: () => void;
}

const PanelHeader: React.FC<PanelHeaderProps> = ({
  isCollapsed,
  voiceCommandsEnabled,
  onVoiceCommandsToggle,
  onCollapseToggle,
  onClose
}) => {
  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-[#D4AF37]/10 to-transparent">
      <div className="flex items-center space-x-2">
        <Sparkles className="w-6 h-6 text-[#D4AF37]" />
        <h2 className={`font-bold text-lg text-gray-800 transition-opacity duration-300 ${
          isCollapsed ? 'opacity-0' : 'opacity-100'
        }`}>
          AI Smart Suggestions
        </h2>
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={onVoiceCommandsToggle}
          className={`p-2 rounded-full transition-colors ${
            voiceCommandsEnabled 
              ? 'bg-[#D4AF37] text-white' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {voiceCommandsEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </button>
        <button
          onClick={onCollapseToggle}
          className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
        >
          {isCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default PanelHeader;
