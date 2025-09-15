// src/components/Articles/ViewArticle.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Article, Purchase } from '../../types';
import { AuthUtils } from '../../utils/auth';
import { articleAPI } from '../../services/api';
import Navbar from '../Layout/Navbar';
import './ViewArticle.css';

const ViewArticle: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [purchasing, setPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');
  const [showFullContent, setShowFullContent] = useState(false);
  const [isPurchased, setIsPurchased] = useState(false);

  const isAuthenticated = AuthUtils.isAuthenticated();
  const user = AuthUtils.getUser();

  useEffect(() => {
    if (id) {
      fetchArticle();
      if (isAuthenticated) {
        checkPurchaseStatus();
      }
    }
  }, [id, isAuthenticated]);

  const fetchArticle = async () => {
    try {
      setLoading(true);
      const response = await articleAPI.getArticleById(parseInt(id!));
      
      if (response.data.success && response.data.data) {
        setArticle(response.data.data);
      } else {
        setError(response.data.message || 'Article not found');
      }
    } catch (err: any) {
      console.error('Error fetching article:', err);
      setError('Failed to load article');
    } finally {
      setLoading(false);
    }
  };

  const checkPurchaseStatus = async () => {
    try {
      const purchasesResponse = await articleAPI.getUserPurchases();
      if (purchasesResponse.data.success && purchasesResponse.data.data) {
        const purchases: Purchase[] = purchasesResponse.data.data;
        const articlePurchased = purchases.some(
          purchase => purchase.articleId === parseInt(id!) && purchase.paymentStatus === 'completed'
        );
        setIsPurchased(articlePurchased);
      }
    } catch (err: any) {
      console.error('Error checking purchase status:', err);
    }
  };

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!article) return;

    setPurchasing(true);
    setPurchaseError('');

    try {
      const response = await articleAPI.purchaseArticle(article.id);
      
      if (response.data.success) {
        setIsPurchased(true);
        setShowFullContent(true);
      } else {
        setPurchaseError(response.data.message || 'Purchase failed');
      }
    } catch (err: any) {
      console.error('Purchase error:', err);
      setPurchaseError('Failed to purchase article. Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    let blob: Blob;
    
    if (content.startsWith('data:')) {
      // Base64 content (for PDFs and other binary files)
      const base64Data = content.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      
      const byteArray = new Uint8Array(byteNumbers);
      blob = new Blob([byteArray], { type: mimeType });
    } else {
      // Text content
      blob = new Blob([content], { type: mimeType });
    }

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  // NEW: Function to download full article content
  const downloadFullArticle = () => {
    if (!article) return;
    
    if (article.isFileContent) {
      // Download the original file
      downloadFile(
        article.content,
        article.originalFileName || `${article.title}.${article.fileType?.split('/')[1] || 'txt'}`,
        article.fileType || 'application/octet-stream'
      );
    } else {
      // Download as text file
      const filename = `${article.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
      downloadFile(article.content, filename, 'text/plain');
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('text')) return '📝';
    if (fileType?.includes('markdown')) return '📋';
    return '📁';
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div className="view-article-page">
        <Navbar 
          isAuthenticated={isAuthenticated} 
          user={user || undefined}
          onLogout={() => {
            AuthUtils.clearAuthData();
            navigate('/login');
          }}
        />
        <div className="view-article-container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading article...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="view-article-page">
        <Navbar 
          isAuthenticated={isAuthenticated} 
          user={user || undefined}
          onLogout={() => {
            AuthUtils.clearAuthData();
            navigate('/login');
          }}
        />
        <div className="view-article-container">
          <div className="error-container">
            <div className="error-message">
              <h2>Article Not Found</h2>
              <p>{error || 'The requested article could not be found.'}</p>
              <button className="back-btn" onClick={handleBack}>
                ← Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isAuthor = user?.userId === article.authorId;
  const hasAccess = showFullContent || isPurchased || isAuthor;

  return (
    <div className="view-article-page">
      <Navbar 
        isAuthenticated={isAuthenticated} 
        user={user || undefined}
        onLogout={() => {
          AuthUtils.clearAuthData();
          navigate('/login');
        }}
      />
      
      <div className="view-article-container">
        {/* Article Header */}
        <div className="article-header">
          <button className="back-button" onClick={handleBack}>
            ← Back
          </button>
          
          <div className="article-title-section">
            <h1 className="article-title">{article.title}</h1>
            <p className="article-summary">{article.summary}</p>
          </div>

          <div className="article-meta-info">
            <div className="author-info">
              <span className="author-label">By</span>
              <span className="author-name">{article.authorName}</span>
            </div>
            
            <div className="article-date">
              <span className="author-label">Published</span>
              <span className="article-date">
                {new Date(article.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
            
            <div className="article-price">
              <span className="author-label">Price</span>
              <span className="price-value">${article.price}</span>
            </div>
          </div>
        </div>

        {/* Article Content */}
        <div className="article-content-section">
          <h3>
            {hasAccess ? 'Full Article Content' : 'Article Preview'}
          </h3>
          
          <div className="content-text">
            {hasAccess ? (
              <>
                {article.isFileContent ? (
                  // Show download option for uploaded files
                  <div className="file-content-container">
                    <div className="file-info">
                      <div className="file-icon">
                        {getFileIcon(article.fileType || '')}
                      </div>
                      <div className="file-details">
                        <h4>{article.originalFileName || 'Download File'}</h4>
                        <p>
                          Type: {article.fileType || 'Unknown'} | 
                          Size: {article.fileSize ? (article.fileSize / 1024).toFixed(1) + ' KB' : 'Unknown'}
                        </p>
                      </div>
                    </div>
                    
                    <button 
                      className="download-btn"
                      onClick={() => downloadFile(
                        article.content, 
                        article.originalFileName || 'article-content', 
                        article.fileType || 'application/octet-stream'
                      )}
                    >
                      📥 Download File
                    </button>
                    
                    {/* Show preview for text files */}
                    {article.fileType?.startsWith('text/') && (
                      <div className="text-preview">
                        <h4>Preview:</h4>
                        <div className="text-preview-content">
                          {article.content.length > 1000 
                            ? article.content.substring(0, 1000) + '...'
                            : article.content
                          }
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  // Show regular text content
                  <div className="regular-content">
                    {article.content}
                  </div>
                )}
              </>
            ) : (
              // Preview mode
              <div className="preview-content">
                {article.isFileContent ? (
                  <div className="file-preview">
                    <div className="file-icon-large">
                      {getFileIcon(article.fileType || '')}
                    </div>
                    <h4>{article.originalFileName || 'Uploaded File'}</h4>
                    <p>This article contains an uploaded file. Purchase to download and access the full content.</p>
                    {article.fileType && (
                      <div className="file-type-info">
                        <span className="file-type-badge">
                          {article.fileType.split('/')[1]?.toUpperCase() || 'FILE'}
                        </span>
                        {article.fileSize && (
                          <span className="file-size-info">
                            {(article.fileSize / 1024).toFixed(1)} KB
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-content-preview">
                    {article.content.substring(0, 500)}...
                  </div>
                )}
                
                <div className="content-overlay">
                  <div className="overlay-text">
                    <h4>Want to access the full content?</h4>
                    <p>Purchase this article to {article.isFileContent ? 'download the file' : 'read the complete article'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Article Actions */}
          <div className="article-actions">
            {purchaseError && (
              <div className="error-message">
                {purchaseError}
              </div>
            )}

            {!isAuthenticated ? (
              <div className="auth-prompt">
                <p>Please log in to purchase and read this article</p>
                <button 
                  className="login-btn"
                  onClick={() => navigate('/login')}
                >
                  Login
                </button>
              </div>
            ) : isPurchased || isAuthor ? (
              <div className="purchased-section">
                <span className="purchased-badge">
                  ✅ {isAuthor ? 'Your Article' : 'Purchased'}
                </span>
                {/* UPDATED: Replace "Read Full Article" with "Download Full Article" */}
                {!isAuthor && (
                  <button 
                    className="download-btn"
                    onClick={downloadFullArticle}
                  >
                    📥 Download Full Article
                  </button>
                )}
                {isAuthor && (
                  <button 
                    className="read-btn"
                    onClick={() => navigate(`/edit-article/${article.id}`)}
                  >
                    ✏️ Edit Article
                  </button>
                )}
              </div>
            ) : (
              <div className="purchase-section">
                <div className="purchase-info">
                  <h4>Purchase this article</h4>
                  <p>Get instant access to the {article.isFileContent ? 'downloadable file' : 'complete article'}</p>
                </div>
                <button 
                  className="purchase-btn"
                  onClick={handlePurchase}
                  disabled={purchasing}
                >
                  {purchasing ? 'Processing...' : `Purchase for $${article.price}`}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Article Stats */}
        <div className="article-stats">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">{article.likes}</span>
              <span className="stat-label">Likes</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{article.dislikes}</span>
              <span className="stat-label">Dislikes</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{article.reports}</span>
              <span className="stat-label">Reports</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewArticle;
