import { v4 as uuidv4 } from 'uuid';
import { 
  DraftVersion, 
  Refinement, 
  Change, 
  VersionComparison, 
  VersionTimeline, 
  ExportConfig, 
  PerformanceMetrics,
  VERSION_CONTROL_CONFIG,
  CHANGE_SOURCE_STYLES,
  COMPARISON_HIGHLIGHTS
} from '../types/version-control';

export class VersionControlService {
  private versions: Map<string, DraftVersion> = new Map();
  private refinements: Map<string, Refinement> = new Map();
  private changes: Map<string, Change> = new Map();
  private comparisons: Map<string, VersionComparison> = new Map();
  private performanceMetrics: Map<string, PerformanceMetrics> = new Map();

  /**
   * Create a new draft version
   */
  async createDraftVersion(
    requestId: string,
    changes: any,
    changeSource: 'copy' | 'design' | 'pricing' | 'branding' | 'manual' | 'auto',
    author: string,
    metadata: any
  ): Promise<DraftVersion> {
    const versionNumber = await this.getNextVersionNumber(requestId);
    const versionTag = `v${versionNumber}`;
    
    const draftVersion: DraftVersion = {
      id: uuidv4(),
      requestId,
      versionNumber,
      versionTag,
      changesJson: JSON.stringify(changes),
      createdAt: new Date().toISOString(),
      createdBy: author,
      isFinal: false,
      changeSummary: this.generateChangeSummary(changes, changeSource),
      changeSource,
      author,
      metadata: {
        slideCount: metadata.slideCount || 0,
        wordCount: metadata.wordCount || 0,
        assetCount: metadata.assetCount || 0,
        processingTime: metadata.processingTime,
        modelUsed: metadata.modelUsed
      },
      performance: {}
    };

    this.versions.set(draftVersion.id, draftVersion);
    await this.cleanupOldVersions(requestId);
    
    return draftVersion;
  }

  /**
   * Make a version final (immutable)
   */
  async makeVersionFinal(versionId: string): Promise<DraftVersion> {
    const version = this.versions.get(versionId);
    if (!version) {
      throw new Error(`Version ${versionId} not found`);
    }

    // Update version tag and final status
    version.versionTag = 'Final';
    version.isFinal = true;
    
    // Update the version
    this.versions.set(versionId, version);
    
    return version;
  }

  /**
   * Restore a previous version
   */
  async restoreVersion(versionId: string, currentUserId: string): Promise<DraftVersion> {
    const version = this.versions.get(versionId);
    if (!version) {
      throw new Error(`Version ${versionId} not found`);
    }

    // Create a new version based on the restored one
    const restoredVersion = await this.createDraftVersion(
      version.requestId,
      JSON.parse(version.changesJson),
      'manual',
      currentUserId,
      version.metadata
    );

    // Track the restore action
    await this.trackChange(restoredVersion.id, 'structure', {
      slideIndex: undefined,
      elementId: 'version_restore',
      oldValue: 'current_version',
      newValue: `restored_from_${version.versionTag}`,
      changeDescription: `Restored from ${version.versionTag}`,
      author: currentUserId
    });

    return restoredVersion;
  }

  /**
   * Compare two versions side by side
   */
  async compareVersions(
    baseVersionId: string,
    compareVersionId: string
  ): Promise<VersionComparison> {
    const baseVersion = this.versions.get(baseVersionId);
    const compareVersion = this.versions.get(compareVersionId);
    
    if (!baseVersion || !compareVersion) {
      throw new Error('One or both versions not found');
    }

    const baseChanges = JSON.parse(baseVersion.changesJson);
    const compareChanges = JSON.parse(compareVersion.changesJson);
    
    const differences = this.calculateDifferences(baseChanges, compareChanges);
    const summary = this.generateComparisonSummary(differences);

    const comparison: VersionComparison = {
      baseVersionId,
      compareVersionId,
      differences,
      summary,
      comparisonTimestamp: new Date().toISOString()
    };

    const comparisonId = `${baseVersionId}_${compareVersionId}`;
    this.comparisons.set(comparisonId, comparison);

    return comparison;
  }

  /**
   * Rename a version
   */
  async renameVersion(versionId: string, newName: string): Promise<DraftVersion> {
    const version = this.versions.get(versionId);
    if (!version) {
      throw new Error(`Version ${versionId} not found`);
    }

    version.versionTag = newName;
    this.versions.set(versionId, version);

    return version;
  }

  /**
   * Export a specific version
   */
  async exportVersion(versionId: string, config: ExportConfig): Promise<string> {
    const version = this.versions.get(versionId);
    if (!version) {
      throw new Error(`Version ${versionId} not found`);
    }

    // Generate export filename with version
    const filename = `export_${version.versionTag}_${new Date().toISOString().split('T')[0]}.${config.format}`;
    
    // Track export performance
    const startTime = Date.now();
    const exportData = await this.generateExportData(version, config);
    const exportTime = Date.now() - startTime;

    // Update performance metrics
    await this.updatePerformanceMetrics(versionId, {
      exportTime,
      exportCount: 1
    });

    return filename;
  }

  /**
   * Track a refinement suggestion
   */
  async trackRefinement(
    draftVersionId: string,
    suggestionType: 'copy' | 'design' | 'conversion' | 'layout' | 'content',
    suggestionText: string,
    originalContent?: string,
    newContent?: string,
    confidence?: number,
    aiModel?: string
  ): Promise<Refinement> {
    const refinement: Refinement = {
      id: uuidv4(),
      draftVersionId,
      suggestionType,
      suggestionText,
      accepted: false,
      originalContent,
      newContent,
      confidence,
      aiModel
    };

    this.refinements.set(refinement.id, refinement);
    return refinement;
  }

  /**
   * Accept a refinement suggestion
   */
  async acceptRefinement(refinementId: string): Promise<Refinement> {
    const refinement = this.refinements.get(refinementId);
    if (!refinement) {
      throw new Error(`Refinement ${refinementId} not found`);
    }

    refinement.accepted = true;
    refinement.appliedAt = new Date().toISOString();
    refinement.userFeedback = 'accepted';

    this.refinements.set(refinementId, refinement);
    return refinement;
  }

  /**
   * Track a change made to a version
   */
  async trackChange(
    versionId: string,
    changeType: 'text' | 'layout' | 'styling' | 'content' | 'structure',
    changeData: {
      slideIndex?: number;
      elementId?: string;
      oldValue?: string;
      newValue?: string;
      changeDescription: string;
      author: string;
    }
  ): Promise<Change> {
    const change: Change = {
      id: uuidv4(),
      versionId,
      changeType,
      slideIndex: changeData.slideIndex,
      elementId: changeData.elementId,
      oldValue: changeData.oldValue,
      newValue: changeData.newValue,
      changeDescription: changeData.changeDescription,
      timestamp: new Date().toISOString(),
      author: changeData.author
    };

    this.changes.set(change.id, change);
    return change;
  }

  /**
   * Get version timeline for a request
   */
  async getVersionTimeline(requestId: string): Promise<VersionTimeline> {
    const requestVersions = Array.from(this.versions.values())
      .filter(v => v.requestId === requestId)
      .sort((a, b) => a.versionNumber - b.versionNumber);

    const currentVersion = requestVersions[requestVersions.length - 1]?.id;
    const finalVersion = requestVersions.find(v => v.isFinal)?.id;

    const timeline: VersionTimeline = {
      requestId,
      versions: requestVersions,
      currentVersion: currentVersion || '',
      finalVersion,
      timeline: {
        createdAt: requestVersions[0]?.createdAt || new Date().toISOString(),
        lastModified: requestVersions[requestVersions.length - 1]?.createdAt || new Date().toISOString(),
        totalVersions: requestVersions.length,
        archivedVersions: Math.max(0, requestVersions.length - VERSION_CONTROL_CONFIG.maxVisibleVersions),
        retentionPeriod: VERSION_CONTROL_CONFIG.retentionPeriod
      },
      performance: await this.calculateTimelinePerformance(requestId)
    };

    return timeline;
  }

  /**
   * Get next version number for a request
   */
  private async getNextVersionNumber(requestId: string): Promise<number> {
    const requestVersions = Array.from(this.versions.values())
      .filter(v => v.requestId === requestId);
    
    if (requestVersions.length === 0) {
      return 1;
    }

    const maxVersion = Math.max(...requestVersions.map(v => v.versionNumber));
    return maxVersion + 1;
  }

  /**
   * Generate change summary for a version
   */
  private generateChangeSummary(changes: any, changeSource: string): string {
    const summaries = {
      copy: 'Content and messaging updates applied',
      design: 'Visual design and layout improvements',
      pricing: 'Pricing structure and strategy updates',
      branding: 'Brand identity and positioning changes',
      manual: 'Manual edits and refinements',
      auto: 'Auto-saved changes and checkpoints'
    };

    return summaries[changeSource as keyof typeof summaries] || 'Changes applied to content';
  }

  /**
   * Calculate differences between two versions
   */
  private calculateDifferences(baseChanges: any, compareChanges: any): any[] {
    const differences: any[] = [];
    
    // Simple diff calculation - in production, use a proper diff library
    if (JSON.stringify(baseChanges) !== JSON.stringify(compareChanges)) {
      differences.push({
        slideIndex: 0,
        elementId: 'content',
        changeType: 'content',
        oldValue: 'base_version',
        newValue: 'compare_version',
        changeDescription: 'Content changes detected',
        severity: 'medium'
      });
    }

    return differences;
  }

  /**
   * Generate comparison summary
   */
  private generateComparisonSummary(differences: any[]): any {
    const changeTypes = differences.map(d => d.changeType);
    
    return {
      totalChanges: differences.length,
      textChanges: changeTypes.filter(t => t === 'text').length,
      layoutChanges: changeTypes.filter(t => t === 'layout').length,
      stylingChanges: changeTypes.filter(t => t === 'styling').length,
      contentChanges: changeTypes.filter(t => t === 'content').length
    };
  }

  /**
   * Generate export data for a version
   */
  private async generateExportData(version: DraftVersion, config: ExportConfig): Promise<any> {
    const changes = JSON.parse(version.changesJson);
    
    return {
      version: version.versionTag,
      exportDate: new Date().toISOString(),
      format: config.format,
      includeMetadata: config.includeMetadata,
      includeVersionHistory: config.includeVersionHistory,
      data: changes
    };
  }

  /**
   * Update performance metrics for a version
   */
  private async updatePerformanceMetrics(versionId: string, updates: Partial<PerformanceMetrics>): Promise<void> {
    let metrics = this.performanceMetrics.get(versionId);
    
    if (!metrics) {
      metrics = {
        versionId,
        metrics: {
          restoreActions: 0,
          compareLoads: 0,
          exportCount: 0,
          finalizationRate: 0
        },
        timings: {
          restoreTime: 0,
          compareTime: 0,
          exportTime: 0,
          loadTime: 0
        },
        userExperience: {}
      };
    }

    // Update metrics
    if (updates.metrics) {
      Object.assign(metrics.metrics, updates.metrics);
    }
    if (updates.timings) {
      Object.assign(metrics.timings, updates.timings);
    }

    this.performanceMetrics.set(versionId, metrics);
  }

  /**
   * Calculate timeline performance metrics
   */
  private async calculateTimelinePerformance(requestId: string): Promise<any> {
    const requestVersions = Array.from(this.versions.values())
      .filter(v => v.requestId === requestId);
    
    const performanceData = requestVersions
      .map(v => this.performanceMetrics.get(v.id))
      .filter(Boolean);

    if (performanceData.length === 0) {
      return {
        averageRestoreTime: 0,
        averageCompareTime: 0,
        finalVersionPercentage: 0
      };
    }

    const totalRestoreTime = performanceData.reduce((sum, p) => sum + (p?.timings.restoreTime || 0), 0);
    const totalCompareTime = performanceData.reduce((sum, p) => sum + (p?.timings.compareTime || 0), 0);
    const finalVersions = requestVersions.filter(v => v.isFinal).length;

    return {
      averageRestoreTime: totalRestoreTime / performanceData.length,
      averageCompareTime: totalCompareTime / performanceData.length,
      finalVersionPercentage: (finalVersions / requestVersions.length) * 100
    };
  }

  /**
   * Cleanup old versions to maintain performance
   */
  private async cleanupOldVersions(requestId: string): Promise<void> {
    const requestVersions = Array.from(this.versions.values())
      .filter(v => v.requestId === requestId)
      .sort((a, b) => a.versionNumber - b.versionNumber);

    if (requestVersions.length > VERSION_CONTROL_CONFIG.maxVisibleVersions) {
      const versionsToArchive = requestVersions.slice(0, -VERSION_CONTROL_CONFIG.maxVisibleVersions);
      
      for (const version of versionsToArchive) {
        version.versionTag = 'Archived';
        this.versions.set(version.id, version);
      }
    }
  }

  /**
   * Get performance metrics for a version
   */
  async getPerformanceMetrics(versionId: string): Promise<PerformanceMetrics | null> {
    return this.performanceMetrics.get(versionId) || null;
  }

  /**
   * Get all refinements for a version
   */
  async getVersionRefinements(versionId: string): Promise<Refinement[]> {
    return Array.from(this.refinements.values())
      .filter(r => r.draftVersionId === versionId);
  }

  /**
   * Get all changes for a version
   */
  async getVersionChanges(versionId: string): Promise<Change[]> {
    return Array.from(this.changes.values())
      .filter(c => c.versionId === versionId);
  }

  /**
   * Archive old versions based on retention policy
   */
  async archiveOldVersions(): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - VERSION_CONTROL_CONFIG.retentionPeriod);

    for (const version of this.versions.values()) {
      const versionDate = new Date(version.createdAt);
      if (versionDate < cutoffDate && !version.isFinal) {
        version.versionTag = 'Archived';
        this.versions.set(version.id, version);
      }
    }
  }
}
