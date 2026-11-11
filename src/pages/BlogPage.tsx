import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bookmark, Heart, Eye, Clock, TrendingUp, Star, FileText, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { EmptyState } from '../components/ui/EmptyState';
import { mockBlogs } from '../data/mockData';
import { formatDate, cn } from '../lib/utils';

const categories = [
  'All', 'DevOps', 'AWS', 'Linux', 'Docker', 'Kubernetes',
  'CI/CD', 'Git & GitHub', 'Terraform', 'Python', 'AI in DevOps',
  'Cloud Computing', 'Career & Interview Preparation'
];

export function BlogPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const currentUserId = user?.id || 'guest';
  const bookmarksKey = `learnhub_blog_bookmarks_${currentUserId}`;
  const likesKey = `learnhub_blog_likes_${currentUserId}`;

  const [bookmarked, setBookmarked] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(bookmarksKey);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [liked, setLiked] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(likesKey);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const filtered = mockBlogs.filter(b => {
    const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.excerpt.toLowerCase().includes(search.toLowerCase()) ||
      b.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    const matchCat = category === 'All' || b.category === category;
    return matchSearch && matchCat;
  });

  const featured = filtered.filter(b => b.isFeatured);
  const rest = filtered.filter(b => !b.isFeatured);

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarked(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      try {
        localStorage.setItem(bookmarksKey, JSON.stringify(Array.from(n)));
      } catch {}
      return n;
    });
  };

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLiked(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      try {
        localStorage.setItem(likesKey, JSON.stringify(Array.from(n)));
      } catch {}
      return n;
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Technical Blog & Knowledge Hub</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Curated DevOps, Cloud, Containers, and Infrastructure guides with code snippets
          </p>
        </div>
        {user?.role !== 'student' && (
          <Button onClick={() => alert('Article creation form initialized. You can publish articles with syntax-highlighted code blocks.')}>
            <Plus className="w-4 h-4" /> Publish Article
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search articles by title, category, or tags (e.g., Docker, Kubernetes, AWS)..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-gray-100 shadow-sm"
        />
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0',
              category === cat
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-300 hover:text-primary-600'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Featured Section */}
      {featured.length > 0 && category === 'All' && !search && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-4 h-4 text-yellow-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">Featured Articles</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {featured.map(blog => (
              <Card key={blog.id} hover onClick={() => navigate(`/blog/${blog.id}`)}>
                <div className="bg-gradient-to-br from-primary-600/15 via-indigo-600/10 to-transparent p-5 rounded-t-xl border-b border-gray-100 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="purple">{blog.category}</Badge>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {blog.readingTime} min read
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-snug">{blog.title}</h3>
                </div>
                <CardBody>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">{blog.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar src={blog.authorAvatar} name={blog.authorName} size="xs" />
                      <div>
                        <p className="text-xs font-medium text-gray-900 dark:text-white">{blog.authorName}</p>
                        <p className="text-xs text-gray-400">{formatDate(blog.publishedAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <button
                        onClick={e => toggleLike(blog.id, e)}
                        className={cn('flex items-center gap-1 hover:text-red-500 transition-colors', liked.has(blog.id) && 'text-red-500 font-semibold')}
                      >
                        <Heart className={cn('w-3.5 h-3.5', liked.has(blog.id) && 'fill-current')} />
                        {blog.likes + (liked.has(blog.id) ? 1 : 0)}
                      </button>
                      <button
                        onClick={e => toggleBookmark(blog.id, e)}
                        className={cn('p-1 rounded-lg transition-colors', bookmarked.has(blog.id) ? 'text-primary-600' : 'hover:text-primary-600')}
                      >
                        <Bookmark className={cn('w-4 h-4', bookmarked.has(blog.id) && 'fill-current')} />
                      </button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Main List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            {search || category !== 'All' ? `${filtered.length} articles found` : 'All Articles'}
          </h2>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <TrendingUp className="w-3.5 h-3.5" /> Most recent
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-8 h-8" />}
            title="No articles match your criteria"
            description="Try adjusting your search query or switching categories."
            action={<Button variant="outline" onClick={() => { setSearch(''); setCategory('All'); }}>Reset Filters</Button>}
          />
        ) : (
          <div className="space-y-4">
            {(search || category !== 'All' ? filtered : rest).map(blog => (
              <Card key={blog.id} hover onClick={() => navigate(`/blog/${blog.id}`)}>
                <CardBody>
                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge variant="info">{blog.category}</Badge>
                        {blog.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-xs text-gray-500 dark:text-gray-400 font-medium">#{tag}</span>
                        ))}
                      </div>
                      <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1.5 leading-snug">{blog.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">{blog.excerpt}</p>
                      <div className="flex items-center gap-3">
                        <Avatar src={blog.authorAvatar} name={blog.authorName} size="xs" />
                        <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">{blog.authorName}</span>
                        <span className="text-gray-300 dark:text-gray-600">·</span>
                        <span className="text-xs text-gray-400">{formatDate(blog.publishedAt)}</span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 text-xs text-gray-400 border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100 dark:border-gray-700">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {blog.readingTime} min read
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={e => toggleLike(blog.id, e)}
                          className={cn('flex items-center gap-1 hover:text-red-500 transition-colors', liked.has(blog.id) && 'text-red-500')}
                        >
                          <Heart className={cn('w-3.5 h-3.5', liked.has(blog.id) && 'fill-current')} />
                          {blog.likes + (liked.has(blog.id) ? 1 : 0)}
                        </button>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> {blog.views}
                        </span>
                        <button
                          onClick={e => toggleBookmark(blog.id, e)}
                          className={cn('p-1 hover:text-primary-600 transition-colors', bookmarked.has(blog.id) && 'text-primary-600')}
                        >
                          <Bookmark className={cn('w-4 h-4', bookmarked.has(blog.id) && 'fill-current')} />
                        </button>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

