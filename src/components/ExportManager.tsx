import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Calendar, FileText, BarChart3, Users, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { useDashboard } from '../context/DashboardContext'

export const ExportManager: React.FC = () => {
  const { filters, data } = useDashboard()
  const [selectedReport, setSelectedReport] = useState<string>('')
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf' | 'excel'>('csv')
  const [scheduleType, setScheduleType] = useState<'once' | 'daily' | 'weekly' | 'monthly'>('once')
  const [scheduleTime, setScheduleTime] = useState('09:00')
  const [scheduleDay, setScheduleDay] = useState('monday')
  const [emailRecipients, setEmailRecipients] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [showScheduleModal, setShowScheduleModal] = useState(false)

  const reportTypes = [
    {
      id: 'executive-summary',
      name: 'Executive Summary',
      description: 'High-level KPIs and performance metrics',
      icon: BarChart3,
      estimatedTime: '2-3 seconds',
      size: 'Small'
    },
    {
      id: 'pipeline-analysis',
      name: 'Pipeline Analysis',
      description: 'Detailed pipeline health and opportunity tracking',
      icon: TrendingUp,
      estimatedTime: '3-5 seconds',
      size: 'Medium'
    },
    {
      id: 'revenue-forecast',
      name: 'Revenue Forecast',
      description: 'Revenue projections and variance analysis',
      icon: TrendingUp,
      estimatedTime: '4-6 seconds',
      size: 'Medium'
    },
    {
      id: 'tenant-analytics',
      name: 'Tenant Analytics',
      description: 'Partner performance and engagement metrics',
      icon: Users,
      estimatedTime: '3-4 seconds',
      size: 'Medium'
    },
    {
      id: 'comprehensive-report',
      name: 'Comprehensive Report',
      description: 'All dashboard data in one comprehensive report',
      icon: FileText,
      estimatedTime: '8-12 seconds',
      size: 'Large'
    }
  ]

  const formatOptions = [
    { value: 'csv', label: 'CSV', description: 'Best for data analysis', icon: '📊' },
    { value: 'pdf', label: 'PDF', description: 'Best for presentations', icon: '📄' },
    { value: 'excel', label: 'Excel', description: 'Best for spreadsheets', icon: '📈' }
  ]

  const scheduleOptions = [
    { value: 'once', label: 'Once', description: 'Generate report immediately' },
    { value: 'daily', label: 'Daily', description: 'Every day at specified time' },
    { value: 'weekly', label: 'Weekly', description: 'Every week on specified day' },
    { value: 'monthly', label: 'Monthly', description: 'First day of each month' }
  ]

  const weekDays = [
    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
  ]

  const handleExport = async () => {
    if (!selectedReport) return

    setIsExporting(true)
    
    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // In production, this would trigger actual export
      console.log('Exporting report:', {
        report: selectedReport,
        format: exportFormat,
        filters,
        timestamp: new Date().toISOString()
      })
      
      // Show success message
      alert('Report exported successfully!')
    } catch (error) {
      console.error('Export failed:', error)
      alert('Export failed. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleScheduleReport = () => {
    if (!selectedReport || !emailRecipients.trim()) return

    // In production, this would save schedule to backend
    console.log('Scheduling report:', {
      report: selectedReport,
      format: exportFormat,
      schedule: {
        type: scheduleType,
        time: scheduleTime,
        day: scheduleDay
      },
      recipients: emailRecipients,
      filters
    })

    alert('Report scheduled successfully!')
    setShowScheduleModal(false)
  }

  const getReportIcon = (icon: any) => {
    const Icon = icon
    return <Icon className="h-5 w-5" />
  }

  const getEstimatedTimeColor = (time: string) => {
    if (time.includes('2-3') || time.includes('3-4')) return 'text-success-600'
    if (time.includes('3-5') || time.includes('4-6')) return 'text-warning-600'
    return 'text-danger-600'
  }

  return (
    <div className="space-y-6">
      {/* Report Selection */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Report Type</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportTypes.map((report) => (
            <motion.div
              key={report.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                selectedReport === report.id
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedReport(report.id)}
            >
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-primary-100 rounded-lg text-primary-600">
                  {getReportIcon(report.icon)}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{report.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-gray-500">Size: {report.size}</span>
                    <span className={`text-xs font-medium ${getEstimatedTimeColor(report.estimatedTime)}`}>
                      {report.estimatedTime}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Export Options */}
      {selectedReport && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="card"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Options</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Format Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Export Format</label>
              <div className="space-y-3">
                {formatOptions.map((format) => (
                  <label key={format.value} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="format"
                      value={format.value}
                      checked={exportFormat === format.value}
                      onChange={(e) => setExportFormat(e.target.value as any)}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{format.icon}</span>
                      <div>
                        <div className="font-medium text-gray-900">{format.label}</div>
                        <div className="text-sm text-gray-500">{format.description}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Current Filters */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Current Filters</label>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Date Range:</span>
                  <span className="text-gray-900">{filters.dateRange}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Industries:</span>
                  <span className="text-gray-900">
                    {filters.industry.length > 0 ? filters.industry.join(', ') : 'All'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Deal Sizes:</span>
                  <span className="text-gray-900">
                    {filters.dealSize.length > 0 ? filters.dealSize.join(', ') : 'All'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Regions:</span>
                  <span className="text-gray-900">
                    {filters.region.length > 0 ? filters.region.join(', ') : 'All'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4 mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="btn-primary flex items-center space-x-2"
            >
              {isExporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Export Now</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowScheduleModal(true)}
              className="btn-secondary flex items-center space-x-2"
            >
              <Calendar className="h-4 w-4" />
              <span>Schedule Report</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Scheduled Reports */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Scheduled Reports</h3>
        <div className="space-y-3">
          {/* Mock scheduled reports */}
          {[
            {
              id: 1,
              name: 'Weekly Executive Summary',
              type: 'executive-summary',
              schedule: 'Every Monday at 9:00 AM',
              recipients: 'ceo@company.com, cfo@company.com',
              status: 'active',
              nextRun: '2024-01-22 09:00'
            },
            {
              id: 2,
              name: 'Monthly Pipeline Review',
              type: 'pipeline-analysis',
              schedule: 'First day of month at 8:00 AM',
              recipients: 'sales@company.com',
              status: 'active',
              nextRun: '2024-02-01 08:00'
            }
          ].map((report) => (
            <div key={report.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{report.name}</h4>
                <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                  <span>{report.schedule}</span>
                  <span>Next: {report.nextRun}</span>
                  <span>To: {report.recipients}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  report.status === 'active' ? 'bg-success-100 text-success-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {report.status === 'active' ? 'Active' : 'Paused'}
                </span>
                <button className="text-gray-400 hover:text-gray-600">
                  <Clock className="h-4 w-4" />
                </button>
                <button className="text-gray-400 hover:text-gray-600">
                  <AlertCircle className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-lg p-6 w-full max-w-md mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule Report</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Schedule Type</label>
                <select
                  value={scheduleType}
                  onChange={(e) => setScheduleType(e.target.value as any)}
                  className="input-field"
                >
                  {scheduleOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label} - {option.description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                <input
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="input-field"
                />
              </div>

              {scheduleType === 'weekly' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Day of Week</label>
                  <select
                    value={scheduleDay}
                    onChange={(e) => setScheduleDay(e.target.value)}
                    className="input-field"
                  >
                    {weekDays.map(day => (
                      <option key={day} value={day}>
                        {day.charAt(0).toUpperCase() + day.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Recipients</label>
                <input
                  type="email"
                  placeholder="email@company.com, email2@company.com"
                  value={emailRecipients}
                  onChange={(e) => setEmailRecipients(e.target.value)}
                  className="input-field"
                />
                <p className="text-xs text-gray-500 mt-1">Separate multiple emails with commas</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleScheduleReport}
                disabled={!emailRecipients.trim()}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Schedule Report
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
