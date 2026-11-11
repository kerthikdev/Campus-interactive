import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Heart, Bookmark, Eye, Clock, Share2,
  MessageSquare, ThumbsUp, Send, Copy, Check, ChevronRight,
  BookOpen, ListTree
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { mockBlogs } from '../data/mockData';
import { formatDate, formatRelativeTime, cn } from '../lib/utils';

export function BlogDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserId = user?.id || 'guest';
  const bookmarksKey = `learnhub_blog_bookmarks_${currentUserId}`;
  const likesKey = `learnhub_blog_likes_${currentUserId}`;

  const [liked, setLiked] = useState(() => {
    try {
      const saved = localStorage.getItem(likesKey);
      return saved && id ? new Set(JSON.parse(saved)).has(id) : false;
    } catch {
      return false;
    }
  });

  const [bookmarked, setBookmarked] = useState(() => {
    try {
      const saved = localStorage.getItem(bookmarksKey);
      return saved && id ? new Set(JSON.parse(saved)).has(id) : false;
    } catch {
      return false;
    }
  });

  const toggleBookmark = () => {
    if (!id) return;
    setBookmarked(prev => {
      const next = !prev;
      try {
        const raw = localStorage.getItem(bookmarksKey);
        const set = raw ? new Set(JSON.parse(raw)) : new Set();
        next ? set.add(id) : set.delete(id);
        localStorage.setItem(bookmarksKey, JSON.stringify(Array.from(set)));
      } catch {}
      return next;
    });
  };

  const toggleLike = () => {
    if (!id) return;
    setLiked(prev => {
      const next = !prev;
      try {
        const raw = localStorage.getItem(likesKey);
        const set = raw ? new Set(JSON.parse(raw)) : new Set();
        next ? set.add(id) : set.delete(id);
        localStorage.setItem(likesKey, JSON.stringify(Array.from(set)));
      } catch {}
      return next;
    });
  };
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState<Array<{
    id: string;
    userId: string;
    userName: string;
    userAvatar?: string;
    content: string;
    createdAt: string;
  }>>([]);

  const blog = mockBlogs.find(b => b.id === id);
  if (!blog) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Article not found.</p>
        <Button variant="ghost" onClick={() => navigate('/blog')} className="mt-4">
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Button>
      </div>
    );
  }

  const related = mockBlogs
    .filter(b => b.id !== id && (b.category === blog.category || b.tags.some(t => blog.tags.includes(t))))
    .slice(0, 3);

  const handleCopyCode = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleAddComment = () => {
    if (!commentText.trim() || !user) return;
    setComments(prev => [
      ...prev,
      {
        id: `c_${Date.now()}`,
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar || '',
        content: commentText.trim(),
        createdAt: new Date().toISOString(),
      },
    ]);
    setCommentText('');
  };

  // Render markdown with styled headers, code blocks with copy button, lists, tables
  const renderMarkdown = (content: string) => {
    const lines = content.split('\n');
    const nodes: React.ReactNode[] = [];
    let inCode = false;
    let codeBuffer: string[] = [];
    let codeLanguage = '';
    let codeBlockCount = 0;

    lines.forEach((line, idx) => {
      if (line.startsWith('```')) {
        if (inCode) {
          const codeString = codeBuffer.join('\n');
          const currentCodeIdx = codeBlockCount++;
          nodes.push(
            <div key={`code-${idx}`} className="my-5 rounded-xl overflow-hidden border border-gray-800 bg-gray-950 shadow-md">
              <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-800">
                <span className="text-xs font-mono text-gray-400 font-semibold uppercase">{codeLanguage || 'code'}</span>
                <button
                  onClick={() => handleCopyCode(codeString, currentCodeIdx)}
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors bg-gray-800 hover:bg-gray-700 px-2.5 py-1 rounded-md"
                >
                  {copiedIndex === currentCodeIdx ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-green-400 font-medium">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 overflow-x-auto text-sm leading-relaxed text-indigo-200 font-mono">
                <code>{codeString}</code>
              </pre>
            </div>
          );
          inCode = false;
          codeBuffer = [];
          codeLanguage = '';
        } else {
          inCode = true;
          codeLanguage = line.slice(3).trim();
        }
        return;
      }

      if (inCode) {
        codeBuffer.push(line);
        return;
      }

      if (line.startsWith('# ')) {
        nodes.push(<h1 key={idx} className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white mt-8 mb-4">{line.slice(2)}</h1>);
      } else if (line.startsWith('## ')) {
        nodes.push(<h2 key={idx} className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mt-6 mb-3">{line.slice(3)}</h2>);
      } else if (line.startsWith('### ')) {
        nodes.push(<h3 key={idx} className="text-lg font-bold text-gray-900 dark:text-white mt-4 mb-2">{line.slice(4)}</h3>);
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        nodes.push(
          <li key={idx} className="text-gray-700 dark:text-gray-300 ml-6 list-disc mb-1 leading-relaxed">
            {line.slice(2)}
          </li>
        );
      } else if (line.match(/^\d+\. /)) {
        nodes.push(
          <li key={idx} className="text-gray-700 dark:text-gray-300 ml-6 list-decimal mb-1 leading-relaxed">
            {line.replace(/^\d+\. /, '')}
          </li>
        );
      } else if (line.trim() === '') {
        nodes.push(<div key={idx} className="h-3" />);
      } else {
        nodes.push(<p key={idx} className="text-gray-700 dark:text-gray-300 text-base leading-relaxed mb-3">{line}</p>);
      }
    });

    return nodes;
  };

  return (
    <div className="max-w-6xl animate-fade-in space-y-6">
      <button
        onClick={() => navigate('/blog')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Knowledge Hub
      </button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Article Body */}
        <article className="lg:col-span-2">
          {/* Header */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge variant="purple">{blog.category}</Badge>
              {blog.isFeatured && <Badge variant="warning">⭐ Featured Article</Badge>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white leading-tight mb-4">
              {blog.title}
            </h1>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              {blog.excerpt}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <Avatar src={blog.authorAvatar} name={blog.authorName} size="md" />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{blog.authorName}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>{formatDate(blog.publishedAt)}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{blog.readingTime} min read</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{blog.views} views</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleLike}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-xs font-semibold',
                    liked
                      ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-red-200'
                  )}
                >
                  <Heart className={cn('w-4 h-4', liked && 'fill-current text-red-500')} />
                  {blog.likes + (liked ? 1 : 0)}
                </button>
                <button
                  onClick={toggleBookmark}
                  className={cn(
                    'p-2 rounded-lg border transition-all',
                    bookmarked
                      ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800 text-primary-600'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:text-primary-600'
                  )}
                >
                  <Bookmark className={cn('w-4 h-4', bookmarked && 'fill-current')} />
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Article link copied to clipboard!');
                  }}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-gray-900 dark:hover:text-gray-200"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Rendered content */}
          <div className="prose prose-indigo dark:prose-invert max-w-none mb-10">
            {renderMarkdown(blog.content)}
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100 dark:border-gray-800 mb-8">
            {blog.tags.map(t => (
              <span key={t} className="text-xs px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium">
                #{t}
              </span>
            ))}
          </div>

          {/* Comments section */}
          <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary-600" /> Comments ({comments.length})
            </h2>

            <div className="space-y-3">
              {comments.map(c => (
                <div key={c.id} className="flex gap-3 bg-gray-50 dark:bg-gray-800/60 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                  <Avatar src={c.userAvatar} name={c.userName} size="sm" className="flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">{c.userName}</span>
                      <span className="text-xs text-gray-400">{formatRelativeTime(c.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Comment form */}
            <div className="flex gap-3 pt-2">
              <Avatar src={user?.avatar} name={user?.name || ''} size="sm" className="flex-shrink-0" />
              <div className="flex-1 relative">
                <textarea
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Share your thoughts or question on this article..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm resize-none pr-12"
                />
                <button
                  onClick={handleAddComment}
                  disabled={!commentText.trim()}
                  className="absolute right-3 bottom-3 p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-40 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Sidebar */}
        <aside className="space-y-6">
          <Card>
            <CardBody className="text-center p-5">
              <Avatar src={blog.authorAvatar} name={blog.authorName} size="lg" className="mx-auto mb-3" />
              <h3 className="font-bold text-gray-900 dark:text-white text-base">{blog.authorName}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-4">DevOps & Cloud Architect · OrivianCampus Trainer</p>
              <Button variant="outline" size="sm" className="w-full justify-center">
                Follow Author
              </Button>
            </CardBody>
          </Card>

          {/* Table of Contents */}
          <Card>
            <CardBody className="p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm flex items-center gap-2">
                <ListTree className="w-4 h-4 text-primary-600" /> Table of Contents
              </h3>
              <div className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                <p className="hover:text-primary-600 cursor-pointer font-medium">• Overview & Motivation</p>
                <p className="hover:text-primary-600 cursor-pointer">• Multi-Stage Architecture</p>
                <p className="hover:text-primary-600 cursor-pointer">• Real-World Benchmark</p>
                <p className="hover:text-primary-600 cursor-pointer">• Summary & Next Steps</p>
              </div>
            </CardBody>
          </Card>

          {/* Related Articles */}
          {related.length > 0 && (
            <Card>
              <CardBody className="p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Related Articles</h3>
                <div className="space-y-3">
                  {related.map(r => (
                    <div
                      key={r.id}
                      onClick={() => navigate(`/blog/${r.id}`)}
                      className="p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                    >
                      <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 leading-snug">{r.title}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                        <span>{r.readingTime}m read</span>
                        <span>·</span>
                        <span>{r.likes} likes</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
