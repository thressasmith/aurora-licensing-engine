import { useState, useEffect, useCallback } from 'react';
import { PerformanceMetrics } from '../components/PerformanceMonitor';

interface UsePerformanceMetricsReturn {
  metrics: PerformanceMetrics | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export const usePerformanceMetrics = (): UsePerformanceMetricsReturn => {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const generateMockData = useCallback((): PerformanceMetrics => {
    const now = new Date();
    const responseTimeHistory = Array.from({ length: 20 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (19 - i) * 30000).toISOString(), // 30 second intervals
      responseTime: Math.random() * 200 + 50 // 50-250ms
    }));

    const throughputHistory = Array.from({ length: 20 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (19 - i) * 30000).toISOString(),
      requestsPerSecond: Math.random() * 50 + 75 // 75-125 req/s
    }));

    return {
      apiResponseTime: Math.round(responseTimeHistory[responseTimeHistory.length - 1]?.responseTime || 150),
      errorRate: Math.random() * 0.05, // 0-5%
      requestsPerSecond: Math.round(throughputHistory[throughputHistory.length - 1]?.requestsPerSecond || 100),
      uptime: 99.95 + Math.random() * 0.05, // 99.95-100%
      responseTimeHistory,
      throughputHistory,
      cacheHitRate: 95 + Math.random() * 4, // 95-99%
      databaseQueryTime: Math.random() * 80 + 20, // 20-100ms
      activeConnections: Math.floor(Math.random() * 100 + 50), // 50-150
      memoryUsage: Math.random() * 0.3 + 0.4, // 40-70%
      cpuUsage: Math.random() * 0.4 + 0.2, // 20-60%
    };
  }, []);

  const fetchMetrics = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // In a real application, this would be an API call
      // const response = await fetch('/api/monitoring/metrics');
      // const data = await response.json();
      
      // For demo purposes, generate mock data
      const mockData = generateMockData();
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setMetrics(mockData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch metrics'));
    } finally {
      setIsLoading(false);
    }
  }, [generateMockData]);

  const refetch = useCallback(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  useEffect(() => {
    fetchMetrics();

    // Set up real-time updates every 30 seconds
    const interval = setInterval(() => {
      if (metrics) {
        // Update with new data point
        const now = new Date();
        const newResponseTime = Math.random() * 200 + 50;
        const newThroughput = Math.random() * 50 + 75;

        setMetrics(prev => {
          if (!prev) return prev;

          const newResponseTimeHistory = [
            ...prev.responseTimeHistory.slice(1),
            { timestamp: now.toISOString(), responseTime: newResponseTime }
          ];

          const newThroughputHistory = [
            ...prev.throughputHistory.slice(1),
            { timestamp: now.toISOString(), requestsPerSecond: newThroughput }
          ];

          return {
            ...prev,
            apiResponseTime: Math.round(newResponseTime),
            requestsPerSecond: Math.round(newThroughput),
            responseTimeHistory: newResponseTimeHistory,
            throughputHistory: newThroughputHistory,
            // Update other metrics slightly
            errorRate: Math.max(0, prev.errorRate + (Math.random() - 0.5) * 0.01),
            cacheHitRate: Math.max(90, Math.min(100, prev.cacheHitRate + (Math.random() - 0.5) * 2)),
            databaseQueryTime: Math.max(10, Math.min(150, prev.databaseQueryTime + (Math.random() - 0.5) * 20)),
            activeConnections: Math.max(10, Math.min(200, prev.activeConnections + Math.floor((Math.random() - 0.5) * 10))),
            memoryUsage: Math.max(0.1, Math.min(0.9, prev.memoryUsage + (Math.random() - 0.5) * 0.1)),
            cpuUsage: Math.max(0.05, Math.min(0.95, prev.cpuUsage + (Math.random() - 0.5) * 0.1)),
          };
        });
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchMetrics, metrics]);

  return {
    metrics,
    isLoading,
    error,
    refetch,
  };
};
