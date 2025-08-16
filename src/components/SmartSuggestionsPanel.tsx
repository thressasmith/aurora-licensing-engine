import React from 'react';
import { Lightbulb } from 'lucide-react';
import { SmartSuggestion } from '../types/smart-suggestions';
import { useSmartSuggestions } from '../hooks/useSmartSuggestions';
import PanelHeader from './smart-suggestions/PanelHeader';
import SearchAndFilters from './smart-suggestions/SearchAndFilters';
import VoiceCommandStatus from './smart-suggestions/VoiceCommandStatus';
import UndoBar from './smart-suggestions/UndoBar';
import SuccessCelebration from './smart-suggestions/SuccessCelebration';
import SuggestionsSection from './smart-suggestions/SuggestionsSection';
import PanelFooter from './smart-suggestions/PanelFooter';

interface SmartSuggestionsPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  documentContext?: any;
  onSuggestionApply?: (suggestion: SmartSuggestion) => void;
  onSuggestionReject?: (suggestion: SmartSuggestion) => void;
  onSuggestionPreview?: (suggestion: SmartSuggestion) => void;
}

const SmartSuggestionsPanel: React.FC<SmartSuggestionsPanelProps> = ({
  isOpen,
  onToggle,
  documentContext,
  onSuggestionApply,
  onSuggestionReject,
  onSuggestionPreview
}) => {
  const {
    panelState,
    suggestions,
    undoStack,
    successCelebration,
    voiceCommands,
    isListening,
    expandedSections,
    audioRef,
    handleSuggestionAction,
    handleUndo,
    toggleSection,
    startVoiceRecognition,
    updatePanelState
  } = useSmartSuggestions();

  // Enhanced suggestion action handler
  const handleSuggestionActionWithCallbacks = (suggestion: SmartSuggestion, action: 'accept' | 'reject' | 'preview') => {
    handleSuggestionAction(suggestion, action);
    
    // Call external handlers
    if (action === 'accept') {
      onSuggestionApply?.(suggestion);
    } else if (action === 'reject') {
      onSuggestionReject?.(suggestion);
    } else if (action === 'preview') {
      onSuggestionPreview?.(suggestion);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed right-0 top-0 h-full bg-white border-l-2 border-l-[#D4AF37] shadow-2xl transition-all duration-300 ease-in-out z-50 ${
      panelState.isCollapsed ? 'w-16' : 'w-[30%]'
    }`}>
      {/* Header */}
      <PanelHeader
        isCollapsed={panelState.isCollapsed}
        voiceCommandsEnabled={panelState.voiceCommandsEnabled}
        onVoiceCommandsToggle={() => updatePanelState({ voiceCommandsEnabled: !panelState.voiceCommandsEnabled })}
        onCollapseToggle={() => updatePanelState({ isCollapsed: !panelState.isCollapsed })}
        onClose={onToggle}
      />

      {!panelState.isCollapsed && (
        <>
          {/* Search and Filters */}
          <SearchAndFilters
            searchQuery={panelState.searchQuery}
            activeCategory={panelState.activeCategory}
            sortBy={panelState.sortBy}
            sortOrder={panelState.sortOrder}
            showUnappliedOnly={panelState.showUnappliedOnly}
            showHistory={panelState.showHistory}
            onSearchChange={(query) => updatePanelState({ searchQuery: query })}
            onCategoryChange={(category) => updatePanelState({ activeCategory: category })}
            onSortByChange={(sortBy) => updatePanelState({ sortBy })}
            onSortOrderToggle={() => updatePanelState({ sortOrder: panelState.sortOrder === 'asc' ? 'desc' : 'asc' })}
            onShowUnappliedOnlyToggle={(show) => updatePanelState({ showUnappliedOnly: show })}
            onShowHistoryToggle={() => updatePanelState({ showHistory: !panelState.showHistory })}
          />

          {/* Voice Command Status */}
          <VoiceCommandStatus
            voiceCommandsEnabled={panelState.voiceCommandsEnabled}
            isListening={isListening}
            voiceCommands={voiceCommands}
            onStartListening={startVoiceRecognition}
          />

          {/* Undo Bar */}
          <UndoBar
            undoStack={undoStack}
            onUndo={handleUndo}
          />

          {/* Success Celebration */}
          <SuccessCelebration
            celebration={successCelebration}
          />

          {/* Suggestions Content */}
          <div className="flex-1 overflow-y-auto">
            {/* Copy Suggestions Section */}
            <SuggestionsSection
              category="copy"
              title="Copy Suggestions ✍️"
              icon={Lightbulb}
              color="text-blue-600"
              suggestions={suggestions}
              expandedSections={expandedSections}
              onToggleSection={toggleSection}
              onSuggestionAction={handleSuggestionActionWithCallbacks}
            />

            {/* Design Suggestions Section */}
            <SuggestionsSection
              category="design"
              title="Design Suggestions 🎨"
              icon={Lightbulb}
              color="text-purple-600"
              suggestions={suggestions}
              expandedSections={expandedSections}
              onToggleSection={toggleSection}
              onSuggestionAction={handleSuggestionActionWithCallbacks}
            />

            {/* Pricing Suggestions Section */}
            <SuggestionsSection
              category="pricing"
              title="Pricing Suggestions 💰"
              icon={Lightbulb}
              color="text-green-600"
              suggestions={suggestions}
              expandedSections={expandedSections}
              onToggleSection={toggleSection}
              onSuggestionAction={handleSuggestionActionWithCallbacks}
            />

            {/* Empty State */}
            {suggestions.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                <Lightbulb className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium mb-2">No suggestions found</p>
                <p className="text-sm">Try adjusting your filters or search terms</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <PanelFooter
            suggestionCount={suggestions.length}
            autoRefresh={panelState.autoRefresh}
            onAutoRefreshToggle={() => updatePanelState({ autoRefresh: !panelState.autoRefresh })}
          />
        </>
      )}

      {/* Audio element for success sounds */}
      <audio ref={audioRef} src="/sounds/success.mp3" preload="auto" />
    </div>
  );
};

export default SmartSuggestionsPanel;
