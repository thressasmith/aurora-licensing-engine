import React, { useState, useEffect, useCallback } from 'react';
import { 
  Layers, 
  CheckSquare, 
  Square, 
  Trash2, 
  Eye, 
  RotateCcw, 
  Download, 
  Upload, 
  Filter,
  Search,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Info,
  Clock,
  Target,
  TrendingUp,
  BarChart3,
  Settings,
  Zap,
  Shield,
  Star,
  CheckCircle,
  XCircle,
  Edit3,
  Copy,
  Palette,
  DollarSign,
  Lightbulb,
  RefreshCw,
  Play,
  Pause,
  Stop,
  SkipForward,
  SkipBack,
  RotateCcw as RotateCcwIcon
} from 'lucide-react';
import {
  SmartSuggestion,
  BatchOperation,
  RefinementCycle,
  SuggestionCategory,
  SuggestionImpact,
  SuggestionPriority
} from '../types/smart-suggestions';

interface BatchOperationsManagerProps {
  suggestions: SmartSuggestion[];
  onBatchOperation?: (operation: BatchOperation) => void;
  onRefinementCycleUpdate?: (cycle: RefinementCycle) => void;
  onSuggestionsUpdate?: (suggestions: SmartSuggestion[]) => void;
}

const BatchOperationsManager: React.FC<BatchOperationsManagerProps> = ({
  suggestions,
  onBatchOperation,
  onRefinementCycleUpdate,
  onSuggestionsUpdate
}) => {
  // Component States
  const [selectedSuggestions, setSelectedSuggestions] = useState<Set<string>>(new Set());
  const [batchOperation, setBatchOperation] = useState<'accept' | 'reject' | 'preview' | 'modify' | null>(null);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [refinementCycles, setRefinementCycles] = useState<RefinementCycle[]>([]);
  const [activeCycle, setActiveCycle] = useState<RefinementCycle | null>(null);
  const [isCycleRunning, setIsCycleRunning] = useState(false);
  const [cycleProgress, setCycleProgress] = useState(0);
  const [filterSettings, setFilterSettings] = useState({
    category: 'all' as SuggestionCategory | 'all',
    impact: 'all' as SuggestionImpact | 'all',
    priority: 'all' as SuggestionPriority | 'all',
    status: 'all' as string,
    searchQuery: ''
  });

  // Mock refinement cycles - In production, this would come from the database
  const mockRefinementCycles: RefinementCycle[] = [
    {
      cycleId: 'cycle-001',
      documentId: 'proposal-001',
      currentIteration: 2,
      maxIterations: 5,
      suggestionsApplied: ['copy-1', 'pricing-1'],
      suggestionsRejected: ['design-1'],
      improvementScore: 78,
      plateauDetected: false,
      stoppingCriteria: ['max iterations', 'improvement threshold'],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      lastUpdated: new Date().toISOString()
    },
    {
      cycleId: 'cycle-002',
      documentId: 'proposal-002',
      currentIteration: 1,
      maxIterations: 3,
      suggestionsApplied: ['copy-2'],
      suggestionsRejected: [],
      improvementScore: 45,
      plateauDetected: false,
      stoppingCriteria: ['max iterations', 'improvement threshold'],
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      lastUpdated: new Date().toISOString()
    }
  ];

  // Initialize data
  useEffect(() => {
    setRefinementCycles(mockRefinementCycles);
    if (mockRefinementCycles.length > 0) {
      setActiveCycle(mockRefinementCycles[0]);
    }
  }, []);

  // Filter suggestions based on current filter settings
  const filteredSuggestions = suggestions.filter(suggestion => {
    if (filterSettings.category !== 'all' && suggestion.category !== filterSettings.category) return false;
    if (filterSettings.impact !== 'all' && suggestion.impact !== filterSettings.impact) return false;
    if (filterSettings.priority !== 'all' && suggestion.priority !== filterSettings.priority) return false;
    if (filterSettings.status !== 'all' && suggestion.status !== filterSettings.status) return false;
    if (filterSettings.searchQuery && !suggestion.title.toLowerCase().includes(filterSettings.searchQuery.toLowerCase())) return false;
    return true;
  });

  // Handle suggestion selection
  const handleSuggestionSelection = useCallback((suggestionId: string, selected: boolean) => {
    const newSelection = new Set(selectedSuggestions);
    if (selected) {
      newSelection.add(suggestionId);
    } else {
      newSelection.delete(suggestionId);
    }
    setSelectedSuggestions(newSelection);
  }, [selectedSuggestions]);

  // Handle select all/none
  const handleSelectAll = useCallback((select: boolean) => {
    if (select) {
      setSelectedSuggestions(new Set(filteredSuggestions.map(s => s.id)));
    } else {
      setSelectedSuggestions(new Set());
    }
  }, [filteredSuggestions]);

  // Execute batch operation
  const executeBatchOperation = useCallback(async () => {
    if (!batchOperation || selectedSuggestions.size === 0) return;

    const operation: BatchOperation = {
      operation: batchOperation,
      suggestionIds: Array.from(selectedSuggestions),
      timestamp: new Date().toISOString(),
      userId: 'current-user' // In production, get from auth context
    };

    // Simulate processing
    const processingSteps = [
      'Analyzing suggestions...',
      'Applying changes...',
      'Updating document...',
      'Generating new suggestions...',
      'Complete!'
    ];

    for (let i = 0; i < processingSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      // Update progress
    }

    // Execute the operation
    onBatchOperation?.(operation);

    // Clear selection and close modal
    setSelectedSuggestions(new Set());
    setBatchOperation(null);
    setShowBatchModal(false);

    // Show success message
    // In production, this would be a toast notification
  }, [batchOperation, selectedSuggestions, onBatchOperation]);

  // Start refinement cycle
  const startRefinementCycle = useCallback(async () => {
    if (!activeCycle) return;

    setIsCycleRunning(true);
    setCycleProgress(0);

    // Simulate refinement cycle
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 300));
      setCycleProgress(i);
    }

    // Update cycle
    const updatedCycle: RefinementCycle = {
      ...activeCycle,
      currentIteration: activeCycle.currentIteration + 1,
      lastUpdated: new Date().toISOString()
    };

    setActiveCycle(updatedCycle);
    setRefinementCycles(prev => prev.map(c => c.cycleId === updatedCycle.cycleId ? updatedCycle : c));
    setIsCycleRunning(false);
    setCycleProgress(0);

    onRefinementCycleUpdate?.(updatedCycle);
  }, [activeCycle, onRefinementCycleUpdate]);

  // Get category icon
  const getCategoryIcon = (category: SuggestionCategory) => {
    switch (category) {
      case 'copy': return <Copy className="w-4 h-4" />;
      case 'design': return <Palette className="w-4 h-4" />;
      case 'pricing': return <DollarSign className="w-4 h-4" />;
      default: return <Lightbulb className="w-4 h-4" />;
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
    <div className="bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-[#D4AF37]/10 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Layers className="w-8 h-8 text-[#D4AF37]" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Batch Operations & Refinement</h2>
              <p className="text-gray-600">Manage multiple suggestions and refinement cycles</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowBatchModal(true)}
              disabled={selectedSuggestions.size === 0}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                selectedSuggestions.size === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-[#D4AF37] text-white hover:bg-[#D4AF37]/90'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              <span>Batch Operations ({selectedSuggestions.size})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters and Selection Controls */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedSuggestions.size === filteredSuggestions.length && filteredSuggestions.length > 0}
                onChange={(e) => handleSelectAll(e.target.checked)}
                className="rounded border-gray-300 text-[#D4AF37] focus:ring-[#D4AF37]"
              />
              <span className="text-sm text-gray-700">
                Select All ({selectedSuggestions.size}/{filteredSuggestions.length})
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSelectedSuggestions(new Set())}
              disabled={selectedSuggestions.size === 0}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 disabled:opacity-50"
            >
              Clear Selection
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
            <select
              value={filterSettings.category}
              onChange={(e) => setFilterSettings(prev => ({ ...prev, category: e.target.value as any }))}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-[#D4AF37]"
            >
              <option value="all">All</option>
              <option value="copy">Copy</option>
              <option value="design">Design</option>
              <option value="pricing">Pricing</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Impact</label>
            <select
              value={filterSettings.impact}
              onChange={(e) => setFilterSettings(prev => ({ ...prev, impact: e.target.value as any }))}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-[#D4AF37]"
            >
              <option value="all">All</option>
              <option value="minor">Minor</option>
              <option value="moderate">Moderate</option>
              <option value="major">Major</option>
              <option value="transformative">Transformative</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Priority</label>
            <select
              value={filterSettings.priority}
              onChange={(e) => setFilterSettings(prev => ({ ...prev, priority: e.target.value as any }))}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-[#D4AF37]"
            >
              <option value="all">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filterSettings.status}
              onChange={(e) => setFilterSettings(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-[#D4AF37]"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="applied">Applied</option>
              <option value="rejected">Rejected</option>
              <option value="previewed">Previewed</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search suggestions..."
                value={filterSettings.searchQuery}
                onChange={(e) => setFilterSettings(prev => ({ ...prev, searchQuery: e.target.value }))}
                className="w-full pl-8 pr-3 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-[#D4AF37]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Suggestions List */}
      <div className="max-h-96 overflow-y-auto">
        {filteredSuggestions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Lightbulb className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-lg font-medium mb-2">No suggestions found</p>
            <p className="text-sm">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredSuggestions.map(suggestion => (
              <div key={suggestion.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedSuggestions.has(suggestion.id)}
                    onChange={(e) => handleSuggestionSelection(suggestion.id, e.target.checked)}
                    className="rounded border-gray-300 text-[#D4AF37] focus:ring-[#D4AF37]"
                  />
                  
                  <div className="flex items-center space-x-2">
                    {getCategoryIcon(suggestion.category)}
                    <span className="text-sm font-medium text-gray-900">{suggestion.title}</span>
                  </div>
                  
                  <div className="flex items-center space-x-1 ml-auto">
                    <span className={`px-2 py-1 text-xs rounded-full border ${getPriorityColor(suggestion.priority)}`}>
                      {suggestion.priority}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full border ${getImpactColor(suggestion.impact)}`}>
                      {suggestion.impact}
                    </span>
                    <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                      {suggestion.status}
                    </span>
                  </div>
                </div>
                
                <div className="mt-2 ml-7">
                  <p className="text-sm text-gray-600">{suggestion.description}</p>
                  <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                    <span>Confidence: {suggestion.confidence}%</span>
                    {suggestion.estimatedROI && <span>ROI: +{suggestion.estimatedROI}%</span>}
                    <span>Time: {suggestion.timeToImplement}m</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Refinement Cycles Section */}
      <div className="border-t border-gray-200">
        <div className="p-4 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <RotateCcwIcon className="w-5 h-5 text-[#D4AF37]" />
            <span>Refinement Cycles</span>
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Active Cycle */}
            {activeCycle && (
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">Active Cycle</h4>
                  <span className="text-sm text-gray-600">
                    Iteration {activeCycle.currentIteration}/{activeCycle.maxIterations}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Improvement Score:</span>
                    <span className="font-medium text-gray-900">{activeCycle.improvementScore}/100</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Suggestions Applied:</span>
                    <span className="font-medium text-gray-900">{activeCycle.suggestionsApplied.length}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Suggestions Rejected:</span>
                    <span className="font-medium text-gray-900">{activeCycle.suggestionsRejected.length}</span>
                  </div>
                  
                  {isCycleRunning && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                        <span>Processing...</span>
                        <span>{cycleProgress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-[#D4AF37] h-2 rounded-full transition-all duration-300"
                          style={{ width: `${cycleProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={startRefinementCycle}
                      disabled={isCycleRunning || activeCycle.currentIteration >= activeCycle.maxIterations}
                      className={`px-3 py-1 text-sm rounded-md transition-colors ${
                        isCycleRunning || activeCycle.currentIteration >= activeCycle.maxIterations
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-[#D4AF37] text-white hover:bg-[#D4AF37]/90'
                      }`}
                    >
                      {isCycleRunning ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin inline mr-1" />
                          Running...
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 inline mr-1" />
                          Run Cycle
                        </>
                      )}
                    </button>
                    
                    {activeCycle.currentIteration >= activeCycle.maxIterations && (
                      <span className="text-xs text-gray-500">Max iterations reached</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Cycle History */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <h4 className="font-medium text-gray-900 mb-3">Cycle History</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {refinementCycles.map((cycle, index) => (
                  <div key={cycle.cycleId} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Cycle {index + 1}</span>
                      <span className="text-gray-500 ml-2">
                        ({cycle.currentIteration}/{cycle.maxIterations})
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-600">{cycle.improvementScore}/100</span>
                      <button
                        onClick={() => setActiveCycle(cycle)}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
                      >
                        Activate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Batch Operations Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Batch Operations</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Operation Type</label>
                <select
                  value={batchOperation || ''}
                  onChange={(e) => setBatchOperation(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                >
                  <option value="">Select operation...</option>
                  <option value="accept">Accept All Selected</option>
                  <option value="reject">Reject All Selected</option>
                  <option value="preview">Preview All Selected</option>
                  <option value="modify">Modify All Selected</option>
                </select>
              </div>
              
              <div className="text-sm text-gray-600">
                <p>You have selected <strong>{selectedSuggestions.size}</strong> suggestions.</p>
                <p className="mt-1">This operation will affect all selected items.</p>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowBatchModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={executeBatchOperation}
                  disabled={!batchOperation}
                  className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
                    batchOperation
                      ? 'bg-[#D4AF37] text-white hover:bg-[#D4AF37]/90'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Execute
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BatchOperationsManager;
