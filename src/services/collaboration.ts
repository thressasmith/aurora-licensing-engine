import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';
import {
  UserRole,
  Permission,
  UserRoleConfig,
  CursorPosition,
  ActiveSession,
  Comment,
  WorkflowGate,
  ApprovalWorkflow,
  SectionLock,
  Notification,
  CollaborationEvent,
  PresenceUpdate,
  Conflict,
  DEFAULT_ROLE_PERMISSIONS,
  WORKFLOW_GATES,
  COLLABORATION_CONFIG,
  USER_COLORS,
  NOTIFICATION_TEMPLATES
} from '../types/collaboration';

export class CollaborationService extends EventEmitter {
  private activeSessions: Map<string, ActiveSession> = new Map();
  private userRoles: Map<string, UserRoleConfig> = new Map();
  private comments: Map<string, Comment> = new Map();
  private workflows: Map<string, ApprovalWorkflow> = new Map();
  private locks: Map<string, SectionLock> = new Map();
  private notifications: Map<string, Notification> = new Map();
  private conflicts: Map<string, Conflict> = new Map();
  
  private websocket: WebSocket | null = null;
  private reconnectAttempts = 0;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private sessionCleanupInterval: NodeJS.Timeout | null = null;
  private rateLimiters: Map<string, { count: number; resetTime: number }> = new Map();

  constructor() {
    super();
    this.initializeSessionCleanup();
  }

  /**
   * Initialize WebSocket connection for real-time collaboration
   */
  async initializeWebSocket(url: string, authToken: string): Promise<void> {
    try {
      this.websocket = new WebSocket(`${url}?token=${authToken}`);
      
      this.websocket.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        this.emit('connected');
      };

      this.websocket.onmessage = (event) => {
        this.handleWebSocketMessage(event.data);
      };

      this.websocket.onclose = () => {
        console.log('WebSocket disconnected');
        this.stopHeartbeat();
        this.emit('disconnected');
        this.scheduleReconnect();
      };

      this.websocket.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.emit('error', error);
      };

    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
      throw error;
    }
  }

  /**
   * Join a draft collaboration session
   */
  async joinSession(
    userId: string,
    draftId: string,
    userInfo: { name: string; avatar?: string; role: UserRole }
  ): Promise<ActiveSession> {
    // Check rate limiting
    if (!this.checkRateLimit(`join_${userId}`, 5, 60000)) {
      throw new Error('Rate limit exceeded for session joins');
    }

    // Clean up existing sessions for this user
    await this.leaveAllSessions(userId);

    // Create new session
    const session: ActiveSession = {
      id: uuidv4(),
      userId,
      draftId,
      lastActivity: new Date().toISOString(),
      sessionData: {},
      userInfo: {
        ...userInfo,
        color: this.getUserColor(userId),
        isTyping: false
      }
    };

    this.activeSessions.set(session.id, session);

    // Send presence update
    await this.sendPresenceUpdate({
      userId,
      draftId,
      status: 'editing',
      lastSeen: new Date().toISOString()
    });

    // Emit session joined event
    this.emit('sessionJoined', session);

    return session;
  }

  /**
   * Leave a collaboration session
   */
  async leaveSession(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (!session) return;

    // Send presence update
    await this.sendPresenceUpdate({
      userId: session.userId,
      draftId: session.draftId,
      status: 'offline',
      lastSeen: new Date().toISOString()
    });

    // Remove session
    this.activeSessions.delete(sessionId);

    // Emit session left event
    this.emit('sessionLeft', session);
  }

  /**
   * Leave all sessions for a user
   */
  async leaveAllSessions(userId: string): Promise<void> {
    const userSessions = Array.from(this.activeSessions.values())
      .filter(s => s.userId === userId);

    for (const session of userSessions) {
      await this.leaveSession(session.id);
    }
  }

  /**
   * Update cursor position for real-time tracking
   */
  async updateCursorPosition(
    sessionId: string,
    position: CursorPosition
  ): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (!session) return;

    // Check rate limiting
    if (!this.checkRateLimit(`cursor_${sessionId}`, COLLABORATION_CONFIG.rateLimiting.cursorUpdatesPerSecond, 1000)) {
      return; // Silently ignore rate-limited updates
    }

    // Update session
    session.cursorPosition = position;
    session.lastActivity = new Date().toISOString();
    this.activeSessions.set(sessionId, session);

    // Send cursor update event
    await this.sendCollaborationEvent({
      id: uuidv4(),
      type: 'cursor_move',
      userId: session.userId,
      draftId: session.draftId,
      timestamp: new Date().toISOString(),
      data: { position },
      sessionId
    });
  }

  /**
   * Add a comment to a draft
   */
  async addComment(
    draftVersionId: string,
    userId: string,
    content: string,
    positionData: Comment['positionData'],
    parentCommentId?: string,
    mentionedUsers: string[] = []
  ): Promise<Comment> {
    // Check rate limiting
    if (!this.checkRateLimit(`comment_${userId}`, COLLABORATION_CONFIG.rateLimiting.commentsPerMinute, 60000)) {
      throw new Error('Rate limit exceeded for comments');
    }

    // Get user role and permissions
    const userRole = await this.getUserRole(userId);
    if (!userRole.permissions.canComment) {
      throw new Error('User does not have permission to comment');
    }

    const comment: Comment = {
      id: uuidv4(),
      draftVersionId,
      userId,
      parentCommentId,
      content,
      positionData,
      isResolved: false,
      mentionedUsers,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userInfo: {
        name: userRole.userId, // In real app, get actual user name
        avatar: undefined,
        role: userRole.roleType
      },
      status: 'active'
    };

    this.comments.set(comment.id, comment);

    // Send comment added event
    await this.sendCollaborationEvent({
      id: uuidv4(),
      type: 'comment_added',
      userId,
      draftId: comment.draftVersionId,
      timestamp: new Date().toISOString(),
      data: { commentId: comment.id },
      sessionId: uuidv4()
    });

    // Send notifications for mentions
    if (mentionedUsers.length > 0) {
      await this.sendMentionNotifications(comment, mentionedUsers);
    }

    // Emit comment added event
    this.emit('commentAdded', comment);

    return comment;
  }

  /**
   * Resolve a comment thread
   */
  async resolveComment(commentId: string, userId: string): Promise<Comment> {
    const comment = this.comments.get(commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }

    // Get user role and permissions
    const userRole = await this.getUserRole(userId);
    if (!userRole.permissions.canEdit) {
      throw new Error('User does not have permission to resolve comments');
    }

    comment.isResolved = true;
    comment.status = 'resolved';
    comment.updatedAt = new Date().toISOString();
    this.comments.set(commentId, comment);

    // Send comment resolved event
    await this.sendCollaborationEvent({
      id: uuidv4(),
      type: 'comment_resolved',
      userId,
      draftId: comment.draftVersionId,
      timestamp: new Date().toISOString(),
      data: { commentId },
      sessionId: uuidv4()
    });

    // Emit comment resolved event
    this.emit('commentResolved', comment);

    return comment;
  }

  /**
   * Request approval for a draft version
   */
  async requestApproval(
    draftVersionId: string,
    requestedBy: string,
    dueDate?: string,
    priority: 'low' | 'medium' | 'high' | 'urgent' = 'medium'
  ): Promise<ApprovalWorkflow> {
    // Get user role and permissions
    const userRole = await this.getUserRole(requestedBy);
    if (!userRole.permissions.canCreateVersions) {
      throw new Error('User does not have permission to request approval');
    }

    // Check rate limiting
    if (!this.checkRateLimit(`approval_${requestedBy}`, COLLABORATION_CONFIG.rateLimiting.approvalRequestsPerHour, 3600000)) {
      throw new Error('Rate limit exceeded for approval requests');
    }

    // Create workflow gates
    const workflowGates: WorkflowGate[] = Object.entries(WORKFLOW_GATES).map(([key, gate]) => ({
      id: uuidv4(),
      ...gate,
      status: 'pending'
    }));

    const workflow: ApprovalWorkflow = {
      id: uuidv4(),
      draftVersionId,
      requestedBy,
      workflowGates,
      approvalStatus: 'pending',
      createdAt: new Date().toISOString(),
      dueDate,
      priority
    };

    this.workflows.set(workflow.id, workflow);

    // Send approval requested event
    await this.sendCollaborationEvent({
      id: uuidv4(),
      type: 'approval_requested',
      userId: requestedBy,
      draftId: draftVersionId,
      timestamp: new Date().toISOString(),
      data: { workflowId: workflow.id },
      sessionId: uuidv4()
    });

    // Send notifications to admins
    await this.sendApprovalRequestNotifications(workflow);

    // Emit approval requested event
    this.emit('approvalRequested', workflow);

    return workflow;
  }

  /**
   * Approve or reject a workflow
   */
  async processApproval(
    workflowId: string,
    approvedBy: string,
    status: 'approved' | 'rejected' | 'needs_changes',
    notes?: string
  ): Promise<ApprovalWorkflow> {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error('Workflow not found');
    }

    // Get user role and permissions
    const userRole = await this.getUserRole(approvedBy);
    if (!userRole.permissions.canApprove) {
      throw new Error('User does not have permission to approve workflows');
    }

    // Update workflow
    workflow.approvalStatus = status;
    workflow.approvedBy = approvedBy;
    workflow.approvalNotes = notes;
    workflow.approvedAt = new Date().toISOString();

    if (status === 'approved') {
      // Create digital signature
      workflow.digitalSignature = {
        userId: approvedBy,
        timestamp: new Date().toISOString(),
        signature: this.generateDigitalSignature(workflowId, approvedBy),
        ipAddress: '127.0.0.1' // In real app, get actual IP
      };
    }

    this.workflows.set(workflowId, workflow);

    // Send approval event
    await this.sendCollaborationEvent({
      id: uuidv4(),
      type: 'approval_granted',
      userId: approvedBy,
      draftId: workflow.draftVersionId,
      timestamp: new Date().toISOString(),
      data: { workflowId, status },
      sessionId: uuidv4()
    });

    // Send notification to requester
    await this.sendApprovalNotification(workflow, status);

    // Emit approval processed event
    this.emit('approvalProcessed', workflow);

    return workflow;
  }

  /**
   * Lock a section of a draft
   */
  async lockSection(
    draftVersionId: string,
    sectionIdentifier: string,
    lockedBy: string,
    lockReason: string,
    lockType: 'permanent' | 'temporary' | 'inherited' = 'permanent',
    expiresAt?: string
  ): Promise<SectionLock> {
    // Get user role and permissions
    const userRole = await this.getUserRole(lockedBy);
    if (!userRole.permissions.canLock) {
      throw new Error('User does not have permission to lock sections');
    }

    // Check rate limiting
    if (!this.checkRateLimit(`lock_${lockedBy}`, COLLABORATION_CONFIG.rateLimiting.lockRequestsPerHour, 3600000)) {
      throw new Error('Rate limit exceeded for lock requests');
    }

    const lock: SectionLock = {
      id: uuidv4(),
      draftVersionId,
      sectionIdentifier,
      lockedBy,
      lockReason,
      lockedAt: new Date().toISOString(),
      expiresAt,
      lockType,
      canRequestOverride: true,
      overrideRequests: []
    };

    this.locks.set(lock.id, lock);

    // Send lock applied event
    await this.sendCollaborationEvent({
      id: uuidv4(),
      type: 'lock_applied',
      userId: lockedBy,
      draftId: draftVersionId,
      timestamp: new Date().toISOString(),
      data: { lockId: lock.id, sectionIdentifier },
      sessionId: uuidv4()
    });

    // Send notification about lock
    await this.sendLockNotification(lock);

    // Emit lock applied event
    this.emit('lockApplied', lock);

    return lock;
  }

  /**
   * Request to override a lock
   */
  async requestLockOverride(
    lockId: string,
    userId: string,
    reason: string
  ): Promise<SectionLock> {
    const lock = this.locks.get(lockId);
    if (!lock) {
      throw new Error('Lock not found');
    }

    if (!lock.canRequestOverride) {
      throw new Error('Lock override requests are not allowed for this section');
    }

    // Add override request
    lock.overrideRequests.push({
      userId,
      reason,
      requestedAt: new Date().toISOString(),
      status: 'pending'
    });

    this.locks.set(lockId, lock);

    // Send notification to lock owner
    await this.sendLockOverrideRequestNotification(lock, userId, reason);

    // Emit lock override requested event
    this.emit('lockOverrideRequested', { lock, userId, reason });

    return lock;
  }

  /**
   * Get user role and permissions
   */
  async getUserRole(userId: string): Promise<UserRoleConfig> {
    let userRole = this.userRoles.get(userId);
    
    if (!userRole) {
      // Create default role (in real app, fetch from database)
      userRole = {
        id: uuidv4(),
        userId,
        tenantId: uuidv4(), // In real app, get actual tenant ID
        roleType: 'commenter', // Default role
        permissions: DEFAULT_ROLE_PERMISSIONS.commenter,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.userRoles.set(userId, userRole);
    }

    return userRole;
  }

  /**
   * Check if user has specific permission
   */
  async hasPermission(userId: string, permission: keyof Permission): Promise<boolean> {
    const userRole = await this.getUserRole(userId);
    return userRole.permissions[permission];
  }

  /**
   * Get active sessions for a draft
   */
  getActiveSessions(draftId: string): ActiveSession[] {
    return Array.from(this.activeSessions.values())
      .filter(s => s.draftId === draftId);
  }

  /**
   * Get comments for a draft version
   */
  getComments(draftVersionId: string): Comment[] {
    return Array.from(this.comments.values())
      .filter(c => c.draftVersionId === draftVersionId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  /**
   * Get workflow for a draft version
   */
  getWorkflow(draftVersionId: string): ApprovalWorkflow | null {
    return Array.from(this.workflows.values())
      .find(w => w.draftVersionId === draftVersionId) || null;
  }

  /**
   * Get locks for a draft version
   */
  getLocks(draftVersionId: string): SectionLock[] {
    return Array.from(this.locks.values())
      .filter(l => l.draftVersionId === draftVersionId);
  }

  /**
   * Get notifications for a user
   */
  getUserNotifications(userId: string): Notification[] {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  /**
   * Mark notification as read
   */
  async markNotificationAsRead(notificationId: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.isRead = true;
      notification.readAt = new Date().toISOString();
      this.notifications.set(notificationId, notification);
    }
  }

  /**
   * Private helper methods
   */
  private getUserColor(userId: string): string {
    // Simple hash-based color assignment
    const hash = userId.split('').reduce((a, b) => {
      a = ((a << 5) - a + b.charCodeAt(0)) & 0xffffffff;
      return a;
    }, 0);
    return USER_COLORS[Math.abs(hash) % USER_COLORS.length];
  }

  private checkRateLimit(key: string, maxCount: number, windowMs: number): boolean {
    const now = Date.now();
    const limiter = this.rateLimiters.get(key);

    if (!limiter || now > limiter.resetTime) {
      this.rateLimiters.set(key, {
        count: 1,
        resetTime: now + windowMs
      });
      return true;
    }

    if (limiter.count >= maxCount) {
      return false;
    }

    limiter.count++;
    return true;
  }

  private async sendWebSocketMessage(message: any): Promise<void> {
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify(message));
    }
  }

  private async sendPresenceUpdate(update: PresenceUpdate): Promise<void> {
    await this.sendWebSocketMessage({
      type: 'presence_update',
      data: update
    });
  }

  private async sendCollaborationEvent(event: CollaborationEvent): Promise<void> {
    await this.sendWebSocketMessage({
      type: 'collaboration_event',
      data: event
    });
  }

  private async sendMentionNotifications(comment: Comment, mentionedUsers: string[]): Promise<void> {
    for (const userId of mentionedUsers) {
      const notification: Notification = {
        id: uuidv4(),
        userId,
        notificationType: 'mention',
        title: NOTIFICATION_TEMPLATES.mention.title,
        content: NOTIFICATION_TEMPLATES.mention.content
          .replace('{userName}', comment.userInfo.name)
          .replace('{draftName}', comment.draftVersionId), // In real app, get actual draft name
        relatedEntityId: comment.id,
        sentVia: ['in_app', 'email'],
        createdAt: new Date().toISOString()
      };

      this.notifications.set(notification.id, notification);
      this.emit('notificationCreated', notification);
    }
  }

  private async sendApprovalRequestNotifications(workflow: ApprovalWorkflow): Promise<void> {
    // Get all admin users (in real app, query database)
    const adminUsers = Array.from(this.userRoles.values())
      .filter(r => r.roleType === 'admin')
      .map(r => r.userId);

    for (const userId of adminUsers) {
      const notification: Notification = {
        id: uuidv4(),
        userId,
        notificationType: 'approval_request',
        title: NOTIFICATION_TEMPLATES.approval_request.title,
        content: NOTIFICATION_TEMPLATES.approval_request.content
          .replace('{userName}', workflow.requestedBy)
          .replace('{draftName}', workflow.draftVersionId),
        relatedEntityId: workflow.id,
        sentVia: ['in_app', 'email'],
        createdAt: new Date().toISOString()
      };

      this.notifications.set(notification.id, notification);
      this.emit('notificationCreated', notification);
    }
  }

  private async sendApprovalNotification(workflow: ApprovalWorkflow, status: string): Promise<void> {
    const notification: Notification = {
      id: uuidv4(),
      userId: workflow.requestedBy,
      notificationType: 'approval_granted',
      title: NOTIFICATION_TEMPLATES.approval_granted.title,
      content: NOTIFICATION_TEMPLATES.approval_granted.content
        .replace('{draftName}', workflow.draftVersionId)
        .replace('{userName}', workflow.approvedBy || 'Admin'),
      relatedEntityId: workflow.id,
      sentVia: ['in_app', 'email'],
      createdAt: new Date().toISOString()
    };

    this.notifications.set(notification.id, notification);
    this.emit('notificationCreated', notification);
  }

  private async sendLockNotification(lock: SectionLock): Promise<void> {
    // Get all users with access to this draft (in real app, query database)
    const draftUsers = Array.from(this.activeSessions.values())
      .filter(s => s.draftId === lock.draftVersionId)
      .map(s => s.userId);

    for (const userId of draftUsers) {
      if (userId === lock.lockedBy) continue; // Don't notify the lock owner

      const notification: Notification = {
        id: uuidv4(),
        userId,
        notificationType: 'lock_applied',
        title: NOTIFICATION_TEMPLATES.lock_applied.title,
        content: NOTIFICATION_TEMPLATES.lock_applied.content
          .replace('{userName}', lock.lockedBy)
          .replace('{draftName}', lock.draftVersionId),
        relatedEntityId: lock.id,
        sentVia: ['in_app'],
        createdAt: new Date().toISOString()
      };

      this.notifications.set(notification.id, notification);
      this.emit('notificationCreated', notification);
    }
  }

  private async sendLockOverrideRequestNotification(lock: SectionLock, requesterId: string, reason: string): Promise<void> {
    const notification: Notification = {
      id: uuidv4(),
      userId: lock.lockedBy,
      notificationType: 'lock_override_request',
      title: NOTIFICATION_TEMPLATES.lock_override_request.title,
      content: NOTIFICATION_TEMPLATES.lock_override_request.content
        .replace('{userName}', requesterId)
        .replace('{draftName}', lock.draftVersionId),
      relatedEntityId: lock.id,
      sentVia: ['in_app', 'email'],
      createdAt: new Date().toISOString()
    };

    this.notifications.set(notification.id, notification);
    this.emit('notificationCreated', notification);
  }

  private generateDigitalSignature(workflowId: string, userId: string): string {
    // Simple signature generation (in real app, use proper cryptographic signing)
    const data = `${workflowId}:${userId}:${Date.now()}`;
    return btoa(data).replace(/[^a-zA-Z0-9]/g, '');
  }

  private handleWebSocketMessage(data: string): void {
    try {
      const message = JSON.parse(data);
      
      switch (message.type) {
        case 'presence_update':
          this.emit('presenceUpdated', message.data);
          break;
        case 'collaboration_event':
          this.emit('collaborationEvent', message.data);
          break;
        case 'notification':
          this.emit('notificationReceived', message.data);
          break;
        default:
          console.log('Unknown WebSocket message type:', message.type);
      }
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
        this.websocket.send(JSON.stringify({ type: 'heartbeat' }));
      }
    }, COLLABORATION_CONFIG.websocket.heartbeatIntervalMs);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts < COLLABORATION_CONFIG.websocket.reconnectAttempts) {
      setTimeout(() => {
        this.reconnectAttempts++;
        // In real app, implement reconnection logic
        console.log(`Reconnection attempt ${this.reconnectAttempts}`);
      }, COLLABORATION_CONFIG.websocket.reconnectDelayMs);
    }
  }

  private initializeSessionCleanup(): void {
    this.sessionCleanupInterval = setInterval(() => {
      const now = Date.now();
      const cutoff = now - COLLABORATION_CONFIG.session.maxInactiveTimeMs;

      for (const [sessionId, session] of this.activeSessions.entries()) {
        const lastActivity = new Date(session.lastActivity).getTime();
        if (lastActivity < cutoff) {
          this.leaveSession(sessionId);
        }
      }
    }, COLLABORATION_CONFIG.session.cleanupIntervalMs);
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    if (this.sessionCleanupInterval) {
      clearInterval(this.sessionCleanupInterval);
      this.sessionCleanupInterval = null;
    }

    this.activeSessions.clear();
    this.userRoles.clear();
    this.comments.clear();
    this.workflows.clear();
    this.locks.clear();
    this.notifications.clear();
    this.conflicts.clear();
    this.rateLimiters.clear();

    this.removeAllListeners();
  }
}
