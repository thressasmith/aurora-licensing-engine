import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useQuery } from 'react-query'
import { fetchDashboardData, fetchPipelineData, fetchRevenueData, fetchTenantData } from '../services/analytics'

interface DashboardContextType {
  filters: DashboardFilters
  setFilters: (filters: DashboardFilters) => void
  refreshData: () => void
  isLoading: boolean
  error: string | null
  data: DashboardData | null
}

interface DashboardFilters {
  dateRange: string
  industry: string[]
  tenant: string[]
  dealSize: string[]
  region: string[]
  customStartDate?: string
  customEndDate?: string
}

interface DashboardData {
  kpis: KPIData
  pipeline: PipelineData
  revenue: RevenueData
  tenants: TenantData
  lastUpdated: string
}

interface KPIData {
  readinessScore: number
  conversionRate: number
  dealSizeByTier: DealSizeData[]
  emailMetrics: EmailMetrics
  revenueVelocity: number
}

interface DealSizeData {
  tier: string
  value: number
  target: number
}

interface EmailMetrics {
  openRate: number
  clickThroughRate: number
  targetOpenRate: number
  targetClickRate: number
}

interface PipelineData {
  stages: PipelineStage[]
  totalValue: number
  conversionRates: ConversionRate[]
  timeInStage: TimeInStageData[]
}

interface PipelineStage {
  id: string
  name: string
  opportunities: Opportunity[]
  totalValue: number
  count: number
}

interface Opportunity {
  id: string
  name: string
  company: string
  value: number
  probability: number
  daysInStage: number
  leadSource: string
  industry: string
  lastActivity: string
}

interface ConversionRate {
  fromStage: string
  toStage: string
  rate: number
  historicalAverage: number
}

interface TimeInStageData {
  stage: string
  averageDays: number
  opportunities: number
  riskLevel: 'low' | 'medium' | 'high'
}

interface RevenueData {
  projected: RevenuePoint[]
  actual: RevenuePoint[]
  variance: RevenuePoint[]
  calculatorSync: number
  attribution: AttributionData[]
  seasonalTrends: SeasonalTrend[]
  forecastAccuracy: ForecastAccuracy
}

interface RevenuePoint {
  date: string
  value: number
  period: string
}

interface AttributionData {
  source: string
  revenue: number
  percentage: number
  trend: number
}

interface SeasonalTrend {
  month: string
  currentYear: number
  previousYear: number
  adjustment: number
}

interface ForecastAccuracy {
  accuracy: number
  confidence: number
  variance: number
}

interface TenantData {
  activeTenants: number
  totalUsers: number
  engagementMetrics: EngagementMetric[]
  healthScores: HealthScore[]
  churnRate: number
  partnerPerformance: PartnerPerformance[]
}

interface EngagementMetric {
  tenantId: string
  tenantName: string
  activeUsers: number
  totalUsers: number
  engagementRate: number
  trend: number
}

interface HealthScore {
  tenantId: string
  tenantName: string
  score: number
  factors: string[]
  riskLevel: 'low' | 'medium' | 'high'
}

interface PartnerPerformance {
  partnerId: string
  partnerName: string
  revenue: number
  userAdoption: number
  supportTickets: number
  growth: number
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined)

export const useDashboard = () => {
  const context = useContext(DashboardContext)
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider')
  }
  return context
}

interface DashboardProviderProps {
  children: ReactNode
}

export const DashboardProvider: React.FC<DashboardProviderProps> = ({ children }) => {
  const [filters, setFilters] = useState<DashboardFilters>({
    dateRange: 'last30',
    industry: [],
    tenant: [],
    dealSize: [],
    region: [],
  })

  const [refreshKey, setRefreshKey] = useState(0)

  const { data, isLoading, error, refetch } = useQuery(
    ['dashboard', filters, refreshKey],
    () => fetchDashboardData(filters),
    {
      refetchInterval: 15 * 60 * 1000, // 15 minutes
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )

  const refreshData = () => {
    setRefreshKey(prev => prev + 1)
    refetch()
  }

  const value: DashboardContextType = {
    filters,
    setFilters,
    refreshData,
    isLoading,
    error: error?.message || null,
    data: data || null,
  }

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  )
}
