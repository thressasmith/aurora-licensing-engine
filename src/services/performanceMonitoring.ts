import { EventEmitter } from 'events';

export interface PerformanceMetric {
  name: string;
  type: 'timing' | 'counter' | 'gauge';
  value: number;
  tags: Record<string, string>;
  timestamp: number;
}

export interface SystemHealth {
  uptime: number;
  memory: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
  };
  cpu: NodeJS.CpuUsage;
  activeConnections: number;
  cacheHitRate: number;
  databaseConnections: number;
  responseTimeP95: number;
  errorRate: number;
  throughput: number;
}

export interface PerformanceAlert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  metric: string;
  threshold: number;
  currentValue: number;
  timestamp: number;
  acknowledged: boolean;
}

export class PerformanceMonitor extends EventEmitter {
  private metrics: Map<string, PerformanceMetric[]> = new Map();
  private alerts: Map<string, PerformanceAlert> = new Map();
  private startTime: number = Date.now();
  private requestCount: number = 0;
  private errorCount: number = 0;
  private responseTimes: number[] = [];
  private cacheHits: number = 0;
  private cacheMisses: number = 0;
  private activeConnections: number = 0;
  private databaseConnections: number = 0;

  // Performance thresholds
  private readonly THRESHOLDS = {
    RESPONSE_TIME_P95: 300, // 300ms
    RESPONSE_TIME_CRITICAL: 1000, // 1 second
    ERROR_RATE: 0.001, // 0.1%
    ERROR_RATE_CRITICAL: 0.05, // 5%
    CACHE_HIT_RATE: 0.95, // 95%
    CACHE_HIT_RATE_CRITICAL: 0.8, // 80%
    MEMORY_USAGE: 0.8, // 80%
    MEMORY_USAGE_CRITICAL: 0.95, // 95%
    CPU_USAGE: 0.7, // 70%
    CPU_USAGE_CRITICAL: 0.9, // 90%
    DATABASE_CONNECTIONS: 180, // 180 connections
    DATABASE_CONNECTIONS_CRITICAL: 190, // 190 connections
  };

  constructor() {
    super();
    this.startPeriodicHealthChecks();
  }

  // Record API response time
  timing(name: string, duration: number, tags: Record<string, string> = {}) {
    const metric: PerformanceMetric = {
      name,
      type: 'timing',
      value: duration,
      tags,
      timestamp: Date.now(),
    };

    this.recordMetric(metric);
    this.responseTimes.push(duration);
    
    // Keep only last 1000 response times for P95 calculation
    if (this.responseTimes.length > 1000) {
      this.responseTimes = this.responseTimes.slice(-1000);
    }

    // Check for performance alerts
    this.checkResponseTimeAlerts(duration, tags);
  }

  // Count events
  increment(name: string, value: number = 1, tags: Record<string, string> = {}) {
    const metric: PerformanceMetric = {
      name,
      type: 'counter',
      value,
      tags,
      timestamp: Date.now(),
    };

    this.recordMetric(metric);

    if (name === 'request') {
      this.requestCount += value;
    } else if (name === 'error') {
      this.errorCount += value;
    } else if (name === 'cache_hit') {
      this.cacheHits += value;
    } else if (name === 'cache_miss') {
      this.cacheMisses += value;
    }
  }

  // Record gauge values
  gauge(name: string, value: number, tags: Record<string, string> = {}) {
    const metric: PerformanceMetric = {
      name,
      type: 'gauge',
      value,
      tags,
      timestamp: Date.now(),
    };

    this.recordMetric(metric);

    if (name === 'active_connections') {
      this.activeConnections = value;
    } else if (name === 'database_connections') {
      this.databaseConnections = value;
    }
  }

  // Record metric
  private recordMetric(metric: PerformanceMetric) {
    const key = `${metric.name}_${metric.tags.route || 'default'}`;
    
    if (!this.metrics.has(key)) {
      this.metrics.set(key, []);
    }
    
    this.metrics.get(key)!.push(metric);
    
    // Keep only last 1000 metrics per key
    const metrics = this.metrics.get(key)!;
    if (metrics.length > 1000) {
      this.metrics.set(key, metrics.slice(-1000));
    }

    // Emit metric event for real-time monitoring
    this.emit('metric', metric);
  }

  // Check response time alerts
  private checkResponseTimeAlerts(duration: number, tags: Record<string, string>) {
    if (duration > this.THRESHOLDS.RESPONSE_TIME_CRITICAL) {
      this.createAlert('critical', 'Response time critical', 'response_time', this.THRESHOLDS.RESPONSE_TIME_CRITICAL, duration, tags);
    } else if (duration > this.THRESHOLDS.RESPONSE_TIME_P95) {
      this.createAlert('high', 'Response time exceeded P95 threshold', 'response_time', this.THRESHOLDS.RESPONSE_TIME_P95, duration, tags);
    }
  }

  // Create performance alert
  private createAlert(
    severity: PerformanceAlert['severity'],
    message: string,
    metric: string,
    threshold: number,
    currentValue: number,
    tags: Record<string, string> = {}
  ) {
    const alert: PerformanceAlert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      severity,
      message,
      metric,
      threshold,
      currentValue,
      timestamp: Date.now(),
      acknowledged: false,
    };

    this.alerts.set(alert.id, alert);
    this.emit('alert', alert);

    // Auto-acknowledge low priority alerts after 5 minutes
    if (severity === 'low') {
      setTimeout(() => {
        this.acknowledgeAlert(alert.id);
      }, 5 * 60 * 1000);
    }
  }

  // Acknowledge alert
  acknowledgeAlert(alertId: string) {
    const alert = this.alerts.get(alertId);
    if (alert) {
      alert.acknowledged = true;
      this.emit('alert_acknowledged', alert);
    }
  }

  // Get system health metrics
  getSystemHealth(): SystemHealth {
    const responseTimeP95 = this.calculateP95(this.responseTimes);
    const errorRate = this.requestCount > 0 ? this.errorCount / this.requestCount : 0;
    const cacheHitRate = (this.cacheHits + this.cacheMisses) > 0 ? this.cacheHits / (this.cacheHits + this.cacheMisses) : 1;
    const throughput = this.calculateThroughput();

    return {
      uptime: Date.now() - this.startTime,
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      activeConnections: this.activeConnections,
      cacheHitRate,
      databaseConnections: this.databaseConnections,
      responseTimeP95,
      errorRate,
      throughput,
    };
  }

  // Calculate P95 response time
  private calculateP95(values: number[]): number {
    if (values.length === 0) return 0;
    
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil(sorted.length * 0.95) - 1;
    return sorted[index] || 0;
  }

  // Calculate current throughput (requests per second)
  private calculateThroughput(): number {
    const now = Date.now();
    const oneMinuteAgo = now - 60000;
    
    // Count requests in the last minute
    let recentRequests = 0;
    for (const [key, metrics] of this.metrics.entries()) {
      if (key.includes('request')) {
        recentRequests += metrics
          .filter(m => m.timestamp > oneMinuteAgo)
          .reduce((sum, m) => sum + m.value, 0);
      }
    }
    
    return recentRequests / 60; // requests per second
  }

  // Get performance metrics for a specific time range
  getMetrics(name: string, route?: string, startTime?: number, endTime?: number): PerformanceMetric[] {
    const key = `${name}_${route || 'default'}`;
    const metrics = this.metrics.get(key) || [];
    
    if (!startTime && !endTime) {
      return metrics.slice(-100); // Return last 100 metrics
    }
    
    return metrics.filter(metric => {
      if (startTime && metric.timestamp < startTime) return false;
      if (endTime && metric.timestamp > endTime) return false;
      return true;
    });
  }

  // Get active alerts
  getActiveAlerts(): PerformanceAlert[] {
    return Array.from(this.alerts.values()).filter(alert => !alert.acknowledged);
  }

  // Get alert by ID
  getAlert(alertId: string): PerformanceAlert | undefined {
    return this.alerts.get(alertId);
  }

  // Clear old metrics (older than 24 hours)
  clearOldMetrics() {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    
    for (const [key, metrics] of this.metrics.entries()) {
      const filtered = metrics.filter(metric => metric.timestamp > oneDayAgo);
      if (filtered.length === 0) {
        this.metrics.delete(key);
      } else {
        this.metrics.set(key, filtered);
      }
    }
  }

  // Start periodic health checks
  private startPeriodicHealthChecks() {
    // Health check every 30 seconds
    setInterval(() => {
      const health = this.getSystemHealth();
      
      // Check memory usage
      const memoryUsage = health.memory.heapUsed / health.memory.heapTotal;
      if (memoryUsage > this.THRESHOLDS.MEMORY_USAGE_CRITICAL) {
        this.createAlert('critical', 'Memory usage critical', 'memory_usage', this.THRESHOLDS.MEMORY_USAGE_CRITICAL, memoryUsage);
      } else if (memoryUsage > this.THRESHOLDS.MEMORY_USAGE) {
        this.createAlert('high', 'Memory usage high', 'memory_usage', this.THRESHOLDS.MEMORY_USAGE, memoryUsage);
      }

      // Check cache hit rate
      if (health.cacheHitRate < this.THRESHOLDS.CACHE_HIT_RATE_CRITICAL) {
        this.createAlert('critical', 'Cache hit rate critical', 'cache_hit_rate', this.THRESHOLDS.CACHE_HIT_RATE_CRITICAL, health.cacheHitRate);
      } else if (health.cacheHitRate < this.THRESHOLDS.CACHE_HIT_RATE) {
        this.createAlert('high', 'Cache hit rate low', 'cache_hit_rate', this.THRESHOLDS.CACHE_HIT_RATE, health.cacheHitRate);
      }

      // Check error rate
      if (health.errorRate > this.THRESHOLDS.ERROR_RATE_CRITICAL) {
        this.createAlert('critical', 'Error rate critical', 'error_rate', this.THRESHOLDS.ERROR_RATE_CRITICAL, health.errorRate);
      } else if (health.errorRate > this.THRESHOLDS.ERROR_RATE) {
        this.createAlert('high', 'Error rate high', 'error_rate', this.THRESHOLDS.ERROR_RATE, health.errorRate);
      }

      // Check database connections
      if (health.databaseConnections > this.THRESHOLDS.DATABASE_CONNECTIONS_CRITICAL) {
        this.createAlert('critical', 'Database connections critical', 'database_connections', this.THRESHOLDS.DATABASE_CONNECTIONS_CRITICAL, health.databaseConnections);
      } else if (health.databaseConnections > this.THRESHOLDS.DATABASE_CONNECTIONS) {
        this.createAlert('high', 'Database connections high', 'database_connections', this.THRESHOLDS.DATABASE_CONNECTIONS, health.databaseConnections);
      }

      // Emit health update
      this.emit('health_update', health);
    }, 30000);

    // Clear old metrics every hour
    setInterval(() => {
      this.clearOldMetrics();
    }, 60 * 60 * 1000);
  }

  // Reset all metrics (useful for testing)
  reset() {
    this.metrics.clear();
    this.alerts.clear();
    this.requestCount = 0;
    this.errorCount = 0;
    this.responseTimes = [];
    this.cacheHits = 0;
    this.cacheMisses = 0;
    this.activeConnections = 0;
    this.databaseConnections = 0;
    this.startTime = Date.now();
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();

// Export middleware for Express
export const performanceMiddleware = (req: any, res: any, next: any) => {
  const start = Date.now();
  
  // Track request
  performanceMonitor.increment('request', 1, { route: req.route?.path || req.path, method: req.method });
  
  // Override res.end to capture response time
  const originalEnd = res.end;
  res.end = function(chunk: any, encoding: any) {
    const duration = Date.now() - start;
    
    // Record response time
    performanceMonitor.timing('response_time', duration, { 
      route: req.route?.path || req.path, 
      method: req.method,
      status: res.statusCode.toString()
    });
    
    // Track errors
    if (res.statusCode >= 400) {
      performanceMonitor.increment('error', 1, { 
        route: req.route?.path || req.path, 
        method: req.method,
        status: res.statusCode.toString()
      });
    }
    
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
};
