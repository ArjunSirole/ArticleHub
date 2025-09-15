// src/components/Articles/EditArticle.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthUtils } from '../../utils/auth';
import { articleAPI } from '../../services/api';
import { Article } from '../../types';
import Navbar from '../Layout/Navbar';
import './WriteArticle.css'; // Reuse the same styles

const EditArticle: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isAuthenticated = AuthUtils.isAuthenticated();
  const user = AuthUtils.getUser();

  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
    price: 0,
    coverImage: '',
    category: '',
    tags: [] as string[],
    authorName: ''
  });

  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    if (id) {
      fetchArticle();
    }
  }, [isAuthenticated, id, navigate]);

  const fetchArticle = async () => {
    try {
      setLoading(true);
      const response = await articleAPI.getArticleById(parseInt(id!));
      
      if (response.data.success && response.data.data) {
        const article: Article = response.data.data;
        
        // Check if user is the author
        if (article.authorId !== user?.userId) {
          setError('You can only edit your own articles');
          return;
        }

        setFormData({
          title: article.title,
          summary: article.summary,
          content: article.content,
          price: article.price,
          coverImage: article.coverImage || '',
          category: article.category || '',
          tags: article.tags || [],
          authorName: article.authorName
        });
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (error) setError('');
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    setFormData(prev => ({
      ...prev,
      price: Math.max(0, value)
    }));
  };

  const handleTagAdd = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleTagRemove = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      setError('Please enter a title');
      return false;
    }

    if (!formData.summary.trim()) {
      setError('Please enter a summary');
      return false;
    }

    if (!formData.content.trim()) {
      setError('Please add content to your article');
      return false;
    }

    if (formData.price < 0.99) {
      setError('Price must be at least $0.99');
      return false;
    }

    if (formData.content.length < 100) {
      setError('Article content must be at least 100 characters long');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updateData = {
        title: formData.title,
        summary: formData.summary,
        content: formData.content,
        price: formData.price,
        coverImage: formData.coverImage,
        category: formData.category,
        tags: formData.tags
      };

      const response = await articleAPI.updateArticle(parseInt(id!), updateData);

      if (response.data.success) {
        setSuccess('Article updated successfully!');
        setTimeout(() => {
          navigate('/my-articles');
        }, 2000);
      } else {
        setError(response.data.message || 'Failed to update article');
      }
    } catch (err: any) {
      console.error('Article update error:', err);
      setError('Failed to update article. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="write-article-page">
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
          <p>Loading article...</p>
        </div>
      </div>
    );
  }

  if (error && !formData.title) {
    return (
      <div className="write-article-page">
        <Navbar 
          isAuthenticated={isAuthenticated} 
          user={user || undefined}
          onLogout={() => {
            AuthUtils.clearAuthData();
            navigate('/login');
          }}
        />
        <div className="write-article-container">
          <div className="error-message">
            {error}
          </div>
          <button 
            className="btn-secondary"
            onClick={() => navigate('/my-articles')}
          >
            ← Back to My Articles
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="write-article-page">
      <Navbar 
        isAuthenticated={isAuthenticated} 
        user={user || undefined}
        onLogout={() => {
          AuthUtils.clearAuthData();
          navigate('/login');
        }}
      />
      
      <div className="write-article-container">
        <div className="write-article-header">
          <h1>Edit Article</h1>
          <p>Update your published content</p>
        </div>

        <div className="write-article-card">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="write-article-form">
            {/* Basic Information */}
            <div className="form-section">
              <h3>📝 Basic Information</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="title">Article Title *</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter a compelling title for your article"
                    className="form-input"
                    maxLength={100}
                    required
                  />
                  <small className="char-count">{formData.title.length}/100</small>
                </div>

                <div className="form-group">
                  <label htmlFor="authorName">Author Name *</label>
                  <input
                    type="text"
                    id="authorName"
                    name="authorName"
                    value={formData.authorName}
                    className="form-input"
                    disabled
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="category">Category</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="form-input"
                  >
                    <option value="">Select a category</option>
                    <option value="Technology">Technology</option>
                    <option value="Business">Business</option>
                    <option value="Health">Health</option>
                    <option value="Education">Education</option>
                    <option value="Lifestyle">Lifestyle</option>
                    <option value="Science">Science</option>
                    <option value="Arts">Arts</option>
                    <option value="Sports">Sports</option>
                    <option value="Travel">Travel</option>
                    <option value="Food">Food</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="price">Price (USD) *</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handlePriceChange}
                    step="0.01"
                    min="0.99"
                    max="999.99"
                    placeholder="9.99"
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="summary">Article Summary *</label>
                <textarea
                  id="summary"
                  name="summary"
                  value={formData.summary}
                  onChange={handleInputChange}
                  placeholder="Write a brief summary that will attract readers..."
                  className="form-input"
                  rows={3}
                  maxLength={300}
                  required
                />
                <small className="char-count">{formData.summary.length}/300</small>
              </div>

              <div className="form-group">
                <label htmlFor="coverImage">Cover Image URL</label>
                <input
                  type="url"
                  id="coverImage"
                  name="coverImage"
                  value={formData.coverImage}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                  className="form-input"
                />
              </div>
            </div>

            {/* Tags Section */}
            <div className="form-section">
              <h3>🏷️ Tags</h3>
              <div className="tags-input-container">
                <div className="tag-input-group">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Add tags (e.g., React, JavaScript)"
                    className="form-input"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleTagAdd())}
                  />
                  <button 
                    type="button" 
                    onClick={handleTagAdd}
                    className="add-tag-btn"
                    disabled={!tagInput.trim()}
                  >
                    Add Tag
                  </button>
                </div>
                
                {formData.tags && formData.tags.length > 0 && (
                  <div className="tags-list">
                    {formData.tags.map((tag, index) => (
                      <span key={index} className="tag-item">
                        {tag}
                        <button 
                          type="button" 
                          onClick={() => handleTagRemove(tag)}
                          className="remove-tag-btn"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Content Section */}
            <div className="form-section">
              <h3>📄 Article Content</h3>
              
              <div className="form-group">
                <label htmlFor="content">Article Content *</label>
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  placeholder="Write your article content here... (Minimum 100 characters)"
                  className="form-input content-textarea"
                  rows={15}
                  required
                />
                <small className="char-count">
                  {formData.content.length} characters (minimum 100)
                </small>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="form-actions">
              <div className="draft-actions">
                <button 
                  type="button" 
                  onClick={() => navigate('/my-articles')}
                  className="btn-cancel"
                >
                  Cancel
                </button>
              </div>

              <div className="submit-actions">
                <button 
                  type="submit" 
                  className="btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Updating...' : '💾 Update Article'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditArticle;
