import React, { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

interface LoadTestConfig {
  duration: number; // minutes
  users: number;
  rampUpTime: number; // seconds
  targetUrl: string;
  requestType: 'GET' | 'POST' | 'PUT' | 'DELETE';
  payload?: string;
}

interface LoadTestResult {
  timestamp: string;
  responseTime: number;
  statusCode: number;
  success: boolean;
  error?: string;
}

interface LoadTestMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  avgResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  requestsPerSecond: number;
  errorRate: number;
  throughput: number;
}

const LoadTestRunner: React.FC = () => {
  const [config, setConfig] = useState<LoadTestConfig>({
    duration: 5,
    users: 10,
    rampUpTime: 30,
    targetUrl: 'https://api.aurora.com/health',
    requestType: 'GET',
  });

  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<LoadTestResult[]>([]);
  const [metrics, setMetrics] = useState<LoadTestMetrics | null>(null);
  const [currentPhase, setCurrentPhase] = useState<string>('idle');
  const [progress, setProgress] = useState(0);

  // Calculate response time percentiles
  const calculatePercentile = (values: number[], percentile: number): number => {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil(sorted.length * percentile) - 1;
    return sorted[index] || 0;
  };

  // Update metrics based on results
  const updateMetrics = useCallback((newResults: LoadTestResult[]) => {
    if (newResults.length === 0) return;

    const responseTimes = newResults
      .filter(r => r.success)
      .map(r => r.responseTime);

    const successfulRequests = newResults.filter(r => r.success).length;
    const failedRequests = newResults.filter(r => !r.success).length;
    const totalRequests = newResults.length;

    const avgResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length 
      : 0;

    const p95ResponseTime = calculatePercentile(responseTimes, 0.95);
    const p99ResponseTime = calculatePercentile(responseTimes, 0.99);

    // Calculate requests per second (last 10 seconds)
    const now = Date.now();
    const recentResults = newResults.filter(r => 
      now - new Date(r.timestamp).getTime() < 10000
    );
    const requestsPerSecond = recentResults.length / 10;

    const errorRate = totalRequests > 0 ? (failedRequests / totalRequests) * 100 : 0;

    setMetrics({
      totalRequests,
      successfulRequests,
      failedRequests,
      avgResponseTime: Math.round(avgResponseTime),
      p95ResponseTime: Math.round(p95ResponseTime),
      p99ResponseTime: Math.round(p99ResponseTime),
      requestsPerSecond: Math.round(requestsPerSecond * 100) / 100,
      errorRate: Math.round(errorRate * 100) / 100,
      throughput: Math.round(requestsPerSecond * 100) / 100,
    });
  }, []);

  // Simulate load test request
  const simulateRequest = async (): Promise<LoadTestResult> => {
    const start = Date.now();
    const timestamp = new Date().toISOString();

    try {
      // Simulate network delay and potential failures
      const delay = Math.random() * 200 + 50; // 50-250ms
      const shouldFail = Math.random() < 0.05; // 5% failure rate

      await new Promise(resolve => setTimeout(resolve, delay));

      if (shouldFail) {
        throw new Error('Simulated network error');
      }

      const responseTime = Date.now() - start;
      const statusCode = Math.random() < 0.9 ? 200 : 429; // 90% success, 10% rate limit

      return {
        timestamp,
        responseTime,
        statusCode,
        success: statusCode === 200,
      };
    } catch (error) {
      const responseTime = Date.now() - start;
      return {
        timestamp,
        responseTime,
        statusCode: 500,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  // Run load test
  const runLoadTest = async () => {
    if (isRunning) return;

    setIsRunning(true);
    setResults([]);
    setMetrics(null);
    setProgress(0);

    const totalDuration = config.duration * 60 * 1000; // Convert to milliseconds
    const startTime = Date.now();
    const requestsPerSecond = config.users / (config.rampUpTime / 60); // Users per second
    const interval = 1000 / requestsPerSecond; // Interval between requests

    setCurrentPhase('ramp-up');

    // Ramp up phase
    for (let i = 0; i < config.users; i++) {
      if (!isRunning) break;
      
      const result = await simulateRequest();
      setResults(prev => [...prev, result]);
      updateMetrics([...results, result]);
      
      await new Promise(resolve => setTimeout(resolve, interval));
      setProgress((i / config.users) * 100);
    }

    setCurrentPhase('steady-state');

    // Steady state phase
    const steadyStateStart = Date.now();
    while (Date.now() - startTime < totalDuration && isRunning) {
      const result = await simulateRequest();
      setResults(prev => [...prev, result]);
      updateMetrics([...results, result]);
      
      const elapsed = Date.now() - startTime;
      setProgress((elapsed / totalDuration) * 100);
      
      await new Promise(resolve => setTimeout(resolve, interval));
    }

    setCurrentPhase('completed');
    setIsRunning(false);
    setProgress(100);
  };

  // Stop load test
  const stopLoadTest = () => {
    setIsRunning(false);
    setCurrentPhase('stopped');
  };

  // Clear results
  const clearResults = () => {
    setResults([]);
    setMetrics(null);
    setProgress(0);
    setCurrentPhase('idle');
  };

  // Export results
  const exportResults = () => {
    const csvContent = [
      'Timestamp,ResponseTime,StatusCode,Success,Error',
      ...results.map(r => 
        `${r.timestamp},${r.responseTime},${r.statusCode},${r.success},${r.error || ''}`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `load-test-results-${new Date().toISOString()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="load-test-runner space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Load Test Runner</h2>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
          }`}></div>
          <span className="text-sm text-gray-600">
            {isRunning ? 'Running' : 'Idle'}
          </span>
        </div>
      </div>

      {/* Configuration Panel */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Test Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duration (minutes)
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={config.duration}
              onChange={(e) => setConfig(prev => ({ ...prev, duration: parseInt(e.target.value) || 1 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isRunning}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Concurrent Users
            </label>
            <input
              type="number"
              min="1"
              max="1000"
              value={config.users}
              onChange={(e) => setConfig(prev => ({ ...prev, users: parseInt(e.target.value) || 1 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isRunning}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ramp Up (seconds)
            </label>
            <input
              type="number"
              min="5"
              max="300"
              value={config.rampUpTime}
              onChange={(e) => setConfig(prev => ({ ...prev, rampUpTime: parseInt(e.target.value) || 30 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isRunning}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Request Type
            </label>
            <select
              value={config.requestType}
              onChange={(e) => setConfig(prev => ({ ...prev, requestType: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isRunning}
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
            </select>
          </div>
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Target URL
          </label>
          <input
            type="url"
            value={config.targetUrl}
            onChange={(e) => setConfig(prev => ({ ...prev, targetUrl: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isRunning}
          />
        </div>

        {config.requestType !== 'GET' && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Request Payload (JSON)
            </label>
            <textarea
              value={config.payload || ''}
              onChange={(e) => setConfig(prev => ({ ...prev, payload: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isRunning}
              placeholder='{"key": "value"}'
            />
          </div>
        )}
      </div>

      {/* Control Panel */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Test Controls</h3>
          <div className="text-sm text-gray-600">
            Phase: <span className="font-medium capitalize">{currentPhase}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={runLoadTest}
            disabled={isRunning}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRunning ? 'Running...' : 'Start Test'}
          </button>
          
          <button
            onClick={stopLoadTest}
            disabled={!isRunning}
            className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Stop Test
          </button>
          
          <button
            onClick={clearResults}
            disabled={isRunning}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear Results
          </button>
          
          <button
            onClick={exportResults}
            disabled={results.length === 0}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Export Results
          </button>
        </div>

        {/* Progress Bar */}
        {isRunning && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Metrics Dashboard */}
      {metrics && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Test Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{metrics.totalRequests}</div>
              <div className="text-sm text-gray-600">Total Requests</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{metrics.successfulRequests}</div>
              <div className="text-sm text-gray-600">Successful</div>
            </div>
            
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{metrics.failedRequests}</div>
              <div className="text-sm text-gray-600">Failed</div>
            </div>
            
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{metrics.errorRate}%</div>
              <div className="text-sm text-gray-600">Error Rate</div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{metrics.avgResponseTime}ms</div>
              <div className="text-sm text-gray-600">Avg Response Time</div>
            </div>
            
            <div className="text-center p-4 bg-indigo-50 rounded-lg">
              <div className="text-2xl font-bold text-indigo-600">{metrics.p95ResponseTime}ms</div>
              <div className="text-sm text-gray-600">P95 Response Time</div>
            </div>
            
            <div className="text-center p-4 bg-pink-50 rounded-lg">
              <div className="text-2xl font-bold text-pink-600">{metrics.p99ResponseTime}ms</div>
              <div className="text-sm text-gray-600">P99 Response Time</div>
            </div>
            
            <div className="text-center p-4 bg-teal-50 rounded-lg">
              <div className="text-2xl font-bold text-teal-600">{metrics.requestsPerSecond}</div>
              <div className="text-sm text-gray-600">Requests/Second</div>
            </div>
          </div>
        </div>
      )}

      {/* Response Time Chart */}
      {results.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Response Time Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={results.slice(-100)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                  stroke="#6b7280"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#6b7280"
                  fontSize={12}
                  label={{ value: 'Response Time (ms)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleString()}
                  formatter={(value: number) => [value + 'ms', 'Response Time']}
                />
                <Line 
                  type="monotone" 
                  dataKey="responseTime" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={false}
                />
                <Line 
                  type="monotone" 
                  dataKey="statusCode" 
                  stroke="#ef4444" 
                  strokeWidth={1}
                  dot={false}
                  yAxisId={1}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Results Table */}
      {results.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Test Results</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Response Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Success
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Error
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.slice(-50).map((result, index) => (
                  <tr key={index} className={result.success ? 'bg-green-50' : 'bg-red-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(result.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {result.responseTime}ms
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        result.statusCode >= 200 && result.statusCode < 300 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {result.statusCode}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        result.success 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {result.success ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {result.error || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoadTestRunner;
