import { performanceMonitor } from './performanceMonitoring';

export interface QueryMetrics {
  query: string;
  calls: number;
  totalTime: number;
  meanTime: number;
  minTime: number;
  maxTime: number;
  rows: number;
  sharedBlksHit: number;
  sharedBlksRead: number;
  hitPercent: number;
  lastExecuted: Date;
}

export interface DatabaseHealth {
  connections: {
    active: number;
    idle: number;
    total: number;
    maxConnections: number;
    utilization: number;
  };
  performance: {
    slowQueries: number;
    avgResponseTime: number;
    cacheHitRate: number;
    activeTransactions: number;
  };
  resources: {
    memoryUsage: number;
    diskUsage: number;
    cpuUsage: number;
  };
  status: 'healthy' | 'warning' | 'critical';
}

export interface PerformanceRecommendation {
  type: 'index' | 'query' | 'connection' | 'cache' | 'maintenance';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
  sql?: string;
}

export class DatabaseMonitor {
  private queryMetrics: Map<string, QueryMetrics> = new Map();
  private slowQueryThreshold: number = 100; // 100ms
  private connectionPool: any; // Database connection pool
  private healthCheckInterval: NodeJS.Timeout | null = null;
  private isMonitoring: boolean = false;

  constructor() {
    this.initializeMonitoring();
  }

  private initializeMonitoring() {
    // In a real application, this would connect to your database
    // For demo purposes, we'll simulate database monitoring
    this.startHealthChecks();
    this.isMonitoring = true;
  }

  // Start periodic health checks
  private startHealthChecks() {
    this.healthCheckInterval = setInterval(() => {
      this.performHealthCheck();
    }, 30000); // Every 30 seconds
  }

  // Record query execution
  recordQuery(
    query: string,
    duration: number,
    rows: number = 0,
    sharedBlksHit: number = 0,
    sharedBlksRead: number = 0
  ) {
    const key = this.normalizeQuery(query);
    const now = new Date();

    if (this.queryMetrics.has(key)) {
      const existing = this.queryMetrics.get(key)!;
      existing.calls += 1;
      existing.totalTime += duration;
      existing.meanTime = existing.totalTime / existing.calls;
      existing.minTime = Math.min(existing.minTime, duration);
      existing.maxTime = Math.max(existing.maxTime, duration);
      existing.rows += rows;
      existing.sharedBlksHit += sharedBlksHit;
      existing.sharedBlksRead += sharedBlksRead;
      existing.hitPercent = (existing.sharedBlksHit / (existing.sharedBlksHit + existing.sharedBlksRead)) * 100;
      existing.lastExecuted = now;
    } else {
      this.queryMetrics.set(key, {
        query: key,
        calls: 1,
        totalTime: duration,
        meanTime: duration,
        minTime: duration,
        maxTime: duration,
        rows,
        sharedBlksHit,
        sharedBlksRead,
        hitPercent: sharedBlksRead === 0 ? 100 : (sharedBlksHit / (sharedBlksHit + sharedBlksRead)) * 100,
        lastExecuted: now,
      });
    }

    // Record performance metrics
    performanceMonitor.timing('database_query', duration, { 
      query: key,
      slow: duration > this.slowQueryThreshold ? 'true' : 'false'
    });

    // Check for slow query alerts
    if (duration > this.slowQueryThreshold) {
      this.checkSlowQueryAlert(key, duration);
    }
  }

  // Normalize query for grouping similar queries
  private normalizeQuery(query: string): string {
    // Remove specific values and keep structure
    return query
      .replace(/\d+/g, 'N')
      .replace(/'[^']*'/g, "'VALUE'")
      .replace(/"[^"]*"/g, '"VALUE"')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Check for slow query alerts
  private checkSlowQueryAlert(query: string, duration: number) {
    if (duration > 1000) { // Critical: > 1 second
      performanceMonitor.increment('slow_query_critical', 1, { query });
    } else if (duration > 500) { // High: > 500ms
      performanceMonitor.increment('slow_query_high', 1, { query });
    } else if (duration > this.slowQueryThreshold) { // Warning: > 100ms
      performanceMonitor.increment('slow_query_warning', 1, { query });
    }
  }

  // Get slow queries
  getSlowQueries(limit: number = 10): QueryMetrics[] {
    return Array.from(this.queryMetrics.values())
      .filter(metric => metric.meanTime > this.slowQueryThreshold)
      .sort((a, b) => b.meanTime - a.meanTime)
      .slice(0, limit);
  }

  // Get query performance statistics
  getQueryStats(): {
    totalQueries: number;
    slowQueries: number;
    avgResponseTime: number;
    totalExecutionTime: number;
    cacheHitRate: number;
  } {
    const metrics = Array.from(this.queryMetrics.values());
    const totalQueries = metrics.reduce((sum, m) => sum + m.calls, 0);
    const slowQueries = metrics.filter(m => m.meanTime > this.slowQueryThreshold).length;
    const totalExecutionTime = metrics.reduce((sum, m) => sum + m.totalTime, 0);
    const avgResponseTime = totalQueries > 0 ? totalExecutionTime / totalQueries : 0;
    
    const totalHits = metrics.reduce((sum, m) => sum + m.sharedBlksHit, 0);
    const totalReads = metrics.reduce((sum, m) => sum + m.sharedBlksRead, 0);
    const cacheHitRate = (totalHits + totalReads) > 0 ? (totalHits / (totalHits + totalReads)) * 100 : 100;

    return {
      totalQueries,
      slowQueries,
      avgResponseTime,
      totalExecutionTime,
      cacheHitRate,
    };
  }

  // Get database health status
  async getDatabaseHealth(): Promise<DatabaseHealth> {
    // Simulate database health check
    const connections = {
      active: Math.floor(Math.random() * 50) + 20,
      idle: Math.floor(Math.random() * 30) + 10,
      total: 0,
      maxConnections: 200,
      utilization: 0,
    };
    connections.total = connections.active + connections.idle;
    connections.utilization = (connections.total / connections.maxConnections) * 100;

    const stats = this.getQueryStats();
    const performance = {
      slowQueries: stats.slowQueries,
      avgResponseTime: stats.avgResponseTime,
      cacheHitRate: stats.cacheHitRate,
      activeTransactions: Math.floor(Math.random() * 20) + 5,
    };

    const resources = {
      memoryUsage: Math.random() * 0.3 + 0.4, // 40-70%
      diskUsage: Math.random() * 0.2 + 0.3, // 30-50%
      cpuUsage: Math.random() * 0.4 + 0.2, // 20-60%
    };

    // Determine overall status
    let status: DatabaseHealth['status'] = 'healthy';
    if (connections.utilization > 80 || performance.cacheHitRate < 80 || resources.memoryUsage > 0.8) {
      status = 'critical';
    } else if (connections.utilization > 60 || performance.cacheHitRate < 90 || resources.memoryUsage > 0.6) {
      status = 'warning';
    }

    return {
      connections,
      performance,
      resources,
      status,
    };
  }

  // Get performance recommendations
  getPerformanceRecommendations(): PerformanceRecommendation[] {
    const recommendations: PerformanceRecommendation[] = [];
    const stats = this.getQueryStats();
    const slowQueries = this.getSlowQueries(5);

    // Check for slow queries
    if (slowQueries.length > 0) {
      recommendations.push({
        type: 'query',
        priority: 'high',
        title: 'Optimize Slow Queries',
        description: `${slowQueries.length} queries are taking longer than ${this.slowQueryThreshold}ms to execute`,
        impact: 'High - Affects user experience and system performance',
        effort: 'medium',
        sql: slowQueries.map(q => `-- ${q.query}\n-- Avg time: ${q.meanTime.toFixed(2)}ms\n-- Calls: ${q.calls}`).join('\n\n'),
      });
    }

    // Check cache hit rate
    if (stats.cacheHitRate < 90) {
      recommendations.push({
        type: 'cache',
        priority: 'medium',
        title: 'Improve Cache Hit Rate',
        description: `Current cache hit rate is ${stats.cacheHitRate.toFixed(1)}%, target is 90%+`,
        impact: 'Medium - Reduces database load and improves response times',
        effort: 'low',
      });
    }

    // Check for frequently called queries
    const frequentQueries = Array.from(this.queryMetrics.values())
      .filter(m => m.calls > 100)
      .sort((a, b) => b.calls - a.calls)
      .slice(0, 3);

    if (frequentQueries.length > 0) {
      recommendations.push({
        type: 'cache',
        priority: 'medium',
        title: 'Cache Frequently Executed Queries',
        description: `${frequentQueries.length} queries are executed frequently and could benefit from caching`,
        impact: 'Medium - Reduces database load for common operations',
        effort: 'low',
      });
    }

    // Check connection pool utilization
    this.getDatabaseHealth().then(health => {
      if (health.connections.utilization > 70) {
        recommendations.push({
          type: 'connection',
          priority: 'high',
          title: 'Optimize Connection Pool',
          description: `Connection pool utilization is ${health.connections.utilization.toFixed(1)}%`,
          impact: 'High - May cause connection timeouts and errors',
          effort: 'medium',
        });
      }
    });

    return recommendations;
  }

  // Perform health check
  private async performHealthCheck() {
    try {
      const health = await this.getDatabaseHealth();
      
      // Update performance metrics
      performanceMonitor.gauge('database_connections', health.connections.total);
      performanceMonitor.gauge('database_cache_hit_rate', health.performance.cacheHitRate);
      performanceMonitor.gauge('database_avg_response_time', health.performance.avgResponseTime);

      // Check for critical conditions
      if (health.status === 'critical') {
        performanceMonitor.increment('database_health_critical', 1);
      } else if (health.status === 'warning') {
        performanceMonitor.increment('database_health_warning', 1);
      }

      // Emit health update event
      this.emit('health_update', health);
    } catch (error) {
      console.error('Database health check failed:', error);
      performanceMonitor.increment('database_health_check_error', 1);
    }
  }

  // Set slow query threshold
  setSlowQueryThreshold(threshold: number) {
    this.slowQueryThreshold = threshold;
  }

  // Get query metrics for a specific query
  getQueryMetrics(query: string): QueryMetrics | undefined {
    const normalized = this.normalizeQuery(query);
    return this.queryMetrics.get(normalized);
  }

  // Clear old metrics (older than 24 hours)
  clearOldMetrics() {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    
    for (const [key, metric] of this.queryMetrics.entries()) {
      if (metric.lastExecuted.getTime() < oneDayAgo) {
        this.queryMetrics.delete(key);
      }
    }
  }

  // Reset all metrics (useful for testing)
  reset() {
    this.queryMetrics.clear();
  }

  // Stop monitoring
  stop() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }
    this.isMonitoring = false;
  }

  // Check if monitoring is active
  isActive(): boolean {
    return this.isMonitoring;
  }

  // Get monitoring statistics
  getMonitoringStats() {
    return {
      isActive: this.isMonitoring,
      queryMetricsCount: this.queryMetrics.size,
      slowQueryThreshold: this.slowQueryThreshold,
      lastHealthCheck: this.healthCheckInterval ? 'active' : 'inactive',
    };
  }
}

// Export singleton instance
export const databaseMonitor = new DatabaseMonitor();

// Export database performance decorator
export function MonitorQuery() {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const start = Date.now();
      
      try {
        const result = await method.apply(this, args);
        const duration = Date.now() - start;
        
        // Record query performance
        databaseMonitor.recordQuery(
          `${target.constructor.name}.${propertyName}`,
          duration,
          Array.isArray(result) ? result.length : 1
        );
        
        return result;
      } catch (error) {
        const duration = Date.now() - start;
        
        // Record failed query
        databaseMonitor.recordQuery(
          `${target.constructor.name}.${propertyName}`,
          duration,
          0
        );
        
        throw error;
      }
    };
  };
}
