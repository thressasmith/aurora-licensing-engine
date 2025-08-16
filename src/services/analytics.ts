import { DashboardFilters, DashboardData, PipelineData, RevenueData, TenantData } from '../context/DashboardContext'

// Mock data for development - replace with actual API calls
const mockKPIData = {
  readinessScore: 78,
  conversionRate: 32,
  dealSizeByTier: [
    { tier: 'Starter', value: 35000, target: 35000 },
    { tier: 'Professional', value: 52000, target: 55000 },
    { tier: 'Enterprise', value: 72000, target: 75000 },
  ],
  emailMetrics: {
    openRate: 42,
    clickThroughRate: 12,
    targetOpenRate: 40,
    targetClickRate: 10,
  },
  revenueVelocity: 8.5,
}

const mockPipelineData: PipelineData = {
  stages: [
    {
      id: 'exploring',
      name: 'Exploring',
      opportunities: [
        {
          id: '1',
          name: 'Healthcare Compliance Solution',
          company: 'MedTech Corp',
          value: 75000,
          probability: 25,
          daysInStage: 12,
          leadSource: 'Website',
          industry: 'Healthcare',
          lastActivity: '2024-01-15',
        },
        {
          id: '2',
          name: 'Marketing Automation Platform',
          company: 'Growth Inc',
          value: 55000,
          probability: 30,
          daysInStage: 8,
          leadSource: 'Referral',
          industry: 'Marketing',
          lastActivity: '2024-01-14',
        },
      ],
      totalValue: 130000,
      count: 2,
    },
    {
      id: 'preparing',
      name: 'Preparing',
      opportunities: [
        {
          id: '3',
          name: 'Remote Work Guide',
          company: 'Tech Solutions',
          value: 35000,
          probability: 60,
          daysInStage: 5,
          leadSource: 'Cold Outreach',
          industry: 'Technology',
          lastActivity: '2024-01-13',
        },
      ],
      totalValue: 35000,
      count: 1,
    },
    {
      id: 'ready',
      name: 'Ready',
      opportunities: [
        {
          id: '4',
          name: 'Financial Services Compliance',
          company: 'BankSecure',
          value: 95000,
          probability: 85,
          daysInStage: 3,
          leadSource: 'Partner',
          industry: 'Financial',
          lastActivity: '2024-01-12',
        },
      ],
      totalValue: 95000,
      count: 1,
    },
    {
      id: 'negotiating',
      name: 'Negotiating',
      opportunities: [
        {
          id: '5',
          name: 'Educational Content Platform',
          company: 'EduTech',
          value: 65000,
          probability: 90,
          daysInStage: 2,
          leadSource: 'Website',
          industry: 'Education',
          lastActivity: '2024-01-11',
        },
      ],
      totalValue: 65000,
      count: 1,
    },
  ],
  totalValue: 325000,
  conversionRates: [
    { fromStage: 'Exploring', toStage: 'Preparing', rate: 35, historicalAverage: 32 },
    { fromStage: 'Preparing', toStage: 'Ready', rate: 28, historicalAverage: 30 },
    { fromStage: 'Ready', toStage: 'Negotiating', rate: 42, historicalAverage: 40 },
    { fromStage: 'Negotiating', toStage: 'Closed Won', rate: 78, historicalAverage: 75 },
  ],
  timeInStage: [
    { stage: 'Exploring', averageDays: 10, opportunities: 2, riskLevel: 'low' },
    { stage: 'Preparing', averageDays: 5, opportunities: 1, riskLevel: 'low' },
    { stage: 'Ready', averageDays: 3, opportunities: 1, riskLevel: 'low' },
    { stage: 'Negotiating', averageDays: 2, opportunities: 1, riskLevel: 'low' },
  ],
}

const mockRevenueData: RevenueData = {
  projected: [
    { date: '2024-01', value: 280000, period: 'Q1' },
    { date: '2024-02', value: 320000, period: 'Q1' },
    { date: '2024-03', value: 380000, period: 'Q1' },
    { date: '2024-04', value: 420000, period: 'Q2' },
    { date: '2024-05', value: 460000, period: 'Q2' },
    { date: '2024-06', value: 500000, period: 'Q2' },
  ],
  actual: [
    { date: '2024-01', value: 275000, period: 'Q1' },
    { date: '2024-02', value: 315000, period: 'Q1' },
    { date: '2024-03', value: 375000, period: 'Q1' },
  ],
  variance: [
    { date: '2024-01', value: -5000, period: 'Q1' },
    { date: '2024-02', value: -5000, period: 'Q1' },
    { date: '2024-03', value: -5000, period: 'Q1' },
  ],
  calculatorSync: 87,
  attribution: [
    { source: 'Website', revenue: 180000, percentage: 45, trend: 12 },
    { source: 'Referral', revenue: 120000, percentage: 30, trend: 8 },
    { source: 'Partner', revenue: 80000, percentage: 20, trend: 15 },
    { source: 'Cold Outreach', revenue: 20000, percentage: 5, trend: -5 },
  ],
  seasonalTrends: [
    { month: 'Jan', currentYear: 275000, previousYear: 250000, adjustment: 1.1 },
    { month: 'Feb', currentYear: 315000, previousYear: 280000, adjustment: 1.125 },
    { month: 'Mar', currentYear: 375000, previousYear: 320000, adjustment: 1.172 },
  ],
  forecastAccuracy: {
    accuracy: 92,
    confidence: 85,
    variance: 8,
  },
}

const mockTenantData: TenantData = {
  activeTenants: 24,
  totalUsers: 156,
  engagementMetrics: [
    {
      tenantId: '1',
      tenantName: 'Healthcare Partners',
      activeUsers: 12,
      totalUsers: 15,
      engagementRate: 80,
      trend: 5,
    },
    {
      tenantId: '2',
      tenantName: 'Marketing Consultants',
      activeUsers: 8,
      totalUsers: 10,
      engagementRate: 80,
      trend: 12,
    },
    {
      tenantId: '3',
      tenantName: 'Remote Work Solutions',
      activeUsers: 6,
      totalUsers: 8,
      engagementRate: 75,
      trend: -2,
    },
  ],
  healthScores: [
    {
      tenantId: '1',
      tenantName: 'Healthcare Partners',
      score: 85,
      factors: ['High engagement', 'Regular usage', 'On-time payments'],
      riskLevel: 'low',
    },
    {
      tenantId: '2',
      tenantName: 'Marketing Consultants',
      score: 72,
      factors: ['Good engagement', 'Some usage gaps'],
      riskLevel: 'medium',
    },
    {
      tenantId: '3',
      tenantName: 'Remote Work Solutions',
      score: 58,
      factors: ['Declining usage', 'Payment delays'],
      riskLevel: 'high',
    },
  ],
  churnRate: 4.2,
  partnerPerformance: [
    {
      partnerId: '1',
      partnerName: 'Healthcare Partners',
      revenue: 180000,
      userAdoption: 80,
      supportTickets: 3,
      growth: 15,
    },
    {
      partnerId: '2',
      partnerName: 'Marketing Consultants',
      revenue: 120000,
      userAdoption: 75,
      supportTickets: 7,
      growth: 8,
    },
    {
      partnerId: '3',
      partnerName: 'Remote Work Solutions',
      revenue: 80000,
      userAdoption: 60,
      supportTickets: 12,
      growth: -5,
    },
  ],
}

export const fetchDashboardData = async (filters: DashboardFilters): Promise<DashboardData> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500))
  
  // In production, this would make actual API calls with filters
  return {
    kpis: mockKPIData,
    pipeline: mockPipelineData,
    revenue: mockRevenueData,
    tenants: mockTenantData,
    lastUpdated: new Date().toISOString(),
  }
}

export const fetchPipelineData = async (filters: DashboardFilters): Promise<PipelineData> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return mockPipelineData
}

export const fetchRevenueData = async (filters: DashboardFilters): Promise<RevenueData> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return mockRevenueData
}

export const fetchTenantData = async (filters: DashboardFilters): Promise<TenantData> => {
  await new Promise(resolve => setTimeout(resolve, 300))
  return mockTenantData
}

// Export mock data for testing
export { mockKPIData, mockPipelineData, mockRevenueData, mockTenantData }
