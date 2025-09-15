// src/components/Articles/WriteArticle.tsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthUtils } from "../../utils/auth";
import { articleAPI } from "../../services/api";
import { CreateArticleRequest } from "../../types";
import Navbar from "../Layout/Navbar";
import "./WriteArticle.css";

const WriteArticle: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const isAuthenticated = AuthUtils.isAuthenticated();
  const user = AuthUtils.getUser();

  const [formData, setFormData] = useState<
    CreateArticleRequest & { authorName: string }
  >({
    title: "",
    summary: "",
    content: "",
    price: 0,
    coverImage: "",
    category: "",
    tags: [],
    authorName: user ? `${user.firstName} ${user.lastName}` : "",
  });

  const [tagInput, setTagInput] = useState("");
  const [contentMode, setContentMode] = useState<"write" | "upload">("write");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    // Check if user has bank details for publishing
    if (!user?.bankDetails?.accountNumber) {
      navigate("/profile?addBankDetails=true");
      return;
    }
  }, [isAuthenticated, user, navigate]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear errors when user starts typing
    if (error) setError("");
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    setFormData((prev) => ({
      ...prev,
      price: Math.max(0, value), // Ensure price is not negative
    }));
  };

  const handleTagAdd = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()],
      }));
      setTagInput("");
    }
  };

  const handleTagRemove = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags?.filter((tag) => tag !== tagToRemove) || [],
    }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ["text/plain", "text/markdown", "application/pdf"];
      if (!allowedTypes.includes(file.type)) {
        setError("Please select a valid file type (txt, md, pdf)");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        return;
      }

      setSelectedFile(file);
      setError("");
      // Handle different file types
      const reader = new FileReader();
      if (file.type === "application/pdf") {
        // For PDF files, store as base64 and mark as file content
        reader.onload = (event) => {
          const result = event.target?.result as string;
          setFormData((prev) => ({
            ...prev,
            content: result, // base64 content
          }));
        };
        reader.readAsDataURL(file); // Read as base64 for binary files
      } else {
        // For text files, read as text
        reader.onload = (event) => {
          const content = event.target?.result as string;
          setFormData((prev) => ({
            ...prev,
            content: content,
          }));
        };
        reader.readAsText(file);
      }
    }
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      setError("Please enter a title");
      return false;
    }

    if (!formData.summary.trim()) {
      setError("Please enter a summary");
      return false;
    }

    if (!formData.content.trim()) {
      setError("Please add content to your article");
      return false;
    }

    if (formData.price < 0.99) {
      setError("Price must be at least $0.99");
      return false;
    }

    if (formData.content.length < 100) {
      setError("Article content must be at least 100 characters long");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const articleData = {
        ...formData,
        authorId: user!.userId!,
        authorName: formData.authorName,
      };

      const response = await articleAPI.createArticle(articleData);
      
      if (response.data.success) {
        setSuccess("Article published successfully!");
        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      } else {
        setError(response.data.message || "Failed to publish article");
      }
    } catch (err: any) {
      console.error("Article creation error:", err);
      setError("Failed to publish article. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = () => {
    // For now, just save to localStorage
    localStorage.setItem("articleDraft", JSON.stringify(formData));
    setSuccess("Draft saved successfully!");
    setTimeout(() => setSuccess(""), 3000);
  };

  const loadDraft = () => {
    const draft = localStorage.getItem("articleDraft");
    if (draft) {
      const parsedDraft = JSON.parse(draft);
      setFormData(parsedDraft);
      setSuccess("Draft loaded successfully!");
      setTimeout(() => setSuccess(""), 3000);
    }
  };

  if (!isAuthenticated || !user) {
    return null; // Will redirect in useEffect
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
      <div className="write-article-page">
        <div className="write-article-header">
          <h1>Write New Article</h1>
          <p>Share your knowledge and earn from your expertise</p>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form className="write-article-form" onSubmit={handleSubmit}>
          {/* Basic Information */}
          <section className="form-section">
            <h3>📝 Basic Information</h3>
            
            <div className="form-group">
              <label>Article Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="form-input"
                maxLength={100}
                required
              />
              <small>{formData.title.length}/100</small>
            </div>

            <div className="form-group">
              <label>Author Name *</label>
              <input
                type="text"
                name="authorName"
                value={formData.authorName}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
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
              <label>Price (USD) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handlePriceChange}
                className="form-input"
                min="0.99"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label>Article Summary *</label>
              <textarea
                name="summary"
                value={formData.summary}
                onChange={handleInputChange}
                className="form-input"
                rows={3}
                maxLength={300}
                required
              />
              <small>{formData.summary.length}/300</small>
            </div>

            <div className="form-group">
              <label>Cover Image URL</label>
              <input
                type="url"
                name="coverImage"
                value={formData.coverImage}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>
          </section>

          {/* Tags Section */}
          <section className="form-section">
            <h3>🏷️ Tags</h3>
            
            <div className="tags-input-container">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add tags (e.g., React, JavaScript)"
                className="form-input"
                onKeyPress={(e) =>
                  e.key === "Enter" && (e.preventDefault(), handleTagAdd())
                }
              />
              <button
                type="button"
                onClick={handleTagAdd}
                className="btn-secondary"
              >
                Add Tag
              </button>
            </div>

            {formData.tags && formData.tags.length > 0 && (
              <div className="tags-container">
                {formData.tags.map((tag, index) => (
                  <span key={index} className="tag">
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
          </section>

          {/* Content Section */}
          <section className="form-section">
            <h3>📄 Article Content</h3>
            
            <div className="content-mode-selector">
              <button
                type="button"
                className={contentMode === "write" ? "active" : ""}
                onClick={() => setContentMode("write")}
              >
                ✏️ Write Content
              </button>
              <button
                type="button"
                className={contentMode === "upload" ? "active" : ""}
                onClick={() => setContentMode("upload")}
              >
                📎 Upload File
              </button>
            </div>

            {contentMode === "write" ? (
              <div className="form-group">
                <label>Article Content *</label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  className="form-input content-textarea"
                  rows={15}
                  required
                />
                <small>{formData.content.length} characters (minimum 100)</small>
              </div>
            ) : (
              <div className="form-group">
                <label>Upload Document</label>
                <div className="file-upload-area">
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    accept=".txt,.md,.pdf"
                    className="file-input"
                  />
                  {selectedFile ? (
                    <div className="file-selected">
                      <span>{selectedFile.name}</span>
                      <small>({(selectedFile.size / 1024).toFixed(1)} KB)</small>
                    </div>
                  ) : (
                    <div className="file-placeholder">
                      <p>Click to select a file or drag and drop</p>
                      <small>Supported formats: TXT, MD, PDF (Max 5MB)</small>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Action Buttons */}
          <div className="form-actions">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="btn-secondary"
            >
              💾 Save Draft
            </button>
            <button
              type="button"
              onClick={loadDraft}
              className="btn-secondary"
            >
              📂 Load Draft
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="btn-cancel"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={loading}
            >
              {loading ? "Publishing..." : "🚀 Publish Article"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default WriteArticle;
