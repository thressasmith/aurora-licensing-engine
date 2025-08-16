import React, { useState, useEffect, useRef } from 'react';
import { 
  Comment, 
  UserRole, 
  UserAvatar,
  NOTIFICATION_TEMPLATES 
} from '../types/collaboration';

interface CommentSystemProps {
  draftVersionId: string;
  currentUserId: string;
  currentUserRole: UserRole;
  comments: Comment[];
  onAddComment: (content: string, positionData: Comment['positionData'], parentCommentId?: string, mentionedUsers?: string[]) => Promise<void>;
  onResolveComment: (commentId: string) => Promise<void>;
  onReplyToComment: (commentId: string, content: string, mentionedUsers?: string[]) => Promise<void>;
  availableUsers: Array<{ id: string; name: string; role: UserRole }>;
}

interface CommentItemProps {
  comment: Comment;
  currentUserId: string;
  currentUserRole: UserRole;
  onReply: (commentId: string, content: string, mentionedUsers?: string[]) => Promise<void>;
  onResolve: (commentId: string) => Promise<void>;
  availableUsers: Array<{ id: string; name: string; role: UserRole }>;
  level?: number;
}

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  currentUserId,
  currentUserRole,
  onReply,
  onResolve,
  availableUsers,
  level = 0
}) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [showMentionPicker, setShowMentionPicker] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [filteredUsers, setFilteredUsers] = useState(availableUsers);
  const mentionInputRef = useRef<HTMLInputElement>(null);

  const canResolve = currentUserRole === 'admin' || currentUserRole === 'editor';
  const isOwnComment = comment.userId === currentUserId;
  const hasReplies = comment.replies && comment.replies.length > 0;

  const handleReply = async () => {
    if (replyContent.trim()) {
      await onReply(comment.id, replyContent, selectedUsers);
      setReplyContent('');
      setSelectedUsers([]);
      setIsReplying(false);
    }
  };

  const handleMentionInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setReplyContent(value);

    // Check for @ mentions
    const mentionMatch = value.match(/@(\w*)$/);
    if (mentionMatch) {
      setShowMentionPicker(true);
      const searchTerm = mentionMatch[1].toLowerCase();
      const filtered = availableUsers.filter(user => 
        user.name.toLowerCase().includes(searchTerm) &&
        !selectedUsers.includes(user.id)
      );
      setFilteredUsers(filtered);
    } else {
      setShowMentionPicker(false);
    }
  };

  const selectUser = (userId: string, userName: string) => {
    setSelectedUsers(prev => [...prev, userId]);
    const mentionMatch = replyContent.match(/@(\w*)$/);
    if (mentionMatch) {
      const newContent = replyContent.replace(/@(\w*)$/, `@${userName} `);
      setReplyContent(newContent);
    }
    setShowMentionPicker(false);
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

  return (
    <div className={`border-l-2 pl-4 ${level > 0 ? 'ml-4' : ''}`} style={{ borderColor: comment.userInfo.color }}>
      <div className="bg-white rounded-lg border border-gray-200 p-3 mb-3">
        {/* Comment Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <UserAvatar
              userId={comment.userId}
              name={comment.userInfo.name}
              avatar={comment.userInfo.avatar}
              size="sm"
            />
            <div>
              <span className="text-sm font-medium text-gray-900">
                {comment.userInfo.name}
              </span>
              <span className="text-xs text-gray-500 ml-2">
                {formatTimestamp(comment.createdAt)}
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {comment.isResolved && (
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                Resolved
              </span>
            )}
            {comment.status === 'archived' && (
              <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
                Archived
              </span>
            )}
          </div>
        </div>

        {/* Comment Content */}
        <div className="text-sm text-gray-700 mb-3">
          {comment.content}
        </div>

        {/* Position Data (if available) */}
        {comment.positionData && (
          <div className="text-xs text-gray-500 mb-3 p-2 bg-gray-50 rounded">
            <span className="font-medium">Location:</span> Slide {comment.positionData.slideIndex}
            {comment.positionData.elementId && (
              <span> • Element: {comment.positionData.elementId}</span>
            )}
          </div>
        )}

        {/* Comment Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsReplying(!isReplying)}
              className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
            >
              Reply
            </button>
            
            {canResolve && !comment.isResolved && (
              <button
                onClick={() => onResolve(comment.id)}
                className="text-xs text-green-600 hover:text-green-800 hover:underline"
              >
                Resolve
              </button>
            )}
          </div>

          {/* Mentioned Users */}
          {comment.mentionedUsers.length > 0 && (
            <div className="text-xs text-gray-500">
              <span>Mentioned: </span>
              {comment.mentionedUsers.map((userId, index) => {
                const user = availableUsers.find(u => u.id === userId);
                return (
                  <span key={userId}>
                    {user?.name || userId}
                    {index < comment.mentionedUsers.length - 1 ? ', ' : ''}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Reply Form */}
        {isReplying && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <div className="relative">
              <textarea
                ref={mentionInputRef}
                value={replyContent}
                onChange={handleMentionInput}
                placeholder="Write a reply... Use @ to mention users"
                className="w-full p-2 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
              
              {/* Mention Picker */}
              {showMentionPicker && (
                <div className="absolute bottom-full left-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto z-50">
                  {filteredUsers.map(user => (
                    <button
                      key={user.id}
                      onClick={() => selectUser(user.id, user.name)}
                      className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <UserAvatar
                        userId={user.id}
                        name={user.name}
                        size="sm"
                      />
                      <span className="text-sm">{user.name}</span>
                      <span className="text-xs text-gray-500">({user.role})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Users */}
            {selectedUsers.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {selectedUsers.map(userId => {
                  const user = availableUsers.find(u => u.id === userId);
                  return (
                    <span
                      key={userId}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                    >
                      @{user?.name || userId}
                      <button
                        onClick={() => setSelectedUsers(prev => prev.filter(id => id !== userId))}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            )}

            <div className="mt-2 flex items-center justify-end space-x-2">
              <button
                onClick={() => {
                  setIsReplying(false);
                  setReplyContent('');
                  setSelectedUsers([]);
                }}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleReply}
                disabled={!replyContent.trim()}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Reply
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Replies */}
      {hasReplies && (
        <div className="space-y-2">
          {comment.replies?.map((reply: Comment) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              currentUserRole={currentUserRole}
              onReply={onReply}
              onResolve={onResolve}
              availableUsers={availableUsers}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const CommentSystem: React.FC<CommentSystemProps> = ({
  draftVersionId,
  currentUserId,
  currentUserRole,
  comments,
  onAddComment,
  onResolveComment,
  onReplyToComment,
  availableUsers
}) => {
  const [newComment, setNewComment] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [showMentionPicker, setShowMentionPicker] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [filteredUsers, setFilteredUsers] = useState(availableUsers);
  const [commentFilter, setCommentFilter] = useState<'all' | 'active' | 'resolved'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'mentions'>('newest');
  const commentInputRef = useRef<HTMLTextAreaElement>(null);

  // Filter and sort comments
  const filteredComments = comments
    .filter(comment => {
      if (commentFilter === 'active') return !comment.isResolved;
      if (commentFilter === 'resolved') return comment.isResolved;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (sortBy === 'oldest') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortBy === 'mentions') {
        return b.mentionedUsers.length - a.mentionedUsers.length;
      }
      return 0;
    });

  // Handle text selection for commenting
  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim()) {
        setSelectedText(selection.toString());
      } else {
        setSelectedText('');
      }
    };

    document.addEventListener('selectionchange', handleSelection);
    return () => document.removeEventListener('selectionchange', handleSelection);
  }, []);

  // Handle mention input
  const handleCommentInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNewComment(value);

    // Check for @ mentions
    const mentionMatch = value.match(/@(\w*)$/);
    if (mentionMatch) {
      setShowMentionPicker(true);
      const searchTerm = mentionMatch[1].toLowerCase();
      const filtered = availableUsers.filter(user => 
        user.name.toLowerCase().includes(searchTerm) &&
        !selectedUsers.includes(user.id)
      );
      setFilteredUsers(filtered);
    } else {
      setShowMentionPicker(false);
    }
  };

  const selectUser = (userId: string, userName: string) => {
    setSelectedUsers(prev => [...prev, userId]);
    const mentionMatch = newComment.match(/@(\w*)$/);
    if (mentionMatch) {
      const newContent = newComment.replace(/@(\w*)$/, `@${userName} `);
      setNewComment(newContent);
    }
    setShowMentionPicker(false);
  };

  const handleAddComment = async () => {
    if (newComment.trim()) {
      // Create position data based on selection or current view
      const positionData: Comment['positionData'] = {
        slideIndex: 0, // In real app, get current slide
        elementId: selectedText ? 'text_selection' : undefined,
        startOffset: 0,
        endOffset: selectedText.length,
        coordinates: {
          x: 0,
          y: 0,
          width: 0,
          height: 0
        }
      };

      await onAddComment(newComment, positionData, undefined, selectedUsers);
      setNewComment('');
      setSelectedUsers([]);
      setSelectedText('');
    }
  };

  const stats = {
    total: comments.length,
    active: comments.filter(c => !c.isResolved).length,
    resolved: comments.filter(c => c.isResolved).length,
    mentions: comments.filter(c => c.mentionedUsers.length > 0).length
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Comments & Feedback</h3>
        
        {/* Stats */}
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <span>{stats.total} total</span>
          <span className="text-green-600">{stats.active} active</span>
          <span className="text-blue-600">{stats.resolved} resolved</span>
          <span className="text-purple-600">{stats.mentions} mentions</span>
        </div>
      </div>

      {/* Filters and Sort */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <select
            value={commentFilter}
            onChange={(e) => setCommentFilter(e.target.value as any)}
            className="px-3 py-1 text-sm border border-gray-300 rounded-md"
          >
            <option value="all">All Comments</option>
            <option value="active">Active Only</option>
            <option value="resolved">Resolved Only</option>
          </select>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-1 text-sm border border-gray-300 rounded-md"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="mentions">Most Mentions</option>
        </select>
      </div>

      {/* New Comment Form */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="relative">
          <textarea
            ref={commentInputRef}
            value={newComment}
            onChange={handleCommentInput}
            placeholder="Add a comment... Use @ to mention users, or select text to comment on specific content"
            className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={4}
          />
          
          {/* Mention Picker */}
          {showMentionPicker && (
            <div className="absolute bottom-full left-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto z-50">
              {filteredUsers.map(user => (
                <button
                  key={user.id}
                  onClick={() => selectUser(user.id, user.name)}
                  className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center space-x-2"
                >
                  <UserAvatar
                    userId={user.id}
                    name={user.name}
                    size="sm"
                  />
                  <span className="text-sm">{user.name}</span>
                  <span className="text-xs text-gray-500">({user.role})</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected Text Preview */}
        {selectedText && (
          <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
            <span className="font-medium">Commenting on:</span> "{selectedText}"
          </div>
        )}

        {/* Selected Users */}
        {selectedUsers.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {selectedUsers.map(userId => {
              const user = availableUsers.find(u => u.id === userId);
              return (
                <span
                  key={userId}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                >
                  @{user?.name || userId}
                  <button
                    onClick={() => setSelectedUsers(prev => prev.filter(id => id !== userId))}
                    className="ml-1 text-blue-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between">
          <div className="text-xs text-gray-500">
            {selectedUsers.length > 0 && (
              <span>Will notify {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''}</span>
            )}
          </div>
          
          <button
            onClick={handleAddComment}
            disabled={!newComment.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Add Comment
          </button>
        </div>
      </div>

      {/* Comments List */}
      <div className="space-y-4">
        {filteredComments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {commentFilter === 'all' ? 'No comments yet' : `No ${commentFilter} comments`}
          </div>
        ) : (
          filteredComments.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUserId={currentUserId}
              currentUserRole={currentUserRole}
              onReply={onReplyToComment}
              onResolve={onResolveComment}
              availableUsers={availableUsers}
            />
          ))
        )}
      </div>
    </div>
  );
};
