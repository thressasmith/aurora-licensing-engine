import { useState, useEffect, useCallback } from 'react';
import { Alert } from '../components/PerformanceMonitor';

interface UsePerformanceAlertsReturn {
  alerts: Alert[];
  dismissAlert: (id: string) => void;
  addAlert: (alert: Omit<Alert, 'id' | 'timestamp'>) => void;
  clearAllAlerts: () => void;
}

export const usePerformanceAlerts = (): UsePerformanceAlertsReturn => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const generateAlertId = () => `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const addAlert = useCallback((alert: Omit<Alert, 'id' | 'timestamp'>) => {
    const newAlert: Alert = {
      ...alert,
      id: generateAlertId(),
      timestamp: new Date().toISOString(),
      dismissed: false,
    };

    setAlerts(prev => [newAlert, ...prev]);

    // Auto-dismiss low priority alerts after 5 minutes
    if (alert.severity === 'low') {
      setTimeout(() => {
        dismissAlert(newAlert.id);
      }, 5 * 60 * 1000);
    }
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === id ? { ...alert, dismissed: true } : alert
    ));
  }, []);

  const clearAllAlerts = useCallback(() => {
    setAlerts(prev => prev.map(alert => ({ ...alert, dismissed: true })));
  }, []);

  // Generate sample alerts for demonstration
  useEffect(() => {
    const sampleAlerts: Omit<Alert, 'id' | 'timestamp'>[] = [
      {
        severity: 'critical',
        message: 'API response time exceeded 500ms threshold - immediate attention required',
        dismissed: false,
      },
      {
        severity: 'high',
        message: 'Database connection pool reaching capacity (85% utilized)',
        dismissed: false,
      },
      {
        severity: 'medium',
        message: 'Cache hit rate dropped below 90% - performance degradation detected',
        dismissed: false,
      },
      {
        severity: 'low',
        message: 'Memory usage increased to 65% - monitor for trends',
        dismissed: false,
      },
    ];

    // Add sample alerts with delays to simulate real-time monitoring
    sampleAlerts.forEach((alert, index) => {
      setTimeout(() => {
        addAlert(alert);
      }, index * 2000); // 2 second intervals
    });
  }, [addAlert]);

  // Simulate new alerts based on performance conditions
  useEffect(() => {
    const alertInterval = setInterval(() => {
      const random = Math.random();
      
      if (random < 0.1) { // 10% chance of critical alert
        addAlert({
          severity: 'critical',
          message: 'High error rate detected - system stability compromised',
          dismissed: false,
        });
      } else if (random < 0.25) { // 15% chance of high priority alert
        addAlert({
          severity: 'high',
          message: 'Response time spike detected - investigate recent deployments',
          dismissed: false,
        });
      } else if (random < 0.4) { // 15% chance of medium priority alert
        addAlert({
          severity: 'medium',
          message: 'CPU usage trending upward - consider scaling resources',
          dismissed: false,
        });
      } else if (random < 0.5) { // 10% chance of low priority alert
        addAlert({
          severity: 'low',
          message: 'Minor performance fluctuation detected - within normal range',
          dismissed: false,
        });
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(alertInterval);
  }, [addAlert]);

  return {
    alerts,
    dismissAlert,
    addAlert,
    clearAllAlerts,
  };
};
