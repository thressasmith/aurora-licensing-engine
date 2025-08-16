import React, { useState, useEffect } from 'react';
import { 
  DraftVersion, 
  VersionTimeline, 
  ExportConfig,
  CHANGE_SOURCE_STYLES,
  VERSION_CONTROL_CONFIG
} from '../types/version-control';

interface VersionTimelineProps {
  isOpen: boolean;
  onClose: () => void;
  requestId: string;
  currentVersionId: string;
  onVersionSelect: (versionId: string) => void;
  onMakeFinal: (versionId: string) => void;
  onRestore: (versionId: string) => void;
  onCompare: (baseVersionId: string, compareVersionId: string) => void;
  onRename: (versionId: string, newName: string) => void;
  onExport: (versionId: string, config: ExportConfig) => void;
}

export const VersionTimeline: React.FC<VersionTimelineProps> = ({
  isOpen,
  onClose,
  requestId,
  currentVersionId,
  onVersionSelect,
  onMakeFinal,
  onRestore,
  onCompare,
  onRename,
  onExport
}) => {
  const [timeline, setTimeline] = useState<VersionTimeline | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareBase, setCompareBase] = useState<string | null>(null);
  const [compareTarget, setCompareTarget] = useState<string | null>(null);
  const [renameMode, setRenameMode] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [exportConfig, setExportConfig] = useState<ExportConfig>({
    versionId: '',
    format: 'pdf',
    includeMetadata: true,
    includeVersionHistory: false,
    watermark: false,
    compression: true,
    quality: 'standard'
  });

  useEffect(() => {
    if (isOpen && requestId) {
      loadVersionTimeline();
    }
  }, [isOpen, requestId]);

  const loadVersionTimeline = async () => {
    try {
      // In a real implementation, this would call the version control service
      // For now, we'll create mock data
      const mockTimeline: VersionTimeline = {
        requestId,
        versions: [
          {
            id: 'v1-id',
            requestId,
            versionNumber: 1,
            versionTag: 'v1',
            changesJson: '{}',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            createdBy: 'user1',
            isFinal: false,
            changeSummary: 'Initial draft created',
            changeSource: 'auto',
            author: 'John Doe',
            metadata: { slideCount: 5, wordCount: 500, assetCount: 3 },
            performance: {}
          },
          {
            id: 'v2-id',
            requestId,
            versionNumber: 2,
            versionTag: 'v2',
            changesJson: '{}',
            createdAt: new Date(Date.now() - 43200000).toISOString(),
            createdBy: 'user1',
            isFinal: false,
            changeSummary: 'Pricing moved to Hybrid; slide 3 headline strengthened',
            changeSource: 'pricing',
            author: 'John Doe',
            metadata: { slideCount: 5, wordCount: 520, assetCount: 3 },
            performance: {}
          },
          {
            id: 'v3-id',
            requestId,
            versionNumber: 3,
            versionTag: 'v3',
            changesJson: '{}',
            createdAt: new Date().toISOString(),
            createdBy: 'user1',
            isFinal: false,
            changeSummary: 'Brand colors updated; final content review',
            changeSource: 'branding',
            author: 'John Doe',
            metadata: { slideCount: 5, wordCount: 520, assetCount: 4 },
            performance: {}
          }
        ],
        currentVersion: 'v3-id',
        finalVersion: undefined,
        timeline: {
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          lastModified: new Date().toISOString(),
          totalVersions: 3,
          archivedVersions: 0,
          retentionPeriod: VERSION_CONTROL_CONFIG.retentionPeriod
        },
        performance: {
          averageRestoreTime: 1500,
          averageCompareTime: 1800,
          finalVersionPercentage: 0
        }
      };
      
      setTimeline(mockTimeline);
    } catch (error) {
      console.error('Failed to load version timeline:', error);
    }
  };

  const handleVersionSelect = (versionId: string) => {
    setSelectedVersion(versionId);
    onVersionSelect(versionId);
  };

  const handleMakeFinal = (versionId: string) => {
    onMakeFinal(versionId);
    loadVersionTimeline(); // Refresh timeline
  };

  const handleRestore = (versionId: string) => {
    onRestore(versionId);
    onClose();
  };

  const handleCompare = () => {
    if (compareBase && compareTarget) {
      onCompare(compareBase, compareTarget);
      setCompareMode(false);
      setCompareBase(null);
      setCompareTarget(null);
    }
  };

  const handleRename = (versionId: string) => {
    if (newName.trim()) {
      onRename(versionId, newName.trim());
      setRenameMode(null);
      setNewName('');
      loadVersionTimeline(); // Refresh timeline
    }
  };

  const handleExport = (versionId: string) => {
    const config = { ...exportConfig, versionId };
    onExport(versionId, config);
  };

  const getChangeSourceIcon = (changeSource: string) => {
    const source = CHANGE_SOURCE_STYLES[changeSource as keyof typeof CHANGE_SOURCE_STYLES];
    return source ? source.icon : '📝';
  };

  const getChangeSourceColor = (changeSource: string) => {
    const source = CHANGE_SOURCE_STYLES[changeSource as keyof typeof CHANGE_SOURCE_STYLES];
    return source ? source.color : '#6B7280';
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-lg border-l border-gray-200 overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Version Timeline</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {timeline && (
          <div className="mt-2 text-sm text-gray-600">
            {timeline.timeline.totalVersions} versions • {timeline.performance.finalVersionPercentage.toFixed(0)}% finalized
          </div>
        )}
      </div>

      {/* Version List */}
      <div className="p-4 space-y-3">
        {timeline?.versions.map((version) => (
          <div
            key={version.id}
            className={`border rounded-lg p-3 cursor-pointer transition-colors ${
              selectedVersion === version.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            } ${version.isFinal ? 'bg-green-50 border-green-200' : ''}`}
            onClick={() => handleVersionSelect(version.id)}
          >
            {/* Version Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="font-medium text-gray-900">
                  {version.isFinal ? '🔒 ' : ''}{version.versionTag}
                </span>
                {version.isFinal && (
                  <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                    Final
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-500">
                {formatTimestamp(version.createdAt)}
              </span>
            </div>

            {/* Change Summary */}
            <div className="text-sm text-gray-700 mb-2">
              {version.changeSummary}
            </div>

            {/* Metadata */}
            <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
              <div className="flex items-center space-x-1">
                <span>{getChangeSourceIcon(version.changeSource)}</span>
                <span style={{ color: getChangeSourceColor(version.changeSource) }}>
                  {VERSION_CONTROL_CONFIG.changeSources[version.changeSource]}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <span>{version.metadata.slideCount} slides</span>
                <span>{version.metadata.wordCount} words</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              {!version.isFinal && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMakeFinal(version.id);
                    }}
                    className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
                  >
                    Make Final
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRestore(version.id);
                    }}
                    className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    Restore
                  </button>
                </>
              )}
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setRenameMode(version.id);
                }}
                className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
              >
                Rename
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setExportConfig({ ...exportConfig, versionId: version.id });
                }}
                className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
              >
                Export
              </button>
            </div>

            {/* Rename Input */}
            {renameMode === version.id && (
              <div className="mt-3 flex items-center space-x-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="New version name"
                  className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded"
                  autoFocus
                />
                <button
                  onClick={() => handleRename(version.id)}
                  className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Save
                </button>
                <button
                  onClick={() => setRenameMode(null)}
                  className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Compare Mode */}
      {compareMode && (
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4">
          <div className="text-sm font-medium text-gray-900 mb-3">Compare Versions</div>
          <div className="flex items-center space-x-2 mb-3">
            <select
              value={compareBase || ''}
              onChange={(e) => setCompareBase(e.target.value)}
              className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded"
            >
              <option value="">Select base version</option>
              {timeline?.versions.map((v) => (
                <option key={v.id} value={v.id}>{v.versionTag}</option>
              ))}
            </select>
            <span className="text-gray-500">vs</span>
            <select
              value={compareTarget || ''}
              onChange={(e) => setCompareTarget(e.target.value)}
              className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded"
            >
              <option value="">Select compare version</option>
              {timeline?.versions.map((v) => (
                <option key={v.id} value={v.id}>{v.versionTag}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCompare}
              disabled={!compareBase || !compareTarget}
              className="flex-1 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Compare
            </button>
            <button
              onClick={() => setCompareMode(false)}
              className="px-3 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Compare Button */}
      {!compareMode && (
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4">
          <button
            onClick={() => setCompareMode(true)}
            className="w-full px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
          >
            Compare Versions
          </button>
        </div>
      )}

      {/* Export Modal */}
      {exportConfig.versionId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Export Version</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Format</label>
                <select
                  value={exportConfig.format}
                  onChange={(e) => setExportConfig({ ...exportConfig, format: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                >
                  <option value="pdf">PDF</option>
                  <option value="pptx">PowerPoint</option>
                  <option value="docx">Word</option>
                  <option value="html">HTML</option>
                  <option value="json">JSON</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quality</label>
                <select
                  value={exportConfig.quality}
                  onChange={(e) => setExportConfig({ ...exportConfig, quality: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                >
                  <option value="draft">Draft</option>
                  <option value="standard">Standard</option>
                  <option value="high">High</option>
                  <option value="print">Print</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={exportConfig.includeMetadata}
                    onChange={(e) => setExportConfig({ ...exportConfig, includeMetadata: e.target.checked })}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Include metadata</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={exportConfig.includeVersionHistory}
                    onChange={(e) => setExportConfig({ ...exportConfig, includeVersionHistory: e.target.checked })}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Include version history</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={exportConfig.watermark}
                    onChange={(e) => setExportConfig({ ...exportConfig, watermark: e.target.checked })}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Add watermark</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setExportConfig({ ...exportConfig, versionId: '' })}
                className="px-3 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleExport(exportConfig.versionId, exportConfig)}
                className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
