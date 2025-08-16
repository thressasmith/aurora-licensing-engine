import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Target, DollarSign, Mail, Users } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'
import { GaugeChart } from './charts/GaugeChart'
import { FunnelChart } from './charts/FunnelChart'
import { HorizontalBarChart } from './charts/HorizontalBarChart'
import { DualMetricCard } from './charts/DualMetricCard'

interface ExecutiveKPIRowProps {
  onDrillDown: (data: any) => void
}

export const ExecutiveKPIRow: React.FC<ExecutiveKPIRowProps> = ({ onDrillDown }) => {
  const { data, isLoading } = useDashboard()

  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="metric-card animate-pulse">
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  const { kpis } = data

  const getReadinessColor = (score: number) => {
    if (score >= 75) return 'success'
    if (score >= 60) return 'warning'
    return 'danger'
  }

  const getVelocityTrend = (velocity: number) => {
    return velocity > 0 ? 'up' : 'down'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Executive KPIs</h2>
        <div className="text-sm text-gray-500">
          Last updated: {new Date(data.lastUpdated).toLocaleString()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Average Readiness Score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="metric-card cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => onDrillDown({ type: 'readiness', data: kpis })}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Readiness Score</h3>
            <Target className="h-4 w-4 text-primary-600" />
          </div>
          <GaugeChart
            value={kpis.readinessScore}
            target={75}
            color={getReadinessColor(kpis.readinessScore)}
            size="small"
          />
          <div className="mt-2 text-center">
            <span className={`text-lg font-bold ${
              getReadinessColor(kpis.readinessScore) === 'success' ? 'text-success-600' :
              getReadinessColor(kpis.readinessScore) === 'warning' ? 'text-warning-600' :
              'text-danger-600'
            }`}>
              {kpis.readinessScore}%
            </span>
            <div className="text-xs text-gray-500">Target: 75%</div>
          </div>
        </motion.div>

        {/* Draft → License Conversion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="metric-card cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => onDrillDown({ type: 'conversion', data: kpis })}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Conversion Rate</h3>
            <TrendingUp className="h-4 w-4 text-success-600" />
          </div>
          <FunnelChart
            stages={['Draft', 'Review', 'License']}
            values={[100, 65, kpis.conversionRate]}
            target={30}
            size="small"
          />
          <div className="mt-2 text-center">
            <span className="text-lg font-bold text-success-600">
              {kpis.conversionRate}%
            </span>
            <div className="text-xs text-gray-500">Target: ≥30%</div>
          </div>
        </motion.div>

        {/* Average Deal Size by Tier */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="metric-card cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => onDrillDown({ type: 'dealSize', data: kpis.dealSizeByTier })}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Deal Size by Tier</h3>
            <DollarSign className="h-4 w-4 text-primary-600" />
          </div>
          <HorizontalBarChart
            data={kpis.dealSizeByTier}
            xKey="tier"
            yKey="value"
            targetKey="target"
            size="small"
          />
          <div className="mt-2 text-center">
            <span className="text-lg font-bold text-primary-600">
              ${(kpis.dealSizeByTier.reduce((sum, tier) => sum + tier.value, 0) / kpis.dealSizeByTier.length / 1000).toFixed(0)}K
            </span>
            <div className="text-xs text-gray-500">Average</div>
          </div>
        </motion.div>

        {/* Email Engagement Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className="metric-card cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => onDrillDown({ type: 'email', data: kpis.emailMetrics })}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Email Engagement</h3>
            <Mail className="h-4 w-4 text-primary-600" />
          </div>
          <DualMetricCard
            primaryMetric={{
              label: 'Open Rate',
              value: kpis.emailMetrics.openRate,
              target: kpis.emailMetrics.targetOpenRate,
              unit: '%',
              trend: 'up'
            }}
            secondaryMetric={{
              label: 'Click Rate',
              value: kpis.emailMetrics.clickThroughRate,
              target: kpis.emailMetrics.targetClickRate,
              unit: '%',
              trend: 'up'
            }}
            size="small"
          />
        </motion.div>

        {/* Revenue Velocity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          className="metric-card cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => onDrillDown({ type: 'velocity', data: kpis })}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Revenue Velocity</h3>
            <TrendingUp className="h-4 w-4 text-success-600" />
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <span className="text-3xl font-bold text-success-600">
                {kpis.revenueVelocity}%
              </span>
              {getVelocityTrend(kpis.revenueVelocity) === 'up' ? (
                <TrendingUp className="h-5 w-5 text-success-600 ml-2" />
              ) : (
                <TrendingDown className="h-5 w-5 text-danger-600 ml-2" />
              )}
            </div>
            <div className="text-xs text-gray-500">MoM Growth</div>
            <div className="text-xs text-success-600 mt-1">
              +{Math.abs(kpis.revenueVelocity)}% vs last month
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
