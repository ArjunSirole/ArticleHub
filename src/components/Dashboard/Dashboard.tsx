// src/components/Dashboard/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { articleAPI } from '../../services/api';
import { Article } from '../../types';
import { AuthUtils } from '../../utils/auth';
import Navbar from '../Layout/Navbar';
import ArticleCard from '../Articles/ArticleCard';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isAuthenticated = AuthUtils.isAuthenticated();
  const user = AuthUtils.getUser();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    fetchLatestArticles();
  }, [isAuthenticated, navigate]);

  const fetchLatestArticles = async () => {
    try {
      setLoading(true);
      const response = await articleAPI.getAllArticles();
      
      if (response.data.success && response.data.data) {
        // Get latest 5 articles
        setArticles(response.data.data.slice(0, 5));
      } else {
        setError(response.data.message || 'Failed to fetch articles');
      }
    } catch (err: any) {
      console.error('Error fetching articles:', err);
      setError('Failed to load articles');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar 
          isAuthenticated={isAuthenticated} 
          user={user || undefined}
          onLogout={() => {
            AuthUtils.clearAuthData();
            navigate('/login');
          }}
        />
        <div style={{ padding: '20px', textAlign: 'center' }}>
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div>
        <Navbar 
          isAuthenticated={false} 
          onLogout={() => {
            AuthUtils.clearAuthData();
            navigate('/login');
          }}
        />
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h2>Please log in to access your dashboard</h2>
          <Link to="/login">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar 
        isAuthenticated={isAuthenticated} 
        user={user}
        onLogout={() => {
          AuthUtils.clearAuthData();
          navigate('/login');
        }}
      />
      <div className="dashboard">
        <div className="dashboard-header">
          <h1>Welcome back, {user.firstName}!</h1>
          <p>Your personal dashboard</p>
        </div>

        <div className="dashboard-actions">
          <div className="action-card">
            <h3>🛒 Purchase History</h3>
            <p>View your transaction history</p>
            <Link to="/library" className="action-link">View History</Link>
          </div>

          <div className="action-card">
            <h3>✍️ My Articles</h3>
            <p>View and manage your published articles</p>
            <Link to="/my-articles" className="action-link">Manage Articles</Link>
          </div>

          <div className="action-card">
            <h3>📝 Write Article</h3>
            <p>Create and publish a new article</p>
            <Link to="/write-article" className="action-link">Start Writing</Link>
          </div>
        </div>

        {user.role === 'Admin' && (
          <div className="admin-section">
            <h2>Admin Dashboard</h2>
            <div className="admin-actions">
              <div className="action-card">
                <h3>👥 Manage Users</h3>
                <p>View and manage all registered users</p>
              </div>
              <div className="action-card">
                <h3>📄 Manage Articles</h3>
                <p>Review and moderate published articles</p>
              </div>
              <div className="action-card">
                <h3>📊 Platform Analytics</h3>
                <p>View revenue and platform analytics</p>
              </div>
              <div className="action-card">
                <h3>🚨 Reported Content</h3>
                <p>Review and handle reported articles</p>
              </div>
            </div>
          </div>
        )}

        <div className="latest-articles">
          <h2>Latest Articles</h2>
          {error && <div className="error-message">{error}</div>}
          
          <div className="articles-grid">
            {articles.length > 0 ? (
              articles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  showPurchaseButton={true}
                  onViewArticle={(id) => navigate(`/article/${id}`)}
                />
              ))
            ) : (
              <div className="no-articles">
                <h3>No articles available</h3>
                <p>Check back later for new content!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
