import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface MetricData {
  label: string
  value: number
  target: number
  unit: string
  trend: 'up' | 'down' | 'stable'
}

interface DualMetricCardProps {
  primaryMetric: MetricData
  secondaryMetric: MetricData
  size?: 'small' | 'medium' | 'large'
}

export const DualMetricCard: React.FC<DualMetricCardProps> = ({ 
  primaryMetric, 
  secondaryMetric, 
  size = 'medium' 
}) => {
  const sizeClasses = {
    small: 'h-20',
    medium: 'h-24',
    large: 'h-32'
  }

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    if (trend === 'up') return <TrendingUp className="h-3 w-3 text-success-600" />
    if (trend === 'down') return <TrendingDown className="h-3 w-3 text-danger-600" />
    return <div className="h-3 w-3 text-gray-400">→</div>
  }

  const getColor = (current: number, target: number) => {
    if (current >= target) return 'text-success-600'
    if (current >= target * 0.8) return 'text-warning-600'
    return 'text-danger-600'
  }

  return (
    <div className={`space-y-3 ${sizeClasses[size]}`}>
      {/* Primary Metric */}
      <div className="text-center">
        <div className="flex items-center justify-center space-x-1 mb-1">
          <span className={`text-lg font-bold ${getColor(primaryMetric.value, primaryMetric.target)}`}>
            {primaryMetric.value.toFixed(1)}{primaryMetric.unit}
          </span>
          {getTrendIcon(primaryMetric.trend)}
        </div>
        <div className="text-xs text-gray-600">{primaryMetric.label}</div>
        <div className="text-xs text-gray-500">Target: {primaryMetric.target}{primaryMetric.unit}</div>
      </div>

      {/* Secondary Metric */}
      <div className="text-center">
        <div className="flex items-center justify-center space-x-1 mb-1">
          <span className={`text-lg font-bold ${getColor(secondaryMetric.value, secondaryMetric.target)}`}>
            {secondaryMetric.value.toFixed(1)}{secondaryMetric.unit}
          </span>
          {getTrendIcon(secondaryMetric.trend)}
        </div>
        <div className="text-xs text-gray-600">{secondaryMetric.label}</div>
        <div className="text-xs text-gray-500">Target: {secondaryMetric.target}{secondaryMetric.unit}</div>
      </div>
    </div>
  )
}
