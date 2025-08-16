import React, { useState, useEffect, useCallback } from 'react';
import { MetricCard } from './charts/MetricCard';
import { PerformanceCharts } from './PerformanceCharts';
import { AlertPanel } from './AlertSystem';
import { usePerformanceMetrics } from '../hooks/usePerformanceMetrics';
import { usePerformanceAlerts } from '../hooks/usePerformanceAlerts';

export interface PerformanceMetrics {
  apiResponseTime: number;
  errorRate: number;
  requestsPerSecond: number;
  uptime: number;
  responseTimeHistory: Array<{ timestamp: string; responseTime: number }>;
  throughputHistory: Array<{ timestamp: string; requestsPerSecond: number }>;
  cacheHitRate: number;
  databaseQueryTime: number;
  activeConnections: number;
  memoryUsage: number;
  cpuUsage: number;
}

export interface Alert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: string;
  dismissed: boolean;
}

const PerformanceMonitor: React.FC = () => {
  const { metrics, isLoading, error } = usePerformanceMetrics();
  const { alerts, dismissAlert } = usePerformanceAlerts();
  
  const checkPerformanceStatus = useCallback((metric: keyof PerformanceMetrics, value: number, target: number) => {
    if (metric === 'errorRate' || metric === 'apiResponseTime' || metric === 'databaseQueryTime') {
      return value <= target ? 'good' : value <= target * 1.2 ? 'warning' : 'critical';
    }
    if (metric === 'uptime' || metric === 'cacheHitRate') {
      return value >= target ? 'good' : value >= target * 0.95 ? 'warning' : 'critical';
    }
    if (metric === 'requestsPerSecond') {
      return value >= target ? 'good' : value >= target * 0.8 ? 'warning' : 'critical';
    }
    return 'good';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Failed to load performance metrics</h3>
            <p className="mt-2 text-sm text-red-700">{error.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="performance-monitor space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Performance Monitor</h2>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Live</span>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="API Response Time"
          value={`${metrics?.apiResponseTime || 0}ms`}
          target="< 300ms"
          status={checkPerformanceStatus('apiResponseTime', metrics?.apiResponseTime || 0, 300)}
          trend={metrics?.responseTimeHistory ? 
            metrics.responseTimeHistory[metrics.responseTimeHistory.length - 1]?.responseTime < 
            metrics.responseTimeHistory[0]?.responseTime : undefined}
        />
        <MetricCard
          title="Error Rate"
          value={`${metrics?.errorRate || 0}%`}
          target="< 0.1%"
          status={checkPerformanceStatus('errorRate', metrics?.errorRate || 0, 0.1)}
          trend={metrics?.errorRate < 0.1}
        />
        <MetricCard
          title="Throughput"
          value={`${metrics?.requestsPerSecond || 0} req/s`}
          target="> 100 req/s"
          status={checkPerformanceStatus('requestsPerSecond', metrics?.requestsPerSecond || 0, 100)}
          trend={metrics?.requestsPerSecond > 100}
        />
        <MetricCard
          title="Uptime"
          value={`${metrics?.uptime || 0}%`}
          target="> 99.9%"
          status={checkPerformanceStatus('uptime', metrics?.uptime || 0, 99.9)}
          trend={metrics?.uptime > 99.9}
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="Cache Hit Rate"
          value={`${metrics?.cacheHitRate || 0}%`}
          target="> 95%"
          status={checkPerformanceStatus('cacheHitRate', metrics?.cacheHitRate || 0, 95)}
          size="small"
        />
        <MetricCard
          title="Database Query Time"
          value={`${metrics?.databaseQueryTime || 0}ms`}
          target="< 100ms"
          status={checkPerformanceStatus('databaseQueryTime', metrics?.databaseQueryTime || 0, 100)}
          size="small"
        />
        <MetricCard
          title="Active Connections"
          value={metrics?.activeConnections || 0}
          target="< 200"
          status={checkPerformanceStatus('activeConnections', metrics?.activeConnections || 0, 200)}
          size="small"
        />
      </div>

      {/* System Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-3">System Resources</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Memory Usage</span>
                <span className="font-medium">{Math.round((metrics?.memoryUsage || 0) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((metrics?.memoryUsage || 0) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">CPU Usage</span>
                <span className="font-medium">{Math.round((metrics?.cpuUsage || 0) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((metrics?.cpuUsage || 0) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Performance Targets</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">API Response Time</span>
              <span className={metrics?.apiResponseTime <= 300 ? 'text-green-600' : 'text-red-600'}>
                {metrics?.apiResponseTime <= 300 ? '✓' : '✗'} ≤300ms
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Error Rate</span>
              <span className={metrics?.errorRate <= 0.1 ? 'text-green-600' : 'text-red-600'}>
                {metrics?.errorRate <= 0.1 ? '✓' : '✗'} ≤0.1%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Uptime</span>
              <span className={metrics?.uptime >= 99.9 ? 'text-green-600' : 'text-red-600'}>
                {metrics?.uptime >= 99.9 ? '✓' : '✗'} ≥99.9%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Database Queries</span>
              <span className={metrics?.databaseQueryTime <= 100 ? 'text-green-600' : 'text-red-600'}>
                {metrics?.databaseQueryTime <= 100 ? '✓' : '✗'} ≤100ms
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Charts */}
      {metrics && <PerformanceCharts metrics={metrics} />}

      {/* Alerts */}
      {alerts.length > 0 && (
        <AlertPanel alerts={alerts} onDismiss={dismissAlert} />
      )}
    </div>
  );
};

export default PerformanceMonitor;
