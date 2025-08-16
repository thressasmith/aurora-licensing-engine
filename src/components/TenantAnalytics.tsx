import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, TrendingDown, Users, DollarSign, Activity, AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'

interface TenantAnalyticsProps {
  onDrillDown: (data: any) => void
}

export const TenantAnalytics: React.FC<TenantAnalyticsProps> = ({ onDrillDown }) => {
  const { data, isLoading } = useDashboard()
  const [selectedMetric, setSelectedMetric] = useState<'engagement' | 'health' | 'performance'>('engagement')

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    )
  }

  const { tenants } = data

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const getChurnRiskColor = (rate: number) => {
    if (rate <= 3) return 'text-success-600 bg-success-100'
    if (rate <= 5) return 'text-warning-600 bg-warning-100'
    return 'text-danger-600 bg-danger-100'
  }

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-success-600 bg-success-100'
    if (score >= 60) return 'text-warning-600 bg-warning-100'
    return 'text-danger-600 bg-danger-100'
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

  // Mock trend data for sparklines
  const generateTrendData = (baseValue: number, trend: number) => {
    return Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      value: baseValue + (trend * i) + (Math.random() - 0.5) * 10
    }))
  }

  return (
    <div className="space-y-6">
      {/* Tenant Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Active Tenants</p>
              <p className="text-2xl font-bold text-blue-900">{tenants.activeTenants}</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Total Users</p>
              <p className="text-2xl font-bold text-green-900">{tenants.totalUsers}</p>
            </div>
            <Users className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Churn Rate</p>
              <p className="text-2xl font-bold text-yellow-900">{tenants.churnRate}%</p>
            </div>
            <Activity className="h-8 w-8 text-yellow-600" />
          </div>
          <div className="mt-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getChurnRiskColor(tenants.churnRate)}`}>
              {tenants.churnRate <= 5 ? 'On Target' : 'Above Target'}
            </span>
          </div>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Avg Health Score</p>
              <p className="text-2xl font-bold text-purple-900">
                {Math.round(tenants.healthScores.reduce((sum, tenant) => sum + tenant.score, 0) / tenants.healthScores.length)}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Metric Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { key: 'engagement', label: 'Engagement', icon: Users },
          { key: 'health', label: 'Health Scores', icon: CheckCircle },
          { key: 'performance', label: 'Performance', icon: TrendingUp }
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              onClick={() => setSelectedMetric(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                selectedMetric === tab.key
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Engagement Metrics */}
      {selectedMetric === 'engagement' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Engagement by Tenant</h3>
            <div className="space-y-4">
              {tenants.engagementMetrics.map((tenant, index) => (
                <motion.div
                  key={tenant.tenantId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => onDrillDown({ type: 'engagement', data: tenant })}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-gray-900">{tenant.tenantName}</h4>
                      <p className="text-sm text-gray-500">
                        {tenant.activeUsers} of {tenant.totalUsers} users active
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-bold text-primary-600">
                        {tenant.engagementRate}%
                      </span>
                      <div className="flex items-center space-x-1">
                        {tenant.trend > 0 ? (
                          <TrendingUp className="h-4 w-4 text-success-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-danger-600" />
                        )}
                        <span className={`text-sm ${tenant.trend > 0 ? 'text-success-600' : 'text-danger-600'}`}>
                          {tenant.trend > 0 ? '+' : ''}{tenant.trend}%
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="h-16">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={generateTrendData(tenant.engagementRate, tenant.trend)}>
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#3b82f6" 
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Engagement Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tenants.engagementMetrics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="tenantName" />
                <YAxis />
                <Tooltip formatter={(value: number) => [`${value}%`, 'Engagement Rate']} />
                <Bar dataKey="engagementRate" fill="#3b82f6" name="Engagement Rate" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Health Scores */}
      {selectedMetric === 'health' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tenant Health Scores</h3>
            <div className="space-y-4">
              {tenants.healthScores.map((tenant, index) => (
                <motion.div
                  key={tenant.tenantId}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => onDrillDown({ type: 'health', data: tenant })}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">{tenant.tenantName}</h4>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getHealthScoreColor(tenant.score)}`}>
                      {tenant.score}/100
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          tenant.score >= 80 ? 'bg-success-500' :
                          tenant.score >= 60 ? 'bg-warning-500' : 'bg-danger-500'
                        }`}
                        style={{ width: `${tenant.score}%` }}
                      />
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {tenant.factors.map((factor, factorIndex) => (
                        <span key={factorIndex} className="px-2 py-1 bg-white rounded text-xs text-gray-600 border">
                          {factor}
                        </span>
                      ))}
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <span>Risk Level:</span>
                      <span className={`font-medium ${
                        tenant.riskLevel === 'low' ? 'text-success-600' :
                        tenant.riskLevel === 'medium' ? 'text-warning-600' : 'text-danger-600'
                      }`}>
                        {tenant.riskLevel.charAt(0).toUpperCase() + tenant.riskLevel.slice(1)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Score Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'High (80+)', value: tenants.healthScores.filter(t => t.score >= 80).length, color: '#10b981' },
                      { name: 'Medium (60-79)', value: tenants.healthScores.filter(t => t.score >= 60 && t.score < 80).length, color: '#f59e0b' },
                      { name: 'Low (<60)', value: tenants.healthScores.filter(t => t.score < 60).length, color: '#ef4444' }
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {[
                      { name: 'High (80+)', value: tenants.healthScores.filter(t => t.score >= 80).length, color: '#10b981' },
                      { name: 'Medium (60-79)', value: tenants.healthScores.filter(t => t.score >= 60 && t.score < 80).length, color: '#f59e0b' },
                      { name: 'Low (<60)', value: tenants.healthScores.filter(t => t.score < 60).length, color: '#ef4444' }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Churn Risk Analysis</h3>
              <div className="space-y-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Current Churn Rate</p>
                  <p className={`text-3xl font-bold ${getChurnRiskColor(tenants.churnRate).split(' ')[0]}`}>
                    {tenants.churnRate}%
                  </p>
                  <p className="text-sm text-gray-500">Target: ≤5%</p>
                </div>
                
                {tenants.churnRate > 5 && (
                  <div className="flex items-center space-x-2 text-sm text-warning-600 bg-warning-50 p-3 rounded-lg">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Churn rate above target. Consider proactive retention strategies.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Partner Performance */}
      {selectedMetric === 'performance' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Partner Performance Overview</h3>
            <div className="space-y-4">
              {tenants.partnerPerformance.map((partner, index) => (
                <motion.div
                  key={partner.partnerId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => onDrillDown({ type: 'performance', data: partner })}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-gray-900">{partner.partnerName}</h4>
                      <p className="text-sm text-gray-500">Partner ID: {partner.partnerId}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary-600">
                        {formatCurrency(partner.revenue)}
                      </p>
                      <div className="flex items-center space-x-1">
                        {partner.growth > 0 ? (
                          <TrendingUp className="h-4 w-4 text-success-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-danger-600" />
                        )}
                        <span className={`text-sm ${partner.growth > 0 ? 'text-success-600' : 'text-danger-600'}`}>
                          {partner.growth > 0 ? '+' : ''}{partner.growth}%
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <p className="text-gray-500">User Adoption</p>
                      <p className="font-medium text-gray-900">{partner.userAdoption}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-500">Support Tickets</p>
                      <p className="font-medium text-gray-900">{partner.supportTickets}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-500">Growth</p>
                      <p className={`font-medium ${partner.growth > 0 ? 'text-success-600' : 'text-danger-600'}`}>
                        {partner.growth > 0 ? '+' : ''}{partner.growth}%
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Partner</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={tenants.partnerPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="partnerName" />
                  <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`} />
                  <Tooltip formatter={(value: number) => [formatCurrency(value), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-600">Avg User Adoption</p>
                    <p className="text-2xl font-bold text-blue-900">
                      {Math.round(tenants.partnerPerformance.reduce((sum, p) => sum + p.userAdoption, 0) / tenants.partnerPerformance.length)}%
                    </p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-green-600">Total Support Tickets</p>
                    <p className="text-2xl font-bold text-green-900">
                      {tenants.partnerPerformance.reduce((sum, p) => sum + p.supportTickets, 0)}
                    </p>
                  </div>
                </div>
                
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Average Growth Rate</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.round(tenants.partnerPerformance.reduce((sum, p) => sum + p.growth, 0) / tenants.partnerPerformance.length)}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
