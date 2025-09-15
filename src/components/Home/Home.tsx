import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthUtils } from '../../utils/auth';
import { User } from '../../types';
import Navbar from '../Layout/Navbar';
import './Home.css';

const Home: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const currentUser = AuthUtils.getUser();
    const authenticated = AuthUtils.isAuthenticated();
    
    setUser(currentUser);
    setIsAuthenticated(authenticated);
  }, []);

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <div className="home-page">
      <Navbar 
        isAuthenticated={isAuthenticated} 
        user={user || undefined} 
        onLogout={handleLogout} 
      />
      
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <h1 className="hero-title">
              Welcome to <span className="brand-name">Article Hub</span>
            </h1>
            <p className="hero-subtitle">
              Discover, Read, and Purchase Quality Articles from Expert Authors
            </p>
            <p className="hero-description">
              Join our community of learners and content creators. Browse through a vast collection 
              of articles, purchase the ones you love, and build your personal knowledge library.
            </p>
            
            <div className="hero-actions">
              {!isAuthenticated ? (
                <>
                  <Link to="/signup" className="cta-primary">
                    Get Started
                  </Link>
                  <Link to="/articles" className="cta-secondary">
                    Browse Articles
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" className="cta-primary">
                    Go to Dashboard
                  </Link>
                  <Link to="/articles" className="cta-secondary">
                    Browse Articles
                  </Link>
                </>
              )}
            </div>
          </div>
          
          <div className="hero-image">
            <div className="hero-placeholder">
              <div className="book-icon">📚</div>
              <p>Your Articles Journey Starts Here</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-container">
          <h2 className="section-title">Why Choose Article Hub?</h2>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Discover Quality Content</h3>
              <p>Browse through curated articles from expert authors across various topics and genres.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Affordable Pricing</h3>
              <p>Purchase individual articles at fair prices set by authors. No subscriptions required.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📖</div>
              <h3>Personal Library</h3>
              <p>Build your personal collection of purchased articles and access them anytime, anywhere.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">✍️</div>
              <h3>For Publishers</h3>
              <p>Publish your content, set your prices, and earn from your knowledge and expertise.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure Payments</h3>
              <p>Safe and secure payment processing with industry-standard encryption.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Responsive Design</h3>
              <p>Access your content on any device - desktop, tablet, or mobile.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <h2>Ready to Get Started?</h2>
          <p>Join thousands of readers and publishers in our growing community.</p>
          
          {!isAuthenticated ? (
            <div className="cta-buttons">
              <Link to="/signup" className="cta-btn-primary">
                Sign Up Now
              </Link>
              <Link to="/login" className="cta-btn-secondary">
                Sign In
              </Link>
            </div>
          ) : (
            <div className="cta-buttons">
              <Link to="/articles" className="cta-btn-primary">
                Explore Articles
              </Link>
              {/* ✅ Updated: Use isPublisher instead of isAuthor */}
              {AuthUtils.isPublisher() && (
                <Link to="/write-article" className="cta-btn-secondary">
                  Write an Article
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>Article Hub</h3>
              <p>Your platform for quality articles and knowledge sharing.</p>
            </div>
            
            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/articles">Articles</Link></li>
                {!isAuthenticated && (
                  <>
                    <li><Link to="/login">Login</Link></li>
                    <li><Link to="/signup">Sign Up</Link></li>
                  </>
                )}
              </ul>
            </div>
            
            <div className="footer-section">
              <h4>For Publishers</h4>
              <ul>
                <li><Link to="/signup">Become a Publisher</Link></li>
                {/* ✅ Updated: Use isPublisher instead of isAuthor */}
                {isAuthenticated && AuthUtils.isPublisher() && (
                  <>
                    <li><Link to="/write-article">Write Article</Link></li>
                    <li><Link to="/my-articles">My Articles</Link></li>
                  </>
                )}
              </ul>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>&copy; 2024 Article Hub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
