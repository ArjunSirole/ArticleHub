// src/components/Library/Library.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Article } from '../../types';
import { AuthUtils } from '../../utils/auth';
import { libraryAPI } from '../../services/api';
import Navbar from '../Layout/Navbar';
import ArticleCard from '../Articles/ArticleCard';
import './Library.css';

const Library: React.FC = () => {
  const navigate = useNavigate();
  const [library, setLibrary] = useState<Article[]>([]);
  const [filteredLibrary, setFilteredLibrary] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('purchaseDate');

  const isAuthenticated = AuthUtils.isAuthenticated();
  const user = AuthUtils.getUser();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchLibrary();
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    filterAndSortLibrary();
  }, [library, searchTerm, sortBy]);

  const fetchLibrary = async () => {
    try {
      setLoading(true);
      const response = await libraryAPI.getUserLibrary();
      
      if (response.data.success && response.data.data) {
        // Mark all library articles as purchased
        const libraryArticles = response.data.data.map((article: Article) => ({
          ...article,
          isPurchased: true // ✅ Mark as purchased
        }));
        setLibrary(libraryArticles);
      } else {
        setError(response.data.message || 'Failed to fetch library');
      }
    } catch (err: any) {
      console.error('Error fetching library:', err);
      setError('Failed to load your library');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortLibrary = () => {
    let filtered = [...library];

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.authorName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort articles
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'author':
          return a.authorName.localeCompare(b.authorName);
        case 'price':
          return b.price - a.price;
        case 'purchaseDate':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    setFilteredLibrary(filtered);
  };

  // ✅ Handle viewing article
  const handleViewArticle = (articleId: number) => {
    navigate(`/articles/${articleId}`);
  };

  if (loading) {
    return (
      <div className="library-page">
        <Navbar 
          isAuthenticated={isAuthenticated} 
          user={user || undefined}
          onLogout={() => {
            AuthUtils.clearAuthData();
            navigate('/login');
          }}
        />
        <div className="library-container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your library...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="library-page">
      <Navbar 
        isAuthenticated={isAuthenticated} 
        user={user || undefined}
        onLogout={() => {
          AuthUtils.clearAuthData();
          navigate('/login');
        }}
      />
      
      <div className="library-container">
        <div className="library-header">
          <h1>My Library</h1>
          <p>Your purchased articles collection</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {library.length > 0 && (
          <>
            {/* Search and Sort Controls */}
            <div className="library-controls">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search your articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>
              
              <div className="sort-box">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option value="purchaseDate">Sort by Purchase Date</option>
                  <option value="title">Sort by Title</option>
                  <option value="author">Sort by Author</option>
                  <option value="price">Sort by Price</option>
                </select>
              </div>
            </div>

            {/* Library Stats */}
            <div className="library-stats">
              <div className="stat-item">
                <h3>{library.length}</h3>
                <p>Total Articles</p>
              </div>
              <div className="stat-item">
                <h3>${library.reduce((total, article) => total + article.price, 0).toFixed(2)}</h3>
                <p>Total Value</p>
              </div>
              <div className="stat-item">
                <h3>{new Set(library.map(article => article.authorName)).size}</h3>
                <p>Unique Authors</p>
              </div>
            </div>
          </>
        )}

        {/* Articles Grid */}
        {filteredLibrary.length > 0 ? (
          <div className="library-grid">
            {filteredLibrary.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                showPurchaseButton={true}
                onViewArticle={handleViewArticle} // ✅ Pass view handler
              />
            ))}
          </div>
        ) : library.length > 0 ? (
          <div className="empty-library">
            <h3>No articles found</h3>
            <p>Try adjusting your search terms</p>
          </div>
        ) : (
          <div className="empty-library">
            <h3>Your library is empty</h3>
            <p>Start building your collection by purchasing articles</p>
            <button 
              className="browse-articles-btn"
              onClick={() => navigate('/articles')}
            >
              Browse Articles
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Library;
