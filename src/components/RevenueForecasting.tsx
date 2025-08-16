import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, Calendar, Target, AlertTriangle } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'

interface RevenueForecastingProps {
  onDrillDown: (data: any) => void
}

export const RevenueForecasting: React.FC<RevenueForecastingProps> = ({ onDrillDown }) => {
  const { data, isLoading } = useDashboard()
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'quarterly'>('monthly')
  const [showVariance, setShowVariance] = useState(false)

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

  const { revenue } = data

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const getVarianceColor = (value: number) => {
    if (value >= 0) return 'text-success-600'
    return 'text-danger-600'
  }

  const getVarianceIcon = (value: number) => {
    if (value >= 0) return <TrendingUp className="h-4 w-4 text-success-600" />
    return <TrendingDown className="h-4 w-4 text-danger-600" />
  }

  const chartData = selectedPeriod === 'monthly' 
    ? revenue.projected.slice(0, 6) 
    : revenue.projected.filter((_, i) => i % 3 === 2)

  const varianceData = selectedPeriod === 'monthly'
    ? revenue.variance.slice(0, 6)
    : revenue.variance.filter((_, i) => i % 3 === 2)

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as 'monthly' | 'quarterly')}
            className="input-field w-auto"
          >
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
          </select>
          
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={showVariance}
              onChange={(e) => setShowVariance(e.target.checked)}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm text-gray-600">Show Variance</span>
          </label>
        </div>

        <div className="text-sm text-gray-500">
          Calculator Sync: {revenue.calculatorSync}% within 7 days
        </div>
      </div>

      {/* Main Revenue Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Projection vs Actual</h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={(value) => {
                const date = new Date(value)
                return selectedPeriod === 'monthly' 
                  ? date.toLocaleDateString('en-US', { month: 'short' })
                  : `Q${Math.ceil((date.getMonth() + 1) / 3)}`
              }}
            />
            <YAxis 
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
            />
            <Tooltip 
              formatter={(value: number) => [formatCurrency(value), 'Revenue']}
              labelFormatter={(label) => {
                const date = new Date(label)
                return date.toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long',
                  ...(selectedPeriod === 'quarterly' && { quarter: 'numeric' })
                })
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="#3b82f6" 
              strokeWidth={3}
              name="Projected"
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
            />
            {revenue.actual.length > 0 && (
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#10b981" 
                strokeWidth={3}
                name="Actual"
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                data={revenue.actual}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Variance Analysis */}
      {showVariance && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Variance Analysis</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={varianceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return selectedPeriod === 'monthly' 
                    ? date.toLocaleDateString('en-US', { month: 'short' })
                    : `Q${Math.ceil((date.getMonth() + 1) / 3)}`
                }}
              />
              <YAxis 
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
              />
              <Tooltip 
                formatter={(value: number) => [
                  formatCurrency(value), 
                  value >= 0 ? 'Over Projection' : 'Under Projection'
                ]}
              />
              <Bar 
                dataKey="value" 
                fill={(entry: any) => entry.value >= 0 ? '#10b981' : '#ef4444'}
                name="Variance"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Revenue Attribution */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Attribution by Source</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={revenue.attribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="revenue"
                >
                  {revenue.attribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => [formatCurrency(value), 'Revenue']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="space-y-4">
            {revenue.attribution.map((source, index) => (
              <motion.div
                key={source.source}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => onDrillDown({ type: 'attribution', data: source })}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{source.source}</h4>
                  <div className="flex items-center space-x-1">
                    {source.trend > 0 ? (
                      <TrendingUp className="h-4 w-4 text-success-600" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-danger-600" />
                    )}
                    <span className={`text-sm font-medium ${source.trend > 0 ? 'text-success-600' : 'text-danger-600'}`}>
                      {source.trend > 0 ? '+' : ''}{source.trend}%
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Revenue:</span>
                    <span className="font-medium">{formatCurrency(source.revenue)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Percentage:</span>
                    <span className="font-medium">{source.percentage}%</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Forecast Accuracy & Seasonal Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Forecast Accuracy</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-blue-600">Accuracy Rate</p>
                <p className="text-2xl font-bold text-blue-900">{revenue.forecastAccuracy.accuracy}%</p>
              </div>
              <Target className="h-8 w-8 text-blue-600" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Confidence</p>
                <p className="text-lg font-bold text-gray-900">{revenue.forecastAccuracy.confidence}%</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Variance</p>
                <p className="text-lg font-bold text-gray-900">{revenue.forecastAccuracy.variance}%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Seasonal Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenue.seasonalTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(value: number) => [formatCurrency(value), 'Revenue']} />
              <Legend />
              <Bar dataKey="currentYear" fill="#3b82f6" name="Current Year" />
              <Bar dataKey="previousYear" fill="#9ca3af" name="Previous Year" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Calculator Sync Status */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Calculator Sync Status</h3>
          <div className="flex items-center space-x-2">
            {revenue.calculatorSync >= 80 ? (
              <div className="flex items-center space-x-1 text-success-600">
                <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                <span className="text-sm">Healthy</span>
              </div>
            ) : revenue.calculatorSync >= 60 ? (
              <div className="flex items-center space-x-1 text-warning-600">
                <div className="w-2 h-2 bg-warning-500 rounded-full"></div>
                <span className="text-sm">Warning</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1 text-danger-600">
                <div className="w-2 h-2 bg-danger-500 rounded-full"></div>
                <span className="text-sm">Critical</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Drafts priced within last 7 days</span>
            <span className="text-sm font-medium text-gray-900">{revenue.calculatorSync}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                revenue.calculatorSync >= 80 ? 'bg-success-500' :
                revenue.calculatorSync >= 60 ? 'bg-warning-500' : 'bg-danger-500'
              }`}
              style={{ width: `${revenue.calculatorSync}%` }}
            />
          </div>
          {revenue.calculatorSync < 80 && (
            <div className="flex items-center space-x-2 text-sm text-warning-600 bg-warning-50 p-3 rounded-lg">
              <AlertTriangle className="h-4 w-4" />
              <span>Consider updating pricing for older drafts to improve forecast accuracy</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
