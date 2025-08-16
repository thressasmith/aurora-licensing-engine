import React from 'react';
import { Mic } from 'lucide-react';
import { VoiceCommand } from '../../types/smart-suggestions';

interface VoiceCommandStatusProps {
  voiceCommandsEnabled: boolean;
  isListening: boolean;
  voiceCommands: VoiceCommand[];
  onStartListening: () => void;
}

const VoiceCommandStatus: React.FC<VoiceCommandStatusProps> = ({
  voiceCommandsEnabled,
  isListening,
  voiceCommands,
  onStartListening
}) => {
  if (!voiceCommandsEnabled) return null;

  return (
    <div className="p-3 bg-[#D4AF37]/10 border-b border-[#D4AF37]/20">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Mic className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-sm text-[#D4AF37] font-medium">Voice Commands Active</span>
        </div>
        <button
          onClick={onStartListening}
          disabled={isListening}
          className={`px-3 py-1 rounded-md text-sm transition-colors ${
            isListening 
              ? 'bg-red-100 text-red-600' 
              : 'bg-[#D4AF37] text-white hover:bg-[#D4AF37]/90'
          }`}
        >
          {isListening ? 'Listening...' : 'Start Listening'}
        </button>
      </div>
      {voiceCommands.length > 0 && (
        <div className="mt-2 text-xs text-gray-600">
          Last command: "{voiceCommands[0].command}"
        </div>
      )}
    </div>
  );
};

export default VoiceCommandStatus;
