import React, { useState, useEffect, useCallback } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  FileText,
  Users,
  Database,
  Lock,
  Eye,
  BarChart3,
  Download,
  RefreshCw,
  Filter,
  Search,
  Calendar,
  MapPin,
  Target
} from 'lucide-react';
import {
  ComplianceOverview,
  DataRetentionSummary,
  SecurityEventsSummary,
  ComplianceFramework,
  ComplianceAssessment,
  ComplianceStatus,
  RiskLevel
} from '../../types/enterprise';

interface ComplianceManagerProps {
  tenantId: string;
  className?: string;
}

const ComplianceManager: React.FC<ComplianceManagerProps> = ({
  tenantId,
  className = ''
}) => {
  // State management
  const [activeTab, setActiveTab] = useState<'overview' | 'frameworks' | 'assessments' | 'retention' | 'security'>('overview');
  const [complianceOverview, setComplianceOverview] = useState<ComplianceOverview[]>([]);
  const [dataRetentionSummary, setDataRetentionSummary] = useState<DataRetentionSummary[]>([]);
  const [securityEventsSummary, setSecurityEventsSummary] = useState<SecurityEventsSummary[]>([]);
  const [frameworks, setFrameworks] = useState<ComplianceFramework[]>([]);
  const [assessments, setAssessments] = useState<ComplianceAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDateRange, setFilterDateRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for demonstration
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setComplianceOverview([
        {
          tenantName: 'Aurora Corp',
          region: 'EU',
          frameworkName: 'GDPR',
          complianceStatus: 'compliant',
          lastAssessmentDate: '2024-01-15',
          nextAssessmentDate: '2024-07-15'
        },
        {
          tenantName: 'Aurora Corp',
          region: 'EU',
          frameworkName: 'SOC 2',
          complianceStatus: 'compliant',
          lastAssessmentDate: '2024-02-01',
          nextAssessmentDate: '2024-08-01'
        },
        {
          tenantName: 'Aurora Corp',
          region: 'EU',
          frameworkName: 'ISO 27001',
          complianceStatus: 'partially_compliant',
          lastAssessmentDate: '2024-01-20',
          nextAssessmentDate: '2024-04-20'
        }
      ]);

      setDataRetentionSummary([
        {
          policyName: 'Standard Business Data',
          dataType: 'opportunities',
          retentionPeriodDays: 2555,
          autoDelete: true,
          affectedRecords: 1247
        },
        {
          policyName: 'Draft Versions',
          dataType: 'drafts',
          retentionPeriodDays: 365,
          autoDelete: true,
          affectedRecords: 892
        },
        {
          policyName: 'Audit Logs',
          dataType: 'audit_logs',
          retentionPeriodDays: 2555,
          autoDelete: false,
          affectedRecords: 15678
        }
      ]);

      setSecurityEventsSummary([
        {
          eventType: 'failed_login',
          severity: 'low',
          eventCount: 23,
          lastOccurrence: '2024-03-15T10:30:00Z'
        },
        {
          eventType: 'suspicious_activity',
          severity: 'medium',
          eventCount: 5,
          lastOccurrence: '2024-03-14T15:45:00Z'
        },
        {
          eventType: 'data_access',
          severity: 'low',
          eventCount: 156,
          lastOccurrence: '2024-03-15T12:00:00Z'
        }
      ]);

      setFrameworks([
        {
          id: '1',
          name: 'GDPR',
          version: '2018',
          description: 'General Data Protection Regulation',
          applicableRegions: ['EU', 'EEA'],
          requirements: [],
          controls: [],
          assessmentFrequency: '6 months',
          lastAssessmentDate: '2024-01-15',
          nextAssessmentDate: '2024-07-15',
          complianceStatus: 'compliant',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-15T00:00:00Z'
        },
        {
          id: '2',
          name: 'SOC 2',
          version: '2017',
          description: 'System and Organization Controls 2',
          applicableRegions: ['Global'],
          requirements: [],
          controls: [],
          assessmentFrequency: '6 months',
          lastAssessmentDate: '2024-02-01',
          nextAssessmentDate: '2024-08-01',
          complianceStatus: 'compliant',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-02-01T00:00:00Z'
        },
        {
          id: '3',
          name: 'ISO 27001',
          version: '2013',
          description: 'Information Security Management',
          applicableRegions: ['Global'],
          requirements: [],
          controls: [],
          assessmentFrequency: '3 months',
          lastAssessmentDate: '2024-01-20',
          nextAssessmentDate: '2024-04-20',
          complianceStatus: 'partially_compliant',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-20T00:00:00Z'
        }
      ]);

      setAssessments([
        {
          id: '1',
          frameworkId: '1',
          tenantId,
          assessmentDate: '2024-01-15',
          scope: 'Full GDPR compliance assessment',
          methodology: 'Automated scanning + manual review',
          findings: [],
          riskRatings: [],
          remediationPlan: [],
          overallScore: 95,
          status: 'approved',
          createdAt: '2024-01-15T00:00:00Z',
          updatedAt: '2024-01-15T00:00:00Z'
        }
      ]);

      setLoading(false);
    }, 1000);
  }, [tenantId]);

  // Calculate compliance metrics
  const complianceMetrics = useCallback(() => {
    const total = complianceOverview.length;
    const compliant = complianceOverview.filter(c => c.complianceStatus === 'compliant').length;
    const partiallyCompliant = complianceOverview.filter(c => c.complianceStatus === 'partially_compliant').length;
    const nonCompliant = complianceOverview.filter(c => c.complianceStatus === 'non_compliant').length;
    const notAssessed = complianceOverview.filter(c => c.complianceStatus === 'not_assessed').length;

    return {
      total,
      compliant,
      partiallyCompliant,
      nonCompliant,
      notAssessed,
      complianceRate: total > 0 ? Math.round((compliant / total) * 100) : 0
    };
  }, [complianceOverview]);

  // Calculate security metrics
  const securityMetrics = useCallback(() => {
    const totalEvents = securityEventsSummary.reduce((sum, event) => sum + event.eventCount, 0);
    const criticalEvents = securityEventsSummary.filter(event => event.severity === 'critical').reduce((sum, event) => sum + event.eventCount, 0);
    const highEvents = securityEventsSummary.filter(event => event.severity === 'high').reduce((sum, event) => sum + event.eventCount, 0);

    return {
      totalEvents,
      criticalEvents,
      highEvents,
      riskScore: criticalEvents * 10 + highEvents * 5
    };
  }, [securityEventsSummary]);

  // Get status color
  const getStatusColor = (status: ComplianceStatus) => {
    switch (status) {
      case 'compliant': return 'text-green-600 bg-green-50 border-green-200';
      case 'partially_compliant': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'non_compliant': return 'text-red-600 bg-red-50 border-red-200';
      case 'not_assessed': return 'text-gray-600 bg-gray-50 border-gray-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Get risk level color
  const getRiskLevelColor = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Export compliance report
  const exportComplianceReport = useCallback(() => {
    const report = {
      exportDate: new Date().toISOString(),
      tenantId,
      complianceOverview,
      dataRetentionSummary,
      securityEventsSummary,
      frameworks,
      assessments
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compliance-report-${tenantId}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [tenantId, complianceOverview, dataRetentionSummary, securityEventsSummary, frameworks, assessments]);

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  const metrics = complianceMetrics();
  const security = securityMetrics();

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Shield className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Compliance Manager</h1>
              <p className="text-sm text-gray-600">Enterprise compliance monitoring and reporting</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setFilterDateRange('7d')}
              className={`px-3 py-1 text-sm rounded-md ${
                filterDateRange === '7d' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              7D
            </button>
            <button
              onClick={() => setFilterDateRange('30d')}
              className={`px-3 py-1 text-sm rounded-md ${
                filterDateRange === '30d' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              30D
            </button>
            <button
              onClick={() => setFilterDateRange('90d')}
              className={`px-3 py-1 text-sm rounded-md ${
                filterDateRange === '90d' 
                  ? 'bg-blue-100 text-blue-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              90D
            </button>
            <button
              onClick={exportComplianceReport}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Export Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'frameworks', label: 'Frameworks', icon: Shield },
          { id: 'assessments', label: 'Assessments', icon: Target },
          { id: 'retention', label: 'Data Retention', icon: Database },
          { id: 'security', label: 'Security', icon: Lock }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 px-6 py-4 font-medium transition-colors border-b-2 ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600 bg-blue-50'
                : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Compliance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-green-600">Compliant</p>
                    <p className="text-2xl font-bold text-green-900">{metrics.compliant}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="w-8 h-8 text-yellow-600" />
                  <div>
                    <p className="text-sm font-medium text-yellow-600">Partially Compliant</p>
                    <p className="text-2xl font-bold text-yellow-900">{metrics.partiallyCompliant}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <XCircle className="w-8 h-8 text-red-600" />
                  <div>
                    <p className="text-sm font-medium text-red-600">Non-Compliant</p>
                    <p className="text-2xl font-bold text-red-900">{metrics.nonCompliant}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <Clock className="w-8 h-8 text-gray-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">Not Assessed</p>
                    <p className="text-2xl font-bold text-gray-900">{metrics.notAssessed}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Compliance Rate */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-blue-900">Overall Compliance Rate</h3>
                <span className="text-3xl font-bold text-blue-900">{metrics.complianceRate}%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-3">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${metrics.complianceRate}%` }}
                />
              </div>
            </div>

            {/* Framework Status */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Framework Status</h3>
              <div className="space-y-3">
                {complianceOverview.map((overview, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <MapPin className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="font-medium text-gray-900">{overview.frameworkName}</p>
                        <p className="text-sm text-gray-600">{overview.region}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 text-sm rounded-full border ${getStatusColor(overview.complianceStatus)}`}>
                        {overview.complianceStatus.replace('_', ' ')}
                      </span>
                      
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Next Assessment</p>
                        <p className="text-sm font-medium text-gray-900">
                          {overview.nextAssessmentDate ? new Date(overview.nextAssessmentDate).toLocaleDateString() : 'Not scheduled'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Frameworks Tab */}
        {activeTab === 'frameworks' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Compliance Frameworks</h3>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                Add Framework
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {frameworks.map((framework) => (
                <div key={framework.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{framework.name}</h4>
                    <span className={`px-2 py-1 text-xs rounded-full border ${getStatusColor(framework.complianceStatus)}`}>
                      {framework.complianceStatus.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4">{framework.description}</p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Version:</span>
                      <span className="font-medium">{framework.version}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Assessment Frequency:</span>
                      <span className="font-medium">{framework.assessmentFrequency}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Next Assessment:</span>
                      <span className="font-medium">
                        {framework.nextAssessmentDate ? new Date(framework.nextAssessmentDate).toLocaleDateString() : 'Not scheduled'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <button className="w-full px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors">
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assessments Tab */}
        {activeTab === 'assessments' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Compliance Assessments</h3>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                New Assessment
              </button>
            </div>
            
            <div className="space-y-4">
              {assessments.map((assessment) => (
                <div key={assessment.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">
                        {frameworks.find(f => f.id === assessment.frameworkId)?.name} Assessment
                      </h4>
                      <p className="text-sm text-gray-600">
                        {new Date(assessment.assessmentDate).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">{assessment.overallScore}%</div>
                      <div className="text-sm text-gray-600">Overall Score</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Scope:</span>
                      <p className="font-medium">{assessment.scope}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Methodology:</span>
                      <p className="font-medium">{assessment.methodology}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <button className="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors">
                      View Full Report
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Data Retention Tab */}
        {activeTab === 'retention' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Data Retention Policies</h3>
            
            <div className="space-y-4">
              {dataRetentionSummary.map((policy, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{policy.policyName}</h4>
                      <p className="text-sm text-gray-600">Data Type: {policy.dataType}</p>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">{policy.affectedRecords.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Affected Records</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Retention Period:</span>
                      <p className="font-medium">
                        {policy.retentionPeriodDays ? `${policy.retentionPeriodDays} days` : 'Indefinite'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Auto Delete:</span>
                      <p className="font-medium">{policy.autoDelete ? 'Yes' : 'No'}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Status:</span>
                      <p className="font-medium text-green-600">Active</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            {/* Security Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <Eye className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-blue-600">Total Events</p>
                    <p className="text-2xl font-bold text-blue-900">{security.totalEvents}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="w-8 h-8 text-orange-600" />
                  <div>
                    <p className="text-sm font-medium text-orange-600">High Risk Events</p>
                    <p className="text-2xl font-bold text-orange-900">{security.highEvents}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <XCircle className="w-8 h-8 text-red-600" />
                  <div>
                    <p className="text-sm font-medium text-red-600">Critical Events</p>
                    <p className="text-2xl font-bold text-red-900">{security.criticalEvents}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Score */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Security Risk Score</h3>
                <span className={`text-3xl font-bold ${
                  security.riskScore <= 10 ? 'text-green-600' :
                  security.riskScore <= 25 ? 'text-yellow-600' :
                  security.riskScore <= 50 ? 'text-orange-600' : 'text-red-600'
                }`}>
                  {security.riskScore}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${
                    security.riskScore <= 10 ? 'bg-green-600' :
                    security.riskScore <= 25 ? 'bg-yellow-600' :
                    security.riskScore <= 50 ? 'bg-orange-600' : 'bg-red-600'
                  }`}
                  style={{ width: `${Math.min((security.riskScore / 50) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Security Events */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Security Events</h3>
              <div className="space-y-3">
                {securityEventsSummary.map((event, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        event.severity === 'critical' ? 'bg-red-500' :
                        event.severity === 'high' ? 'bg-orange-500' :
                        event.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`} />
                      <div>
                        <p className="font-medium text-gray-900">{event.eventType.replace('_', ' ')}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(event.lastOccurrence).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 text-sm rounded-full border ${getRiskLevelColor(event.severity)}`}>
                        {event.severity}
                      </span>
                      <span className="text-sm text-gray-600">{event.eventCount} occurrences</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComplianceManager;
