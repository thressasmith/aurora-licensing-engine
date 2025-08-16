import React from 'react'

interface HorizontalBarChartProps {
  data: Array<{ [key: string]: any }
  xKey: string
  yKey: string
  targetKey: string
  size?: 'small' | 'medium' | 'large'
}

export const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({ 
  data, 
  xKey, 
  yKey, 
  targetKey, 
  size = 'medium' 
}) => {
  const sizeClasses = {
    small: 'h-20',
    medium: 'h-24',
    large: 'h-32'
  }

  const maxValue = Math.max(...data.map(item => item[yKey]))

  return (
    <div className={`space-y-2 ${sizeClasses[size]}`}>
      {data.map((item, index) => {
        const value = item[yKey]
        const target = item[targetKey]
        const percentage = (value / maxValue) * 100
        const isOnTarget = value >= target
        
        return (
          <div key={index}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-gray-700">{item[xKey]}</span>
              <span className="text-xs text-gray-900">${(value / 1000).toFixed(0)}K</span>
            </div>
            <div className="relative">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isOnTarget ? 'bg-success-500' : 'bg-warning-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              {/* Target line */}
              <div 
                className="absolute top-0 h-2 w-px bg-gray-400" 
                style={{ left: `${(target / maxValue) * 100}%` }} 
              />
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Target: ${(target / 1000).toFixed(0)}K
              {!isOnTarget && (
                <span className="text-warning-600 ml-2">⚠️ Below target</span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
