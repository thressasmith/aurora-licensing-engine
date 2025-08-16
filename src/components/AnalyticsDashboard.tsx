import React, { useState, useEffect, useCallback } from 'react';
import { ExecutiveKPIRow } from './ExecutiveKPIRow';
import { PipelineKanban } from './PipelineKanban';
import { AnalyticsService } from '../services/analytics';
import { 
  KPI, 
  PipelineStage, 
  FilterConfig,
  DateRange,
  DASHBOARD_CONFIG 
} from '../types/analytics';

interface AnalyticsDashboardProps {
  tenantId?: string;
  userId?: string;
  userRole?: 'admin' | 'editor' | 'commenter' | 'auditor';
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  tenantId,
  userId,
  userRole = 'admin'
}) => {
  const [analyticsService] = useState(() => new AnalyticsService());
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState<'overview' | 'pipeline' | 'revenue' | 'tenants' | 'predictive'>('overview');
  
  // Data state
  const [kpis, setKpis] = useState<KPI[]>([]);
  const [pipelineHealth, setPipelineHealth] = useState<{
    stages: PipelineStage[];
    conversions: any[];
    stuckOpportunities: any[];
  }>({ stages: [], conversions: [], stuckOpportunities: [] });
  const [revenueForecasting, setRevenueForecasting] = useState<any>(null);
  const [tenantAnalytics, setTenantAnalytics] = useState<any>(null);
  const [predictiveAnalytics, setPredictiveAnalytics] = useState<any>(null);
  
  // Filter state
  const [currentFilters, setCurrentFilters] = useState<Record<string, any>>({});
  const [savedFilters, setSavedFilters] = useState<FilterConfig[]>([]);
  const [dateRange, setDateRange] = useState<DateRange>({ type: 'this_quarter' });
  
  // Performance tracking
  const [performanceMetrics, setPerformanceMetrics] = useState<Map<string, any>>(new Map());

  // Initialize dashboard
  useEffect(() => {
    initializeDashboard();
    
    // Set up real-time updates
    const handleMetricsUpdate = (data: any) => {
      console.log('Metrics updated:', data);
      // In real app, update specific metrics based on update type
    };

    analyticsService.on('metricsUpdated', handleMetricsUpdate);

    return () => {
      analyticsService.off('metricsUpdated', handleMetricsUpdate);
      analyticsService.destroy();
    };
  }, []);

  const initializeDashboard = async () => {
    try {
      setIsLoading(true);
      
      // Load all dashboard data in parallel
      const [
        kpisData,
        pipelineData,
        revenueData,
        tenantData,
        predictiveData
      ] = await Promise.all([
        analyticsService.getExecutiveKPIs(currentFilters),
        analyticsService.getPipelineHealth(currentFilters),
        analyticsService.getRevenueForecasting(currentFilters),
        analyticsService.getTenantAnalytics(currentFilters),
        analyticsService.getPredictiveAnalytics(currentFilters)
      ]);

      setKpis(kpisData);
      setPipelineHealth(pipelineData);
      setRevenueForecasting(revenueData);
      setTenantAnalytics(tenantData);
      setPredictiveAnalytics(predictiveData);
      
      // Update performance metrics
      setPerformanceMetrics(analyticsService.getPerformanceMetrics());
      
    } catch (error) {
      console.error('Failed to initialize dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshDashboard = useCallback(async () => {
    setLastRefresh(new Date());
    await initializeDashboard();
  }, [currentFilters]);

  const handleKPIClick = (kpi: KPI) => {
    console.log('KPI clicked:', kpi);
    // In real app, this would open a detailed view or drill-down
  };

  const handleOpportunityMove = (opportunityId: string, fromStage: string, toStage: string) => {
    console.log('Opportunity moved:', { opportunityId, fromStage, toStage });
    // In real app, this would update the opportunity stage in the backend
    refreshDashboard();
  };

  const handleOpportunityClick = (opportunity: any) => {
    console.log('Opportunity clicked:', opportunity);
    // In real app, this would open the opportunity detail view
  };

  const handleStageClick = (stage: PipelineStage) => {
    console.log('Stage clicked:', stage);
    // In real app, this would open a detailed stage view
  };

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setCurrentFilters(newFilters);
    // Debounce filter changes to avoid excessive API calls
    setTimeout(() => {
      refreshDashboard();
    }, 500);
  };

  const handleDateRangeChange = (newDateRange: DateRange) => {
    setDateRange(newDateRange);
    // Convert date range to filters
    const filters = { ...currentFilters, dateRange: newDateRange };
    setCurrentFilters(filters);
    setTimeout(() => {
      refreshDashboard();
    }, 500);
  };

  const saveFilterSet = (name: string, filters: Record<string, any>) => {
    const newFilterSet: FilterConfig = {
      id: `filter_${Date.now()}`,
      name,
      filters,
      isDefault: false,
      createdBy: userId || 'unknown',
      createdAt: new Date().toISOString()
    };
    
    setSavedFilters(prev => [...prev, newFilterSet]);
  };

  const loadFilterSet = (filterSet: FilterConfig) => {
    setCurrentFilters(filterSet.filters);
    if (filterSet.filters.dateRange) {
      setDateRange(filterSet.filters.dateRange);
    }
    refreshDashboard();
  };

  const exportDashboard = async (format: 'pdf' | 'csv' | 'excel') => {
    try {
      console.log(`Exporting dashboard as ${format}...`);
      // In real app, this would generate and download the export file
      
      // Simulate export time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Export completed');
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const getTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <ExecutiveKPIRow
              kpis={kpis}
              onKPIClick={handleKPIClick}
              onRefresh={refreshDashboard}
              isLoading={isLoading}
            />
            
            <PipelineKanban
              stages={pipelineHealth.stages}
              onOpportunityMove={handleOpportunityMove}
              onOpportunityClick={handleOpportunityClick}
              onStageClick={handleStageClick}
              isLoading={isLoading}
            />
          </div>
        );
        
      case 'pipeline':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Pipeline Analytics</h2>
              <p className="text-gray-600">Detailed pipeline analysis and stage conversion metrics</p>
            </div>
          </div>
        );
        
      case 'revenue':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Revenue Forecasting</h2>
              <p className="text-gray-600">Revenue projections, attribution, and seasonal trends</p>
            </div>
          </div>
        );
        
      case 'tenants':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Tenant Analytics</h2>
              <p className="text-gray-600">White-label partner performance and engagement metrics</p>
            </div>
          </div>
        );
        
      case 'predictive':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Predictive Analytics</h2>
              <p className="text-gray-600">AI-powered insights and forecasting models</p>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  const formatLastRefresh = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Aurora Analytics Dashboard</h1>
            <p className="text-sm text-gray-600">
              Business intelligence and performance analytics
              {tenantId && ` • Tenant: ${tenantId}`}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Performance Indicator */}
            <div className="text-sm text-gray-500">
              Load time: {performanceMetrics.get('executive_kpis')?.loadTime || 0}ms
            </div>
            
            {/* Last Refresh */}
            <div className="text-sm text-gray-500">
              Last updated: {formatLastRefresh(lastRefresh)}
            </div>
            
            {/* Export Button */}
            <div className="relative">
              <button
                onClick={() => exportDashboard('pdf')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Export
              </button>
            </div>
            
            {/* Refresh Button */}
            <button
              onClick={refreshDashboard}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Loading...</span>
                </div>
              ) : (
                'Refresh'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Date Range Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <select
                value={dateRange.type}
                onChange={(e) => handleDateRangeChange({ ...dateRange, type: e.target.value as any })}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="last_7_days">Last 7 Days</option>
                <option value="last_30_days">Last 30 Days</option>
                <option value="last_90_days">Last 90 Days</option>
                <option value="this_quarter">This Quarter</option>
                <option value="last_quarter">Last Quarter</option>
                <option value="this_year">This Year</option>
                <option value="last_year">Last Year</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {/* Saved Filters */}
            {savedFilters.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Saved Views</label>
                <select
                  onChange={(e) => {
                    const filterSet = savedFilters.find(f => f.id === e.target.value);
                    if (filterSet) loadFilterSet(filterSet);
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="">Select a view</option>
                  {savedFilters.map(filter => (
                    <option key={filter.id} value={filter.id}>{filter.name}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Save Current Filters */}
            <button
              onClick={() => {
                const name = prompt('Enter a name for this filter set:');
                if (name) saveFilterSet(name, currentFilters);
              }}
              className="px-3 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
            >
              Save View
            </button>
          </div>

          {/* Filter Summary */}
          <div className="text-sm text-gray-500">
            {Object.keys(currentFilters).length > 0 && (
              <span>Active filters: {Object.keys(currentFilters).length}</span>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: '📊' },
            { id: 'pipeline', name: 'Pipeline', icon: '🔄' },
            { id: 'revenue', name: 'Revenue', icon: '💰' },
            { id: 'tenants', name: 'Tenants', icon: '🏢' },
            { id: 'predictive', name: 'Predictive', icon: '🤖' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="px-6 py-6">
        {getTabContent()}
      </div>

      {/* Performance Footer */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-6">
            <span>Dashboard load time: &lt;{DASHBOARD_CONFIG.performance.loadTime}ms</span>
            <span>Chart rendering: &lt;{DASHBOARD_CONFIG.performance.chartRendering}ms</span>
            <span>Real-time updates: {DASHBOARD_CONFIG.performance.realTimeUpdate / 60000}min</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <span>Concurrent users: {DASHBOARD_CONFIG.access.maxConcurrentUsers}+</span>
            <span>Data refresh: {formatLastRefresh(lastRefresh)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
