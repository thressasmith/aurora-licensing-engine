import React from 'react'

interface GaugeChartProps {
  value: number
  target: number
  color: 'success' | 'warning' | 'danger' | 'primary'
  size?: 'small' | 'medium' | 'large'
}

export const GaugeChart: React.FC<GaugeChartProps> = ({ value, target, color, size = 'medium' }) => {
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-20 h-20',
    large: 'w-24 h-24'
  }

  const colorClasses = {
    success: 'text-success-600',
    warning: 'text-warning-600',
    danger: 'text-danger-600',
    primary: 'text-primary-600'
  }

  const strokeColors = {
    success: '#16a34a',
    warning: '#d97706',
    danger: '#dc2626',
    primary: '#2563eb'
  }

  const percentage = Math.min((value / 100) * 100, 100)
  const angle = (percentage / 100) * 180
  const targetAngle = (target / 100) * 180

  return (
    <div className={`relative ${sizeClasses[size]}`}>
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 50">
        {/* Background arc */}
        <path
          d="M 10 50 A 40 40 0 0 1 90 50"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="8"
        />
        {/* Value arc */}
        <path
          d="M 10 50 A 40 40 0 0 1 90 50"
          fill="none"
          stroke={strokeColors[color]}
          strokeWidth="8"
          strokeDasharray={`${angle * 1.4} 1000`}
          strokeLinecap="round"
        />
        {/* Target line */}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="10"
          stroke="#6b7280"
          strokeWidth="2"
          strokeDasharray="2 2"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className={`text-lg font-bold ${colorClasses[color]}`}>
            {Math.round(value)}%
          </div>
        </div>
      </div>
    </div>
  )
}
