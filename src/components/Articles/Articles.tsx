// src/components/Articles/Articles.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { articleAPI } from '../../services/api';
import { Article } from '../../types';
import { AuthUtils } from '../../utils/auth';
import ArticleCard from './ArticleCard';
import Navbar from '../Layout/Navbar';
import './Articles.css';

const Articles: React.FC = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [purchasedIds, setPurchasedIds] = useState<number[]>([]);
  const isAuthenticated = AuthUtils.isAuthenticated();
  const user = AuthUtils.getUser();

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await articleAPI.getAllArticles();
      
      if (response.data.success && response.data.data) {
        setArticles(response.data.data);
      } else {
        setError(response.data.message || 'Failed to fetch articles');
      }
    } catch (err: any) {
      console.error('Error fetching articles:', err);
      setError('Failed to load articles. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (articleId: number) => {
    if (!isAuthenticated) {
      alert('Please login to purchase articles');
      navigate('/login');
      return;
    }

    try {
      const response = await articleAPI.purchaseArticle(articleId);
      
      if (response.data.success) {
        setPurchasedIds(prev => [...prev, articleId]);
        alert('Article purchased successfully!');
      } else {
        alert(response.data.message || 'Failed to purchase article');
      }
    } catch (err: any) {
      console.error('Purchase error:', err);
      alert('Failed to purchase article. Please try again.');
    }
  };

  const handleViewArticle = (articleId: number) => {
    navigate(`/article/${articleId}`);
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
          Loading articles...
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar 
        isAuthenticated={isAuthenticated} 
        user={user || undefined}
        onLogout={() => {
          AuthUtils.clearAuthData();
          navigate('/login');
        }}
      />
      <div className="articles-page">
        <div className="articles-header">
          <h1>Browse Articles</h1>
          <p>Discover quality content from expert authors</p>
        </div>

        <div className="articles-grid">
          {articles.length > 0 ? (
            articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={{
                  ...article,
                  isPurchased: purchasedIds.includes(article.id)
                }}
                showPurchaseButton={isAuthenticated}
                onPurchase={handlePurchase}
                onViewArticle={handleViewArticle}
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
    </>
  );
};

export default Articles;
