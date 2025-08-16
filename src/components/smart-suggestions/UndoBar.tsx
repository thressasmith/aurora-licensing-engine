import React from 'react';
import { Undo2 } from 'lucide-react';
import { UndoAction } from '../../types/smart-suggestions';

interface UndoBarProps {
  undoStack: UndoAction[];
  onUndo: (undoAction: UndoAction) => void;
}

const UndoBar: React.FC<UndoBarProps> = ({ undoStack, onUndo }) => {
  if (undoStack.length === 0) return null;

  return (
    <div className="p-3 bg-yellow-50 border-b border-yellow-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Undo2 className="w-4 h-4 text-yellow-600" />
          <span className="text-sm text-yellow-800 font-medium">
            {undoStack.length} change{undoStack.length > 1 ? 's' : ''} can be undone
          </span>
        </div>
        <button
          onClick={() => onUndo(undoStack[0])}
          className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-md text-sm hover:bg-yellow-200 transition-colors"
        >
          Undo Last
        </button>
      </div>
    </div>
  );
};

export default UndoBar;
