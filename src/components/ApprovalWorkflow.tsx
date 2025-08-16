import React, { useState, useEffect } from 'react';
import { 
  ApprovalWorkflow, 
  WorkflowGate, 
  UserRole, 
  UserAvatar,
  WORKFLOW_GATES,
  NOTIFICATION_TEMPLATES
} from '../types/collaboration';

interface ApprovalWorkflowProps {
  workflow: ApprovalWorkflow;
  currentUserId: string;
  currentUserRole: UserRole;
  onProcessApproval: (workflowId: string, status: 'approved' | 'rejected' | 'needs_changes', notes?: string) => Promise<void>;
  onRequestApproval: (draftVersionId: string, dueDate?: string, priority?: 'low' | 'medium' | 'high' | 'urgent') => Promise<void>;
  availableUsers: Array<{ id: string; name: string; role: UserRole }>;
}

interface WorkflowGateItemProps {
  gate: WorkflowGate;
  currentUserRole: UserRole;
  onCheckGate: (gateId: string, status: 'passed' | 'failed' | 'warning', details?: any) => void;
}

const WorkflowGateItem: React.FC<WorkflowGateItemProps> = ({
  gate,
  currentUserRole,
  onCheckGate
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [checkDetails, setCheckDetails] = useState('');
  const [checkStatus, setCheckStatus] = useState<'passed' | 'failed' | 'warning'>('passed');

  const canCheck = currentUserRole === 'admin';
  const statusColors = {
    pending: 'bg-gray-100 text-gray-800',
    passed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    warning: 'bg-yellow-100 text-yellow-800'
  };

  const handleCheckGate = () => {
    if (checkDetails.trim()) {
      onCheckGate(gate.id, checkStatus, { details: checkDetails, checkedAt: new Date().toISOString() });
      setCheckDetails('');
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 mb-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[gate.status]}`}>
            {gate.status.charAt(0).toUpperCase() + gate.status.slice(1)}
          </div>
          <h4 className="font-medium text-gray-900">{gate.name}</h4>
          {gate.required && (
            <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
              Required
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-3">{gate.description}</p>

      {isExpanded && (
        <div className="space-y-3">
          {/* Gate Details */}
          <div className="bg-gray-50 p-3 rounded-lg">
            <h5 className="text-sm font-medium text-gray-700 mb-2">Check Details:</h5>
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
              {Object.entries(gate.details).map(([key, value]) => (
                <div key={key}>
                  <span className="font-medium">{key}:</span> {String(value)}
                </div>
              ))}
            </div>
          </div>

          {/* Check Results */}
          {gate.checkedAt && (
            <div className="bg-blue-50 p-3 rounded-lg">
              <h5 className="text-sm font-medium text-blue-700 mb-2">Check Results:</h5>
              <p className="text-sm text-blue-600">
                Checked at: {new Date(gate.checkedAt).toLocaleString()}
              </p>
            </div>
          )}

          {/* Manual Check Form */}
          {canCheck && gate.status === 'pending' && (
            <div className="border-t pt-3">
              <h5 className="text-sm font-medium text-gray-700 mb-2">Perform Check:</h5>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Status:</label>
                  <select
                    value={checkStatus}
                    onChange={(e) => setCheckStatus(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="passed">Passed</option>
                    <option value="failed">Failed</option>
                    <option value="warning">Warning</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">Details:</label>
                  <textarea
                    value={checkDetails}
                    onChange={(e) => setCheckDetails(e.target.value)}
                    placeholder="Provide details about the check..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none"
                    rows={3}
                  />
                </div>

                <button
                  onClick={handleCheckGate}
                  disabled={!checkDetails.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
                >
                  Submit Check
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const ApprovalWorkflow: React.FC<ApprovalWorkflowProps> = ({
  workflow,
  currentUserId,
  currentUserRole,
  onProcessApproval,
  onRequestApproval,
  availableUsers
}) => {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [approvalStatus, setApprovalStatus] = useState<'approved' | 'rejected' | 'needs_changes'>('approved');
  const [approvalNotes, setApprovalNotes] = useState('');

  const canRequest = currentUserRole === 'editor' || currentUserRole === 'admin';
  const canApprove = currentUserRole === 'admin';
  const isRequester = workflow.requestedBy === currentUserId;
  const isPending = workflow.approvalStatus === 'pending';

  const handleRequestApproval = async () => {
    if (dueDate) {
      await onRequestApproval(workflow.draftVersionId, dueDate, priority);
      setShowRequestForm(false);
      setDueDate('');
      setPriority('medium');
    }
  };

  const handleProcessApproval = async () => {
    await onProcessApproval(workflow.id, approvalStatus, approvalNotes);
    setShowApprovalForm(false);
    setApprovalStatus('approved');
    setApprovalNotes('');
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      needs_changes: 'bg-orange-100 text-orange-800'
    };
    return colors[status as keyof typeof colors] || colors.pending;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'bg-gray-100 text-gray-800',
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    };
    return colors[priority as keyof typeof colors] || colors.medium;
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const calculateProgress = () => {
    const totalGates = workflow.workflowGates.length;
    const checkedGates = workflow.workflowGates.filter(g => g.status !== 'pending').length;
    return Math.round((checkedGates / totalGates) * 100);
  };

  const progress = calculateProgress();

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Approval Workflow</h3>
          <p className="text-sm text-gray-600">
            Requested by {availableUsers.find(u => u.id === workflow.requestedBy)?.name || workflow.requestedBy}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(workflow.approvalStatus)}`}>
            {workflow.approvalStatus.charAt(0).toUpperCase() + workflow.approvalStatus.slice(1)}
          </span>
          
          {canRequest && isPending && (
            <button
              onClick={() => setShowRequestForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              Request Approval
            </button>
          )}

          {canApprove && isPending && (
            <button
              onClick={() => setShowApprovalForm(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
            >
              Process Approval
            </button>
          )}
        </div>
      </div>

      {/* Workflow Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Priority</h4>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(workflow.priority)}`}>
            {workflow.priority.charAt(0).toUpperCase() + workflow.priority.slice(1)}
          </span>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Created</h4>
          <p className="text-sm text-gray-900">{formatTimestamp(workflow.createdAt)}</p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Due Date</h4>
          <p className="text-sm text-gray-900">
            {workflow.dueDate ? formatTimestamp(workflow.dueDate) : 'Not set'}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium text-gray-700">Workflow Gates Progress</h4>
          <span className="text-sm text-gray-600">{progress}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Workflow Gates */}
      <div className="mb-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4">Workflow Gates</h4>
        <div className="space-y-3">
          {workflow.workflowGates.map(gate => (
            <WorkflowGateItem
              key={gate.id}
              gate={gate}
              currentUserRole={currentUserRole}
              onCheckGate={(gateId, status, details) => {
                // In real app, this would update the gate status
                console.log('Gate check:', { gateId, status, details });
              }}
            />
          ))}
        </div>
      </div>

      {/* Digital Signature */}
      {workflow.digitalSignature && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h4 className="text-sm font-medium text-green-800 mb-2">Digital Signature</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-green-700">Signed by:</span>
              <p className="text-green-800">
                {availableUsers.find(u => u.id === workflow.digitalSignature?.userId)?.name || workflow.digitalSignature?.userId}
              </p>
            </div>
            <div>
              <span className="font-medium text-green-700">Signed at:</span>
              <p className="text-green-800">
                {workflow.digitalSignature?.timestamp ? formatTimestamp(workflow.digitalSignature.timestamp) : 'N/A'}
              </p>
            </div>
          </div>
          <div className="mt-2">
            <span className="font-medium text-green-700">Signature:</span>
            <p className="text-green-800 font-mono text-xs break-all">
              {workflow.digitalSignature?.signature}
            </p>
          </div>
        </div>
      )}

      {/* Approval Notes */}
      {workflow.approvalNotes && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-sm font-medium text-blue-800 mb-2">Approval Notes</h4>
          <p className="text-blue-800">{workflow.approvalNotes}</p>
        </div>
      )}

      {/* Request Approval Form Modal */}
      {showRequestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Request Approval</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input
                  type="datetime-local"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowRequestForm(false)}
                className="px-3 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleRequestApproval}
                disabled={!dueDate}
                className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Request Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Process Approval Form Modal */}
      {showApprovalForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Process Approval</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={approvalStatus}
                  onChange={(e) => setApprovalStatus(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="needs_changes">Needs Changes</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                <textarea
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                  placeholder="Add any notes about the approval decision..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md resize-none"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowApprovalForm(false)}
                className="px-3 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleProcessApproval}
                className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Process Approval
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
