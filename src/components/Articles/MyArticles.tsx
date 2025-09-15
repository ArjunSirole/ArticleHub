// src/components/Articles/MyArticles.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Article } from '../../types';
import { AuthUtils } from '../../utils/auth';
import { articleAPI } from '../../services/api';
import Navbar from '../Layout/Navbar';
import './MyArticles.css';

const MyArticles: React.FC = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'price' | 'popular'>('newest');
  const [selectedCategory, setSelectedCategory] = useState('');

  const isAuthenticated = AuthUtils.isAuthenticated();
  const user = AuthUtils.getUser();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchMyArticles();
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    filterAndSortArticles();
  }, [articles, searchTerm, sortBy, selectedCategory]);

  const fetchMyArticles = async () => {
    try {
      setLoading(true);
      const response = await articleAPI.getAllArticles();
      
      if (response.data.success && response.data.data) {
        // Filter articles by current user
        const userArticles = response.data.data.filter(
          (article: Article) => article.authorId === user?.userId
        );
        setArticles(userArticles);
      } else {
        setError(response.data.message || 'Failed to fetch articles');
      }
    } catch (err: any) {
      console.error('Error fetching articles:', err);
      setError('Failed to load your articles');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortArticles = () => {
    let filtered = [...articles];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(article => article.category === selectedCategory);
    }

    // Sort articles
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'price':
          return b.price - a.price;
        case 'popular':
          return (b.likes - b.dislikes) - (a.likes - a.dislikes);
        default:
          return 0;
      }
    });

    setFilteredArticles(filtered);
  };

  const handleDeleteArticle = async (articleId: number) => {
    if (!window.confirm('Are you sure you want to delete this article? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await articleAPI.deleteArticle(articleId);
      if (response.data.success) {
        setArticles(articles.filter(article => article.id !== articleId));
        // Show success message (you could add a toast notification here)
      } else {
        setError(response.data.message || 'Failed to delete article');
      }
    } catch (err: any) {
      console.error('Error deleting article:', err);
      setError('Failed to delete article');
    }
  };

  const getUniqueCategories = () => {
    const categories = articles
      .map(article => article.category)
      .filter((category): category is string => Boolean(category));
    return Array.from(new Set(categories));
  };

  const calculateStats = () => {
    return {
      totalArticles: articles.length,
      totalRevenue: articles.reduce((sum, article) => sum + article.price, 0),
      totalLikes: articles.reduce((sum, article) => sum + article.likes, 0),
      totalViews: articles.reduce((sum, article) => sum + (article.likes + article.dislikes), 0),
      averageRating: articles.length > 0 
        ? articles.reduce((sum, article) => sum + article.likes, 0) / articles.length 
        : 0
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="my-articles-page">
        <Navbar 
          isAuthenticated={isAuthenticated} 
          user={user || undefined}
          onLogout={() => {
            AuthUtils.clearAuthData();
            navigate('/login');
          }}
        />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your articles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-articles-page">
      <Navbar 
        isAuthenticated={isAuthenticated} 
        user={user || undefined}
        onLogout={() => {
          AuthUtils.clearAuthData();
          navigate('/login');
        }}
      />
      
      <div className="my-articles-container">
        <div className="my-articles-header">
          <h1>My Articles</h1>
          <p>Manage and track your published content</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Stats Section */}
        <div className="author-stats">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-info">
              <h3>{stats.totalArticles}</h3>
              <p>Total Articles</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <h3>${stats.totalRevenue.toFixed(2)}</h3>
              <p>Total Revenue</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👍</div>
            <div className="stat-info">
              <h3>{stats.totalLikes}</h3>
              <p>Total Likes</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👁️</div>
            <div className="stat-info">
              <h3>{stats.totalViews}</h3>
              <p>Total Engagement</p>
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="articles-controls">
          <div className="search-filter-section">
            <div className="search-box">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search your articles..."
                className="search-input"
              />
            </div>
            
            <div className="filter-box">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="filter-select"
              >
                <option value="">All Categories</option>
                {getUniqueCategories().map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="sort-box">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="sort-select"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price">Highest Price</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          <button 
            className="new-article-btn"
            onClick={() => navigate('/write-article')}
          >
            ✏️ Write New Article
          </button>
        </div>

        {/* Articles List */}
        {filteredArticles.length === 0 ? (
          <div className="no-articles">
            {articles.length === 0 ? (
              <>
                <h3>No Articles Yet</h3>
                <p>Start sharing your knowledge by writing your first article!</p>
                <button 
                  className="write-first-article-btn"
                  onClick={() => navigate('/write-article')}
                >
                  Write Your First Article
                </button>
              </>
            ) : (
              <>
                <h3>No Articles Found</h3>
                <p>Try adjusting your search or filter criteria</p>
              </>
            )}
          </div>
        ) : (
          <div className="articles-grid">
            {filteredArticles.map((article) => (
              <div key={article.id} className="article-card">
                <div className="article-header">
                  <h3 className="article-title">{article.title}</h3>
                  <div className="article-status">
                    <span className="status-badge published">Published</span>
                    {article.category && (
                      <span className="category-badge">{article.category}</span>
                    )}
                  </div>
                </div>

                <div className="article-content">
                  <p className="article-summary">{article.summary}</p>
                  
                  <div className="article-meta">
                    <div className="meta-item">
                      <span className="meta-label">Price:</span>
                      <span className="meta-value price">${article.price}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Published:</span>
                      <span className="meta-value">
                        {new Date(article.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="article-stats">
                    <div className="stat-item">
                      <span className="stat-icon">👍</span>
                      <span className="stat-count">{article.likes}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-icon">👎</span>
                      <span className="stat-count">{article.dislikes}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-icon">🚨</span>
                      <span className="stat-count">{article.reports}</span>
                    </div>
                  </div>
                </div>

                <div className="article-actions">
                  <button 
                    className="action-btn view-btn"
                    onClick={() => navigate(`/articles/${article.id}`)}
                  >
                    👁️ View
                  </button>
                  <button 
                    className="action-btn edit-btn"
                    onClick={() => navigate(`/edit-article/${article.id}`)}
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    className="action-btn delete-btn"
                    onClick={() => handleDeleteArticle(article.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyArticles;
