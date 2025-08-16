import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  target: string;
  status: 'good' | 'warning' | 'critical';
  trend?: boolean;
  size?: 'normal' | 'small';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  target,
  status,
  trend,
  size = 'normal'
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'good':
        return (
          <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'warning':
        return (
          <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'critical':
        return (
          <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getTrendIcon = (trend: boolean | undefined) => {
    if (trend === undefined) return null;
    
    return trend ? (
      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414 6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 011.414-1.414L9 14.586l4.293-4.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
    );
  };

  const cardSize = size === 'small' ? 'p-3' : 'p-4';
  const titleSize = size === 'small' ? 'text-sm' : 'text-base';
  const valueSize = size === 'small' ? 'text-lg' : 'text-2xl';
  const targetSize = size === 'small' ? 'text-xs' : 'text-sm';

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${cardSize} transition-all duration-200 hover:shadow-md`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className={`font-medium text-gray-900 ${titleSize} mb-1`}>{title}</h3>
          <div className="flex items-baseline space-x-2">
            <span className={`font-bold text-gray-900 ${valueSize}`}>{value}</span>
            {trend !== undefined && (
              <div className="flex items-center">
                {getTrendIcon(trend)}
              </div>
            )}
          </div>
          <p className={`text-gray-500 ${targetSize} mt-1`}>Target: {target}</p>
        </div>
        
        <div className={`flex-shrink-0 p-2 rounded-full border ${getStatusColor(status)}`}>
          {getStatusIcon(status)}
        </div>
      </div>
      
      {/* Status indicator bar */}
      <div className="mt-3">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div 
            className={`h-1 rounded-full transition-all duration-300 ${
              status === 'good' ? 'bg-green-500' : 
              status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ 
              width: status === 'good' ? '100%' : 
                     status === 'warning' ? '60%' : '30%' 
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};
