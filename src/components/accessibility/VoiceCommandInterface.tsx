import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Settings, HelpCircle, X } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { VoiceCommand, VoiceCommandResult, VoiceCommandAction } from '../../types/accessibility';

interface VoiceCommandInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
  onCommandExecuted?: (result: VoiceCommandResult) => void;
  className?: string;
}

const VoiceCommandInterface: React.FC<VoiceCommandInterfaceProps> = ({
  isOpen,
  onClose,
  onCommandExecuted,
  className = ''
}) => {
  const { 
    voiceCommands, 
    audioFeedback, 
    hapticFeedback,
    triggerHapticFeedback,
    executeVoiceCommand,
    announceToScreenReader
  } = useAccessibility();

  // State management
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentCommand, setCurrentCommand] = useState('');
  const [commandHistory, setCommandHistory] = useState<VoiceCommand[]>([]);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [confidence, setConfidence] = useState(0);

  // Refs
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Voice recognition setup
  useEffect(() => {
    if (voiceCommands && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      
      // Configure recognition
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.maxAlternatives = 3;

      // Event handlers
      recognitionRef.current.onstart = handleRecognitionStart;
      recognitionRef.current.onresult = handleRecognitionResult;
      recognitionRef.current.onerror = handleRecognitionError;
      recognitionRef.current.onend = handleRecognitionEnd;

      // Setup audio context for feedback
      if (audioFeedback && 'AudioContext' in window) {
        audioContextRef.current = new AudioContext();
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [voiceCommands, audioFeedback]);

  // Handle recognition start
  const handleRecognitionStart = useCallback(() => {
    setIsListening(true);
    setIsProcessing(false);
    setCurrentCommand('');
    setRecognitionError(null);
    setConfidence(0);

    // Haptic feedback
    if (hapticFeedback) {
      triggerHapticFeedback({ type: 'light', duration: 100, intensity: 0.5 });
    }

    // Audio feedback
    if (audioFeedback && audioContextRef.current) {
      playStartTone();
    }

    // Screen reader announcement
    announceToScreenReader('Voice recognition started. Please speak your command.', 'assertive');
  }, [hapticFeedback, audioFeedback, triggerHapticFeedback, announceToScreenReader]);

  // Handle recognition result
  const handleRecognitionResult = useCallback((event: any) => {
    let finalTranscript = '';
    let interimTranscript = '';
    let maxConfidence = 0;

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      const confidence = event.results[i][0].confidence;
      
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
        maxConfidence = Math.max(maxConfidence, confidence);
      } else {
        interimTranscript += transcript;
      }
    }

    setCurrentCommand(finalTranscript || interimTranscript);
    setConfidence(maxConfidence);

    // Process final result
    if (finalTranscript) {
      processVoiceCommand(finalTranscript, maxConfidence);
    }
  }, []);

  // Handle recognition error
  const handleRecognitionError = useCallback((event: any) => {
    let errorMessage = 'Voice recognition error occurred.';
    
    switch (event.error) {
      case 'no-speech':
        errorMessage = 'No speech detected. Please try again.';
        break;
      case 'audio-capture':
        errorMessage = 'Audio capture error. Please check your microphone.';
        break;
      case 'not-allowed':
        errorMessage = 'Microphone access denied. Please allow microphone access.';
        break;
      case 'network':
        errorMessage = 'Network error. Please check your connection.';
        break;
      case 'service-not-allowed':
        errorMessage = 'Speech recognition service not allowed.';
        break;
      default:
        errorMessage = `Recognition error: ${event.error}`;
    }

    setRecognitionError(errorMessage);
    setIsListening(false);
    setIsProcessing(false);

    // Haptic feedback
    if (hapticFeedback) {
      triggerHapticFeedback({ type: 'error', duration: 200, intensity: 0.8 });
    }

    // Audio feedback
    if (audioFeedback && audioContextRef.current) {
      playErrorTone();
    }

    // Screen reader announcement
    announceToScreenReader(errorMessage, 'assertive');
  }, [hapticFeedback, audioFeedback, triggerHapticFeedback, announceToScreenReader]);

  // Handle recognition end
  const handleRecognitionEnd = useCallback(() => {
    setIsListening(false);
    setIsProcessing(false);
  }, []);

  // Process voice command
  const processVoiceCommand = useCallback(async (command: string, confidence: number) => {
    setIsProcessing(true);
    
    try {
      // Create voice command object
      const voiceCommand: VoiceCommand = {
        id: Date.now().toString(),
        command,
        action: 'navigate', // Will be determined by executeVoiceCommand
        parameters: {},
        confidence,
        timestamp: new Date().toISOString()
      };

      // Add to history
      setCommandHistory(prev => [voiceCommand, ...prev.slice(0, 9)]);

      // Execute command
      const result = await executeVoiceCommand(command);
      
      // Handle result
      if (result.success) {
        // Success feedback
        if (hapticFeedback) {
          triggerHapticFeedback({ type: 'success', duration: 150, intensity: 0.7 });
        }
        
        if (audioFeedback && audioContextRef.current) {
          playSuccessTone();
        }

        announceToScreenReader(`Command executed successfully: ${result.message}`, 'polite');
        
        // Call callback
        onCommandExecuted?.(result);
      } else {
        // Error feedback
        if (hapticFeedback) {
          triggerHapticFeedback({ type: 'warning', duration: 200, intensity: 0.6 });
        }
        
        if (audioFeedback && audioContextRef.current) {
          playWarningTone();
        }

        announceToScreenReader(`Command failed: ${result.error}`, 'assertive');
      }
    } catch (error) {
      console.error('Voice command processing error:', error);
      
      if (hapticFeedback) {
        triggerHapticFeedback({ type: 'error', duration: 300, intensity: 0.9 });
      }
      
      announceToScreenReader('Voice command processing failed. Please try again.', 'assertive');
    } finally {
      setIsProcessing(false);
    }
  }, [executeVoiceCommand, hapticFeedback, audioFeedback, triggerHapticFeedback, announceToScreenReader, onCommandExecuted]);

  // Start listening
  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error('Failed to start voice recognition:', error);
        setRecognitionError('Failed to start voice recognition. Please try again.');
      }
    }
  }, [isListening]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  // Audio feedback functions
  const playStartTone = useCallback(() => {
    if (audioContextRef.current) {
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContextRef.current.currentTime);
      oscillator.frequency.setValueAtTime(1200, audioContextRef.current.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + 0.2);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + 0.2);
    }
  }, []);

  const playSuccessTone = useCallback(() => {
    if (audioContextRef.current) {
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      oscillator.frequency.setValueAtTime(523, audioContextRef.current.currentTime); // C
      oscillator.frequency.setValueAtTime(659, audioContextRef.current.currentTime + 0.1); // E
      oscillator.frequency.setValueAtTime(784, audioContextRef.current.currentTime + 0.2); // G
      
      gainNode.gain.setValueAtTime(0.2, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + 0.3);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + 0.3);
    }
  }, []);

  const playWarningTone = useCallback(() => {
    if (audioContextRef.current) {
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      oscillator.frequency.setValueAtTime(440, audioContextRef.current.currentTime); // A
      oscillator.frequency.setValueAtTime(415, audioContextRef.current.currentTime + 0.1); // Ab
      
      gainNode.gain.setValueAtTime(0.2, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + 0.2);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + 0.2);
    }
  }, []);

  const playErrorTone = useCallback(() => {
    if (audioContextRef.current) {
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      oscillator.frequency.setValueAtTime(220, audioContextRef.current.currentTime); // A
      oscillator.frequency.setValueAtTime(196, audioContextRef.current.currentTime + 0.1); // G
      
      gainNode.gain.setValueAtTime(0.3, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + 0.2);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + 0.2);
    }
  }, []);

  // Voice command examples
  const commandExamples = [
    { command: 'Go to dashboard', description: 'Navigate to main dashboard' },
    { command: 'Show suggestions', description: 'Open AI suggestions panel' },
    { command: 'Apply first suggestion', description: 'Apply the first available suggestion' },
    { command: 'Save proposal', description: 'Save current proposal' },
    { command: 'Read this section', description: 'Read current content aloud' },
    { command: 'Increase contrast', description: 'Toggle high contrast mode' },
    { command: 'Reduce motion', description: 'Toggle reduced motion' }
  ];

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 ${className}`}>
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Voice Commands</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
              aria-label="Show help"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
              aria-label="Close voice commands"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Status */}
          <div className="text-center">
            <div className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
              isListening ? 'bg-green-100' : isProcessing ? 'bg-blue-100' : 'bg-gray-100'
            }`}>
              {isListening ? (
                <Mic className="w-10 h-10 text-green-600 animate-pulse" />
              ) : isProcessing ? (
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <MicOff className="w-10 h-10 text-gray-600" />
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-2">
              {isListening ? 'Listening...' : isProcessing ? 'Processing...' : 'Ready to listen'}
            </p>
            
            {confidence > 0 && (
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${confidence * 100}%` }}
                />
              </div>
            )}
          </div>

          {/* Current Command */}
          {currentCommand && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm font-medium text-gray-700 mb-1">Current Command:</p>
              <p className="text-gray-900">{currentCommand}</p>
            </div>
          )}

          {/* Error Display */}
          {recognitionError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-800">{recognitionError}</p>
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={isListening ? stopListening : startListening}
              disabled={isProcessing}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                isListening 
                  ? 'bg-red-600 text-white hover:bg-red-700' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              aria-label={isListening ? 'Stop listening' : 'Start listening'}
            >
              {isListening ? 'Stop' : 'Start Listening'}
            </button>
          </div>

          {/* Help Section */}
          {showHelp && (
            <div className="border-t border-gray-200 pt-4">
              <h3 className="font-medium text-gray-900 mb-3">Voice Command Examples</h3>
              <div className="space-y-2">
                {commandExamples.map((example, index) => (
                  <div key={index} className="text-sm">
                    <span className="font-medium text-gray-700">"{example.command}"</span>
                    <span className="text-gray-500"> - {example.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Command History */}
          {commandHistory.length > 0 && (
            <div className="border-t border-gray-200 pt-4">
              <h3 className="font-medium text-gray-900 mb-3">Recent Commands</h3>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {commandHistory.map((cmd) => (
                  <div key={cmd.id} className="text-sm bg-gray-50 rounded p-2">
                    <p className="text-gray-900">{cmd.command}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(cmd.timestamp).toLocaleTimeString()} • 
                      Confidence: {Math.round(cmd.confidence * 100)}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Voice commands enabled</span>
            <div className="flex items-center space-x-2">
              {audioFeedback ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              <span>{audioFeedback ? 'Audio on' : 'Audio off'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceCommandInterface;
