import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Download, Share2, Calendar, DollarSign, TrendingUp, Users, Building, MapPin } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

interface DrillDownModalProps {
  data: any
  onClose: () => void
}

export const DrillDownModal: React.FC<DrillDownModalProps> = ({ data, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview')
  const [isExporting, setIsExporting] = useState(false)

  if (!data) return null

  const { type, data: drillDownData } = data

  const getModalTitle = () => {
    switch (type) {
      case 'readiness': return 'Readiness Score Analysis'
      case 'conversion': return 'Conversion Funnel Analysis'
      case 'dealSize': return 'Deal Size by Tier Analysis'
      case 'email': return 'Email Engagement Analysis'
      case 'velocity': return 'Revenue Velocity Analysis'
      case 'opportunity': return 'Opportunity Details'
      case 'attribution': return 'Revenue Attribution Analysis'
      case 'engagement': return 'Tenant Engagement Details'
      case 'health': return 'Tenant Health Analysis'
      case 'performance': return 'Partner Performance Details'
      default: return 'Data Analysis'
    }
  }

  const getModalIcon = () => {
    switch (type) {
      case 'readiness': return <TrendingUp className="h-6 w-6" />
      case 'conversion': return <TrendingUp className="h-6 w-6" />
      case 'dealSize': return <DollarSign className="h-6 w-6" />
      case 'email': return <Users className="h-6 w-6" />
      case 'velocity': return <TrendingUp className="h-6 w-6" />
      case 'opportunity': return <Building className="h-6 w-6" />
      case 'attribution': return <DollarSign className="h-6 w-6" />
      case 'engagement': return <Users className="h-6 w-6" />
      case 'health': return <TrendingUp className="h-6 w-6" />
      case 'performance': return <DollarSign className="h-6 w-6" />
      default: return <Building className="h-6 w-6" />
    }
  }

  const getTabs = () => {
    switch (type) {
      case 'opportunity':
        return [
          { id: 'overview', label: 'Overview', icon: Building },
          { id: 'timeline', label: 'Timeline', icon: Calendar },
          { id: 'communications', label: 'Communications', icon: Users },
          { id: 'financials', label: 'Financials', icon: DollarSign }
        ]
      case 'attribution':
        return [
          { id: 'overview', label: 'Overview', icon: DollarSign },
          { id: 'trends', label: 'Trends', icon: TrendingUp },
          { id: 'breakdown', label: 'Breakdown', icon: Building }
        ]
      default:
        return [
          { id: 'overview', label: 'Overview', icon: Building },
          { id: 'trends', label: 'Trends', icon: TrendingUp },
          { id: 'details', label: 'Details', icon: Users }
        ]
    }
  }

  const renderOverviewContent = () => {
    switch (type) {
      case 'readiness':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-600">Current Score</p>
                <p className="text-2xl font-bold text-blue-900">{drillDownData.readinessScore}%</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-600">Target</p>
                <p className="text-2xl font-bold text-green-900">75%</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg">
                <p className="text-sm text-yellow-600">Gap</p>
                <p className="text-2xl font-bold text-yellow-900">
                  {Math.max(0, 75 - drillDownData.readinessScore)}%
                </p>
              </div>
            </div>
            
            <div className="card">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Readiness Factors</h4>
              <div className="space-y-3">
                {[
                  { factor: 'Content Quality', score: 85, weight: 30 },
                  { factor: 'Market Research', score: 72, weight: 25 },
                  { factor: 'Competitive Analysis', score: 68, weight: 20 },
                  { factor: 'Pricing Strategy', score: 75, weight: 15 },
                  { factor: 'Go-to-Market Plan', score: 80, weight: 10 }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{item.factor}</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="h-2 bg-primary-500 rounded-full"
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-12">{item.score}%</span>
                      <span className="text-xs text-gray-500 w-8">({item.weight}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      case 'opportunity':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Opportunity Details</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Company:</span>
                    <span className="font-medium">{drillDownData.company}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Industry:</span>
                    <span className="font-medium">{drillDownData.industry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Lead Source:</span>
                    <span className="font-medium">{drillDownData.leadSource}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Days in Stage:</span>
                    <span className="font-medium">{drillDownData.daysInStage} days</span>
                  </div>
                </div>
              </div>

              <div className="card">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Financial Summary</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Deal Value:</span>
                    <span className="font-medium text-lg text-primary-600">
                      ${(drillDownData.value / 1000).toFixed(0)}K
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Probability:</span>
                    <span className="font-medium">{drillDownData.probability}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expected Value:</span>
                    <span className="font-medium">
                      ${((drillDownData.value * drillDownData.probability) / 100 / 1000).toFixed(0)}K
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Activity Timeline</h4>
              <div className="space-y-4">
                {[
                  { date: '2024-01-15', action: 'Opportunity created', user: 'Sales Rep' },
                  { date: '2024-01-14', action: 'Initial contact made', user: 'Sales Rep' },
                  { date: '2024-01-13', action: 'Lead qualified', user: 'SDR' },
                  { date: '2024-01-12', action: 'Lead generated', user: 'Marketing' }
                ].map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                    <span className="text-sm text-gray-500 w-24">{activity.date}</span>
                    <span className="text-sm text-gray-700">{activity.action}</span>
                    <span className="text-sm text-gray-500">by {activity.user}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      default:
        return (
          <div className="text-center py-8 text-gray-500">
            <p>Overview content for {type} analysis</p>
          </div>
        )
    }
  }

  const renderTrendsContent = () => {
    // Mock trend data
    const trendData = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      value: Math.random() * 100 + 50
    }))

    return (
      <div className="space-y-6">
        <div className="card">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Trend Analysis</h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Trend Direction</p>
            <p className="text-lg font-medium text-gray-900">↗️ Increasing</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Growth Rate</p>
            <p className="text-lg font-medium text-gray-900">+12.5%</p>
          </div>
        </div>
      </div>
    )
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      alert('Data exported successfully!')
    } catch (error) {
      alert('Export failed. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const tabs = getTabs()

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-100 rounded-lg text-primary-600">
              {getModalIcon()}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{getModalTitle()}</h2>
              <p className="text-sm text-gray-500">Detailed analysis and insights</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="btn-secondary flex items-center space-x-2"
            >
              {isExporting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>{isExporting ? 'Exporting...' : 'Export'}</span>
            </button>
            
            <button className="btn-secondary flex items-center space-x-2">
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </button>
            
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex space-x-1 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-white text-primary-600 border-b-2 border-primary-600'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'overview' && renderOverviewContent()}
              {activeTab === 'trends' && renderTrendsContent()}
              {activeTab === 'timeline' && (
                <div className="text-center py-8 text-gray-500">
                  <p>Timeline content for {type} analysis</p>
                </div>
              )}
              {activeTab === 'communications' && (
                <div className="text-center py-8 text-gray-500">
                  <p>Communications content for {type} analysis</p>
                </div>
              )}
              {activeTab === 'financials' && (
                <div className="text-center py-8 text-gray-500">
                  <p>Financials content for {type} analysis</p>
                </div>
              )}
              {activeTab === 'details' && (
                <div className="text-center py-8 text-gray-500">
                  <p>Details content for {type} analysis</p>
                </div>
              )}
              {activeTab === 'breakdown' && (
                <div className="text-center py-8 text-gray-500">
                  <p>Breakdown content for {type} analysis</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
