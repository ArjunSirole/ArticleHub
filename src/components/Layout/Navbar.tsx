// src/components/Layout/Navbar.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { NavbarProps } from '../../types';
import { AuthUtils } from '../../utils/auth';
import './Navbar.css';

const Navbar: React.FC<NavbarProps> = ({ isAuthenticated, user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    AuthUtils.clearAuthData();
    if (onLogout) onLogout();
    navigate('/login');
  };

  const handleToggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isLoginPage = location.pathname === '/login';
  const isSignupPage = location.pathname === '/signup';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <h2>Article Hub</h2>
        </Link>

        <div className="navbar-menu">
          {/* Always show navigation links on login/signup pages */}
          {(isLoginPage || isSignupPage) && (
            <>
              <Link to="/" className="navbar-link">Home</Link>
              <Link to="/articles" className="navbar-link">Articles</Link>
              {!isLoginPage && (
                <Link to="/login" className="navbar-link">Login</Link>
              )}
              {!isSignupPage && (
                <Link to="/signup" className="navbar-link">Sign Up</Link>
              )}
            </>
          )}

          {/* Authenticated user navigation */}
          {isAuthenticated && user && !isLoginPage && !isSignupPage && (
            <>
              <Link to="/dashboard" className="navbar-link">Dashboard</Link>
              <Link to="/articles" className="navbar-link">Articles</Link>
              
              {/* All Users can access these features */}
              <Link to="/library" className="navbar-link">My Library</Link>

              {/* Admin-only features */}
              {AuthUtils.isAdmin() && (
                <>
                  <Link to="/admin/users" className="navbar-link">Manage Users</Link>
                  <Link to="/admin/articles" className="navbar-link">Manage Articles</Link>
                </>
              )}

              {/* User Dropdown */}
              <div className="navbar-user" ref={dropdownRef}>
                <div className="navbar-user-name" onClick={handleToggleDropdown}>
                  Welcome, {user.firstName}
                  <span className={`dropdown-arrow ${dropdownOpen ? 'open' : ''}`}>▼</span>
                </div>
                
                {dropdownOpen && (
                  <div className="navbar-dropdown">
                    <Link 
                      to="/profile" 
                      className="navbar-dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <span className="dropdown-icon">👤</span>
                      Profile
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="navbar-dropdown-item logout-button"
                    >
                      <span className="dropdown-icon">🚪</span>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Non-authenticated user navigation (except on login/signup pages) */}
          {!isAuthenticated && !isLoginPage && !isSignupPage && (
            <>
              <Link to="/articles" className="navbar-link">Articles</Link>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/signup" className="navbar-link">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
