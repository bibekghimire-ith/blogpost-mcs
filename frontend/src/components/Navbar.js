import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationsAPI } from '../services/api';
import { FiBell, FiSearch, FiSun, FiMoon, FiMenu, FiX } from 'react-icons/fi';

const NavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      const fetchUnread = async () => {
        try {
          const res = await notificationsAPI.getUnreadCount();
          setUnreadCount(res.data);
        } catch (error) {
          console.error('Error fetching unread notifications:', error);
        }
      };
      fetchUnread();
      const interval = setInterval(fetchUnread, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchKeyword)}`);
      setSearchKeyword('');
    }
  };

  const isActive = (path) => location.pathname === path;

  const getUserInitial = () => {
    if (user?.username) return user.username.charAt(0).toUpperCase();
    return '?';
  };

  return (
    <nav className="bf-navbar">
      <div className="bf-navbar-left">
        <Link to="/" className="bf-brand">
          <span className="bf-logo">B</span>
          ByteFeed
        </Link>

        <div className="bf-nav-links">
          <Link to="/" className={`bf-nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
          <Link to="/posts" className={`bf-nav-link ${isActive('/posts') ? 'active' : ''}`}>Latest</Link>
          {user && (user.role === 'WRITER' || user.role === 'EDITOR' || user.role === 'ADMIN' || user.role === 'SUPERUSER') && (
            <Link to="/admin/posts/create" className={`bf-nav-link ${isActive('/admin/posts/create') ? 'active' : ''}`}>Write</Link>
          )}
          {user && (user.role === 'ADMIN' || user.role === 'SUPERUSER') && (
            <Link to="/admin" className={`bf-nav-link ${isActive('/admin') ? 'active' : ''}`}>Admin</Link>
          )}
        </div>
      </div>

      <div className="bf-navbar-right">
        <form onSubmit={handleSearch} className="bf-search">
          <FiSearch className="bf-search-icon" />
          <input
            type="text"
            placeholder="Search articles..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
        </form>

        <button className="bf-theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
          {theme === 'light' ? <FiMoon size={18} /> : <FiSun size={18} />}
        </button>

        {user ? (
          <>
            <Link to="/notifications" className="bf-notification-bell" title="Notifications">
              <FiBell size={18} />
              {unreadCount > 0 && (
                <span className="bf-notification-badge">{unreadCount}</span>
              )}
            </Link>

            <div style={{ position: 'relative' }}>
              <button
                className="bf-user-btn"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <span className="bf-user-avatar">{getUserInitial()}</span>
                {user.username}
              </button>

              {mobileMenuOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '8px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  minWidth: '180px',
                  zIndex: 1001,
                  overflow: 'hidden'
                }}>
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      display: 'block',
                      padding: '10px 16px',
                      color: 'var(--text-primary)',
                      fontSize: '0.9rem',
                      borderBottom: '1px solid var(--border-color)'
                    }}
                  >
                    Profile
                  </Link>
                  <span
                    onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                    style={{
                      display: 'block',
                      padding: '10px 16px',
                      color: 'var(--danger)',
                      fontSize: '0.9rem',
                      cursor: 'pointer'
                    }}
                  >
                    Logout
                  </span>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link to="/login" className="bf-btn-login">Sign In</Link>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
