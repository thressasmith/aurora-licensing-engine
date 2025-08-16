import React, { useState } from 'react';
import { MessageSquare, Heart, Share2, MoreHorizontal, Send, Image, Smile, Hash } from 'lucide-react';

interface CommunityFeedProps {
  participantId: string;
}

interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  type: 'update' | 'question' | 'celebration' | 'resource';
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
  isAnonymous: boolean;
  isLiked: boolean;
}

interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
  likes: number;
  isLiked: boolean;
}

const CommunityFeed: React.FC<CommunityFeedProps> = ({ participantId }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostType, setNewPostType] = useState<'update' | 'question' | 'celebration' | 'resource'>('update');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showComments, setShowComments] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  // Mock data - replace with API calls
  const mockPosts: Post[] = [
    {
      id: '1',
      authorId: 'user1',
      authorName: 'Alex Chen',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      content: 'Just completed Day 3 of the Fast Track program! The one-pager generation was incredible - the AI suggestions really helped me refine my value proposition. Anyone else working on their one-pager today?',
      type: 'celebration',
      tags: ['fast-track', 'day-3', 'one-pager', 'ai-tools'],
      likes: 12,
      comments: 5,
      shares: 2,
      createdAt: '2 hours ago',
      isAnonymous: false,
      isLiked: true
    },
    {
      id: '2',
      authorId: 'user2',
      authorName: 'Sarah Williams',
      authorAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      content: 'Question for the VIP program participants: How are you structuring your weekly coaching sessions? I want to make sure I\'m getting the most value from my time with my coach.',
      type: 'question',
      tags: ['vip-program', 'coaching', 'strategy', 'weekly-planning'],
      likes: 8,
      comments: 12,
      shares: 1,
      createdAt: '4 hours ago',
      isAnonymous: false,
      isLiked: false
    },
    {
      id: '3',
      authorId: 'user3',
      authorName: 'Anonymous',
      authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      content: 'Struggling with pricing strategy for my licensing offer. I\'m in the healthcare compliance space and finding it hard to benchmark against competitors. Any tips from others in similar industries?',
      type: 'question',
      tags: ['pricing', 'healthcare', 'compliance', 'benchmarking'],
      likes: 15,
      comments: 8,
      shares: 3,
      createdAt: '6 hours ago',
      isAnonymous: true,
      isLiked: false
    },
    {
      id: '4',
      authorId: 'user4',
      authorName: 'Mike Rodriguez',
      authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
      content: 'Found an amazing resource today - a comprehensive guide to B2B licensing contracts. Sharing the link in case it helps others: [link to resource]. This should be especially useful for Week 2 content development!',
      type: 'resource',
      tags: ['resources', 'b2b-licensing', 'contracts', 'week-2', 'content-development'],
      likes: 22,
      comments: 6,
      shares: 8,
      createdAt: '1 day ago',
      isAnonymous: false,
      isLiked: true
    }
  ];

  const mockComments: Comment[] = [
    {
      id: '1',
      authorId: 'user5',
      authorName: 'Jennifer Lee',
      authorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      content: 'Congratulations Alex! I\'m also on Day 3 and the AI suggestions are game-changing. What industry are you targeting?',
      createdAt: '1 hour ago',
      likes: 3,
      isLiked: false
    },
    {
      id: '2',
      authorId: 'user6',
      authorName: 'David Kim',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      content: 'Great question Sarah! I structure mine with specific goals for each session and always come prepared with questions. My coach appreciates the focus.',
      createdAt: '3 hours ago',
      likes: 5,
      isLiked: true
    }
  ];

  const availableTags = [
    'fast-track', 'vip-program', 'day-1', 'day-2', 'day-3', 'day-4', 'day-5',
    'week-1', 'week-2', 'week-3', 'week-4', 'pricing', 'strategy', 'coaching',
    'one-pager', 'presentation', 'pitch-practice', 'ai-tools', 'resources',
    'healthcare', 'compliance', 'b2b-licensing', 'enterprise', 'startup'
  ];

  const postTypes = [
    { id: 'update', label: 'Update', icon: '📝', color: 'bg-blue-100 text-blue-800' },
    { id: 'question', label: 'Question', icon: '❓', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'celebration', label: 'Celebration', icon: '🎉', color: 'bg-green-100 text-green-800' },
    { id: 'resource', label: 'Resource', icon: '📚', color: 'bg-purple-100 text-purple-800' }
  ];

  const handleCreatePost = () => {
    if (!newPostContent.trim()) return;

    const newPost: Post = {
      id: Date.now().toString(),
      authorId: participantId,
      authorName: isAnonymous ? 'Anonymous' : 'You',
      authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      content: newPostContent,
      type: newPostType,
      tags: selectedTags,
      likes: 0,
      comments: 0,
      shares: 0,
      createdAt: 'Just now',
      isAnonymous,
      isLiked: false
    };

    setPosts([newPost, ...posts]);
    setNewPostContent('');
    setSelectedTags([]);
    setIsAnonymous(false);
    setNewPostType('update');
  };

  const handleLikePost = (postId: string) => {
    setPosts(posts.map(post =>
      post.id === postId
        ? { ...post, likes: post.isLiked ? post.likes - 1 : post.likes + 1, isLiked: !post.isLiked }
        : post
    ));
  };

  const handleAddComment = (postId: string) => {
    if (!newComment.trim()) return;

    // In a real app, this would be an API call
    console.log(`Adding comment to post ${postId}: ${newComment}`);
    setNewComment('');
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const filteredPosts = filterType === 'all' 
    ? mockPosts 
    : mockPosts.filter(post => post.type === filterType);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">Community Feed</h3>
        <div className="flex items-center space-x-2">
          <Hash className="w-5 h-5 text-blue-600" />
          <span className="text-sm text-blue-600 font-medium">#AuroraBootcamp</span>
        </div>
      </div>

      {/* Create Post */}
      <div className="border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-start space-x-3 mb-4">
          <img
            src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
            alt="Your avatar"
            className="w-10 h-10 rounded-full"
          />
          <div className="flex-1">
            <textarea
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              placeholder="What's on your mind? Share your progress, ask questions, or celebrate wins!"
              className="w-full h-24 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Post Type Selection */}
        <div className="flex items-center space-x-2 mb-4">
          {postTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setNewPostType(type.id as any)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                newPostType === type.id
                  ? type.color
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <span>{type.icon}</span>
              <span>{type.label}</span>
            </button>
          ))}
        </div>

        {/* Tags */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {availableTags.slice(0, 12).map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  selectedTags.includes(tag)
                    ? 'bg-blue-100 text-blue-800 border border-blue-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Post Options */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600">Post anonymously</span>
            </label>
          </div>
          <button
            onClick={handleCreatePost}
            disabled={!newPostContent.trim()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>Post</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
        {[{ id: 'all', label: 'All Posts' }, ...postTypes].map((type) => (
          <button
            key={type.id}
            onClick={() => setFilterType(type.id)}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              filterType === type.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {type.id === 'all' ? type.label : `${type.icon} ${type.label}`}
          </button>
        ))}
      </div>

      {/* Posts Feed */}
      <div className="space-y-6">
        {filteredPosts.map((post) => (
          <div key={post.id} className="border border-gray-200 rounded-lg p-4">
            {/* Post Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <img
                  src={post.authorAvatar}
                  alt={post.authorName}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{post.authorName}</span>
                    {post.isAnonymous && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                        Anonymous
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <span>{post.createdAt}</span>
                    <span>•</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      postTypes.find(t => t.id === post.type)?.color || 'bg-gray-100 text-gray-800'
                    }`}>
                      {postTypes.find(t => t.id === post.type)?.icon} {postTypes.find(t => t.id === post.type)?.label}
                    </span>
                  </div>
                </div>
              </div>
              <button className="text-gray-400 hover:text-gray-600 transition-colors">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>

            {/* Post Content */}
            <div className="mb-4">
              <p className="text-gray-900 mb-3">{post.content}</p>
              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Post Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <button
                  onClick={() => handleLikePost(post.id)}
                  className={`flex items-center space-x-2 transition-colors ${
                    post.isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                  <span className="text-sm">{post.likes}</span>
                </button>
                <button
                  onClick={() => setShowComments(showComments === post.id ? null : post.id)}
                  className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span className="text-sm">{post.comments}</span>
                </button>
                <button className="flex items-center space-x-2 text-gray-500 hover:text-green-500 transition-colors">
                  <Share2 className="w-5 h-5" />
                  <span className="text-sm">{post.shares}</span>
                </button>
              </div>
            </div>

            {/* Comments Section */}
            {showComments === post.id && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h5 className="text-sm font-medium text-gray-700 mb-3">Comments</h5>
                
                {/* Add Comment */}
                <div className="flex items-center space-x-3 mb-4">
                  <img
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
                    alt="Your avatar"
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1">
                    <input
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={() => handleAddComment(post.id)}
                    disabled={!newComment.trim()}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                {/* Comments List */}
                <div className="space-y-3">
                  {mockComments.slice(0, 2).map((comment) => (
                    <div key={comment.id} className="flex items-start space-x-3">
                      <img
                        src={comment.authorAvatar}
                        alt={comment.authorName}
                        className="w-8 h-8 rounded-full"
                      />
                      <div className="flex-1">
                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-900">{comment.authorName}</span>
                            <span className="text-xs text-gray-500">{comment.createdAt}</span>
                          </div>
                          <p className="text-sm text-gray-700">{comment.content}</p>
                        </div>
                        <div className="flex items-center space-x-4 mt-2">
                          <button className="text-xs text-gray-500 hover:text-red-500 transition-colors flex items-center space-x-1">
                            <Heart className="w-3 h-3" />
                            <span>{comment.likes}</span>
                          </button>
                          <button className="text-xs text-gray-500 hover:text-blue-500 transition-colors">
                            Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredPosts.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h4>
          <p className="text-gray-600 mb-4">Be the first to share your progress or ask a question!</p>
          <button
            onClick={() => setFilterType('all')}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            View all posts
          </button>
        </div>
      )}
    </div>
  );
};

export default CommunityFeed;
