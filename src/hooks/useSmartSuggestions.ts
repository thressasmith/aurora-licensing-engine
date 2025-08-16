import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  SmartSuggestion, 
  SmartSuggestionsPanelState,
  SuggestionAnalytics,
  UserPreferences,
  VoiceCommand,
  UndoAction,
  SuccessCelebration,
  RefinementCycle
} from '../types/smart-suggestions';

// Mock Data - In production, this would come from AI APIs
const mockSuggestions: SmartSuggestion[] = [
  {
    id: 'copy-1',
    category: 'copy',
    priority: 'high',
    impact: 'major',
    status: 'pending',
    title: 'Headline Enhancement',
    description: 'Replace generic headline with compelling, conversion-focused messaging',
    reasoning: 'Current headline lacks urgency and specific value proposition. Enhanced version includes social proof and clear benefit.',
    beforeText: 'Your Partner in Growth',
    afterText: 'Scale Faster with Proven Licensing Models - Join 1,500+ Success Stories',
    confidence: 87,
    estimatedROI: 45,
    timeToImplement: 2,
    tags: ['headline', 'conversion', 'social-proof'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiModel: 'GPT-4',
    version: '1.0'
  },
  {
    id: 'copy-2',
    category: 'copy',
    priority: 'medium',
    impact: 'moderate',
    status: 'pending',
    title: 'Testimonial Integration',
    description: 'Add specific success story to build credibility and trust',
    reasoning: 'Specific testimonials with real results increase conversion by 2.3x compared to generic statements.',
    beforeText: 'Our clients love our service',
    afterText: 'Chaz scaled from idea → $180K in Year 1 using these exact frameworks',
    confidence: 92,
    estimatedROI: 28,
    timeToImplement: 3,
    tags: ['testimonial', 'credibility', 'results'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiModel: 'GPT-4',
    version: '1.0'
  },
  {
    id: 'design-1',
    category: 'design',
    priority: 'medium',
    impact: 'moderate',
    status: 'pending',
    title: 'Layout Optimization',
    description: 'Convert grid layout to single-column spotlight for better focus',
    reasoning: 'Single-column layout improves readability by 40% and reduces cognitive load for complex proposals.',
    beforeText: 'Grid layout with multiple columns',
    afterText: 'Single-column spotlight layout with clear visual hierarchy',
    confidence: 78,
    estimatedROI: 22,
    timeToImplement: 15,
    tags: ['layout', 'readability', 'focus'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiModel: 'Claude-3',
    version: '1.0'
  },
  {
    id: 'pricing-1',
    category: 'pricing',
    priority: 'critical',
    impact: 'transformative',
    status: 'pending',
    title: 'Tier Recommendation',
    description: 'Suggested: $35,000 Starter License based on consultant readiness score 72/100',
    reasoning: 'Market analysis shows 72% readiness score justifies premium pricing. Competitors charge $25K-40K for similar value.',
    beforeText: 'Basic License: $25,000',
    afterText: 'Starter License: $35,000',
    confidence: 94,
    estimatedROI: 180,
    timeToImplement: 5,
    tags: ['pricing', 'tier', 'market-analysis'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiModel: 'Claude-3',
    version: '1.0'
  }
];

export const useSmartSuggestions = () => {
  // Panel State
  const [panelState, setPanelState] = useState<SmartSuggestionsPanelState>({
    isOpen: true,
    isCollapsed: false,
    activeCategory: 'all',
    showUnappliedOnly: true,
    sortBy: 'impact',
    sortOrder: 'desc',
    filterTags: [],
    searchQuery: '',
    batchSelection: [],
    showHistory: false,
    showPreview: false,
    autoRefresh: true,
    voiceCommandsEnabled: false
  });

  // Component States
  const [suggestions, setSuggestions] = useState<SmartSuggestion[]>([]);
  const [analytics, setAnalytics] = useState<SuggestionAnalytics | null>(null);
  const [userPreferences, setUserPreferences] = useState<UserPreferences | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [undoStack, setUndoStack] = useState<UndoAction[]>([]);
  const [successCelebration, setSuccessCelebration] = useState<SuccessCelebration | null>(null);
  const [refinementCycle, setRefinementCycle] = useState<RefinementCycle | null>(null);
  const [voiceCommands, setVoiceCommands] = useState<VoiceCommand[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    copy: true,
    design: true,
    pricing: true
  });

  // Refs
  const audioRef = useRef<HTMLAudioElement>(null);
  const voiceRecognitionRef = useRef<any>(null);

  // Initialize suggestions
  useEffect(() => {
    setSuggestions(mockSuggestions);
    generateAnalytics();
  }, []);

  // Generate analytics from suggestions
  const generateAnalytics = useCallback(() => {
    const total = suggestions.length;
    const applied = suggestions.filter(s => s.status === 'applied').length;
    const rejected = suggestions.filter(s => s.status === 'rejected').length;
    
    setAnalytics({
      totalSuggestions: total,
      appliedSuggestions: applied,
      rejectedSuggestions: rejected,
      averageAcceptanceRate: total > 0 ? (applied / total) * 100 : 0,
      categoryBreakdown: {
        copy: { total: 0, applied: 0, rejected: 0, rate: 0 },
        design: { total: 0, applied: 0, rejected: 0, rate: 0 },
        pricing: { total: 0, applied: 0, rejected: 0, rate: 0 }
      },
      impactBreakdown: {
        minor: { total: 0, applied: 0, rejected: 0, rate: 0 },
        moderate: { total: 0, applied: 0, rejected: 0, rate: 0 },
        major: { total: 0, applied: 0, rejected: 0, rate: 0 },
        transformative: { total: 0, applied: 0, rejected: 0, rate: 0 }
      },
      roiImprovement: 0,
      timeSaved: 0,
      userSatisfaction: 0,
      learningProgress: 0
    });
  }, [suggestions]);

  // Handle suggestion actions
  const handleSuggestionAction = useCallback((suggestion: SmartSuggestion, action: 'accept' | 'reject' | 'preview') => {
    if (action === 'accept') {
      // Add to undo stack
      const undoAction: UndoAction = {
        action: 'undo',
        suggestionId: suggestion.id,
        previousState: { ...suggestion },
        timestamp: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString() // 5 minutes
      };
      setUndoStack(prev => [undoAction, ...prev]);

      // Update suggestion status
      setSuggestions(prev => prev.map(s => 
        s.id === suggestion.id 
          ? { ...s, status: 'applied', appliedAt: new Date().toISOString() }
          : s
      ));

      // Show success celebration
      setSuccessCelebration({
        type: 'suggestion',
        message: `Applied: ${suggestion.title}`,
        animation: 'glow',
        duration: 2000,
        sound: 'success'
      });

    } else if (action === 'reject') {
      setSuggestions(prev => prev.map(s => 
        s.id === suggestion.id 
          ? { ...s, status: 'rejected', rejectedAt: new Date().toISOString() }
          : s
      ));

    } else if (action === 'preview') {
      setSuggestions(prev => prev.map(s => 
        s.id === suggestion.id 
          ? { ...s, status: 'previewed' }
          : s
      ));
    }

    // Update analytics
    generateAnalytics();
  }, [generateAnalytics]);

  // Handle undo action
  const handleUndo = useCallback((undoAction: UndoAction) => {
    setSuggestions(prev => prev.map(s => 
      s.id === undoAction.suggestionId 
        ? { ...undoAction.previousState, status: 'pending' }
        : s
    ));
    
    // Remove from undo stack
    setUndoStack(prev => prev.filter(u => u.id !== undoAction.id));
    
    generateAnalytics();
  }, [generateAnalytics]);

  // Toggle section expansion
  const toggleSection = useCallback((section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }, []);

  // Handle voice commands
  const startVoiceRecognition = useCallback(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      voiceRecognitionRef.current = new SpeechRecognition();
      
      voiceRecognitionRef.current.continuous = false;
      voiceRecognitionRef.current.interimResults = false;
      voiceRecognitionRef.current.lang = 'en-US';

      voiceRecognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      voiceRecognitionRef.current.onresult = (event: any) => {
        const command = event.results[0][0].transcript.toLowerCase();
        processVoiceCommand(command);
        setIsListening(false);
      };

      voiceRecognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      voiceRecognitionRef.current.start();
    }
  }, []);

  const processVoiceCommand = useCallback((command: string) => {
    const voiceCommand: VoiceCommand = {
      command,
      action: 'process',
      parameters: {},
      confidence: 0.8,
      timestamp: new Date().toISOString()
    };

    setVoiceCommands(prev => [voiceCommand, ...prev]);

    // Process common commands
    if (command.includes('apply') && command.includes('copy')) {
      const copySuggestions = suggestions.filter(s => s.category === 'copy' && s.status === 'pending');
      if (copySuggestions.length > 0) {
        handleSuggestionAction(copySuggestions[0], 'accept');
      }
    } else if (command.includes('show') && command.includes('pricing')) {
      setPanelState(prev => ({ ...prev, activeCategory: 'pricing' }));
    } else if (command.includes('accept') && command.includes('all')) {
      // Batch accept all pending suggestions
      suggestions.filter(s => s.status === 'pending').forEach(s => {
        handleSuggestionAction(s, 'accept');
      });
    }
  }, [suggestions, handleSuggestionAction]);

  // Filter and sort suggestions
  const filteredSuggestions = suggestions.filter(suggestion => {
    if (panelState.showUnappliedOnly && suggestion.status !== 'pending') return false;
    if (panelState.activeCategory !== 'all' && suggestion.category !== panelState.activeCategory) return false;
    if (panelState.searchQuery && !suggestion.title.toLowerCase().includes(panelState.searchQuery.toLowerCase())) return false;
    if (panelState.filterTags.length > 0 && !panelState.filterTags.some(tag => suggestion.tags.includes(tag))) return false;
    return true;
  }).sort((a, b) => {
    let comparison = 0;
    switch (panelState.sortBy) {
      case 'priority':
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        comparison = priorityOrder[b.priority] - priorityOrder[a.priority];
        break;
      case 'impact':
        const impactOrder = { transformative: 4, major: 3, moderate: 2, minor: 1 };
        comparison = impactOrder[b.impact] - impactOrder[a.impact];
        break;
      case 'confidence':
        comparison = b.confidence - a.confidence;
        break;
      case 'roi':
        comparison = (b.estimatedROI || 0) - (a.estimatedROI || 0);
        break;
      case 'time':
        comparison = a.timeToImplement - b.timeToImplement;
        break;
    }
    return panelState.sortOrder === 'asc' ? -comparison : comparison;
  });

  // Panel state handlers
  const updatePanelState = useCallback((updates: Partial<SmartSuggestionsPanelState>) => {
    setPanelState(prev => ({ ...prev, ...updates }));
  }, []);

  return {
    // State
    panelState,
    suggestions: filteredSuggestions,
    analytics,
    userPreferences,
    isProcessing,
    processingProgress,
    undoStack,
    successCelebration,
    refinementCycle,
    voiceCommands,
    isListening,
    expandedSections,
    audioRef,
    
    // Actions
    handleSuggestionAction,
    handleUndo,
    toggleSection,
    startVoiceRecognition,
    updatePanelState,
    
    // Computed
    filteredSuggestions
  };
};
