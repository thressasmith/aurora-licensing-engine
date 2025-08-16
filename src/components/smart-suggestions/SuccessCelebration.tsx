import React from 'react';
import { Check } from 'lucide-react';
import { SuccessCelebration as SuccessCelebrationType } from '../../types/smart-suggestions';

interface SuccessCelebrationProps {
  celebration: SuccessCelebrationType | null;
}

const SuccessCelebration: React.FC<SuccessCelebrationProps> = ({ celebration }) => {
  if (!celebration) return null;

  return (
    <div className="p-3 bg-green-50 border-b border-green-200 animate-pulse">
      <div className="flex items-center space-x-2">
        <Check className="w-4 h-4 text-green-600" />
        <span className="text-sm text-green-800 font-medium">{celebration.message}</span>
      </div>
    </div>
  );
};

export default SuccessCelebration;
