import React, { useState } from 'react';
import { Alert } from './PerformanceMonitor';

interface AlertPanelProps {
  alerts: Alert[];
  onDismiss: (id: string) => void;
}

interface AlertItemProps {
  alert: Alert;
  onDismiss: (id: string) => void;
}

const AlertItem: React.FC<AlertItemProps> = ({ alert, onDismiss }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'high':
        return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'medium':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'low':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return (
          <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      case 'high':
        return (
          <svg className="w-5 h-5 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'medium':
        return (
          <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'low':
        return (
          <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getSeverityLabel = (severity: string) => {
    return severity.charAt(0).toUpperCase() + severity.slice(1);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <div className="flex-shrink-0 mt-0.5">
            {getSeverityIcon(alert.severity)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-sm font-medium">
                {getSeverityLabel(alert.severity)} Priority Alert
              </span>
              <span className="text-xs opacity-75">
                {formatTimestamp(alert.timestamp)}
              </span>
            </div>
            <p className="text-sm">{alert.message}</p>
            
            {isExpanded && (
              <div className="mt-3 p-3 bg-white bg-opacity-50 rounded-md">
                <div className="text-xs space-y-1">
                  <div><strong>Alert ID:</strong> {alert.id}</div>
                  <div><strong>Timestamp:</strong> {new Date(alert.timestamp).toISOString()}</div>
                  <div><strong>Severity:</strong> {alert.severity}</div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            {isExpanded ? 'Less' : 'More'}
          </button>
          <button
            onClick={() => onDismiss(alert.id)}
            className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};

export const AlertPanel: React.FC<AlertPanelProps> = ({ alerts, onDismiss }) => {
  const activeAlerts = alerts.filter(alert => !alert.dismissed);
  
  if (activeAlerts.length === 0) {
    return null;
  }

  const criticalAlerts = activeAlerts.filter(alert => alert.severity === 'critical');
  const highAlerts = activeAlerts.filter(alert => alert.severity === 'high');
  const mediumAlerts = activeAlerts.filter(alert => alert.severity === 'medium');
  const lowAlerts = activeAlerts.filter(alert => alert.severity === 'low');

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Performance Alerts</h3>
        <div className="flex items-center space-x-4 text-sm">
          {criticalAlerts.length > 0 && (
            <span className="flex items-center space-x-1 text-red-600">
              <div className="w-2 h-2 bg-red-600 rounded-full"></div>
              <span>{criticalAlerts.length} Critical</span>
            </span>
          )}
          {highAlerts.length > 0 && (
            <span className="flex items-center space-x-1 text-orange-600">
              <div className="w-2 h-2 bg-orange-600 rounded-full"></div>
              <span>{highAlerts.length} High</span>
            </span>
          )}
          {mediumAlerts.length > 0 && (
            <span className="flex items-center space-x-1 text-yellow-600">
              <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
              <span>{mediumAlerts.length} Medium</span>
            </span>
          )}
          {lowAlerts.length > 0 && (
            <span className="flex items-center space-x-1 text-blue-600">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <span>{lowAlerts.length} Low</span>
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {/* Critical alerts first */}
        {criticalAlerts.map(alert => (
          <AlertItem key={alert.id} alert={alert} onDismiss={onDismiss} />
        ))}
        
        {/* High priority alerts */}
        {highAlerts.map(alert => (
          <AlertItem key={alert.id} alert={alert} onDismiss={onDismiss} />
        ))}
        
        {/* Medium priority alerts */}
        {mediumAlerts.map(alert => (
          <AlertItem key={alert.id} alert={alert} onDismiss={onDismiss} />
        ))}
        
        {/* Low priority alerts */}
        {lowAlerts.map(alert => (
          <AlertItem key={alert.id} alert={alert} onDismiss={onDismiss} />
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Total Active Alerts: {activeAlerts.length}</span>
          <button
            onClick={() => activeAlerts.forEach(alert => onDismiss(alert.id))}
            className="text-blue-600 hover:text-blue-800 transition-colors"
          >
            Dismiss All
          </button>
        </div>
      </div>
    </div>
  );
};
