import React from 'react'

interface FunnelChartProps {
  stages: string[]
  values: number[]
  target: number
  size?: 'small' | 'medium' | 'large'
}

export const FunnelChart: React.FC<FunnelChartProps> = ({ stages, values, target, size = 'medium' }) => {
  const sizeClasses = {
    small: 'h-20',
    medium: 'h-24',
    large: 'h-32'
  }

  const maxValue = Math.max(...values)
  const totalStages = stages.length

  return (
    <div className={`flex flex-col items-center space-y-1 ${sizeClasses[size]}`}>
      {stages.map((stage, index) => {
        const value = values[index]
        const percentage = (value / maxValue) * 100
        const isLastStage = index === totalStages - 1
        const isOnTarget = isLastStage ? value >= target : true
        
        return (
          <div key={stage} className="w-full">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-gray-700 capitalize">{stage}</span>
              <span className="text-xs text-gray-500">{value}</span>
            </div>
            <div className="relative">
              <div 
                className={`h-3 rounded-full transition-all duration-300 ${
                  isOnTarget ? 'bg-success-500' : 'bg-warning-500'
                }`}
                style={{ width: `${percentage}%` }}
              />
              {isLastStage && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-gray-400 rounded-full"
                     style={{ left: `${(target / maxValue) * 100}%` }} />
              )}
            </div>
            {isLastStage && (
              <div className="text-xs text-gray-500 mt-1">
                Target: ≥{target}%
                {!isOnTarget && (
                  <span className="text-warning-600 ml-2">⚠️ Below target</span>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
