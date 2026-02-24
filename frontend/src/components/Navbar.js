import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationsAPI } from '../services/api';
import { FiBell } from 'react-icons/fi';

const NavBar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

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
      // Optionally poll or use WebSockets here
      const interval = setInterval(fetchUnread, 60000); // 1 minute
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

  return (
    <nav className="hn-navbar">
      <div className="hn-navbar-nav">
        <Link to="/" className="hn-brand">
          <span className="hn-logo" title="ByteFeed">B</span>
          ByteFeed
        </Link>
        <Link to="/posts">new</Link>
        <span>|</span>
        <Link to="/">top</Link>
        <span>|</span>
        <form onSubmit={handleSearch} style={{ display: 'inline', margin: 0, padding: 0 }}>
          <input
            type="text"
            placeholder="search..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{
              width: '120px',
              padding: '2px 4px',
              fontSize: '11px',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-dark)',
              color: 'var(--text-main)',
              borderRadius: '2px'
            }}
          />
        </form>

        {user && (user.role === 'WRITER' || user.role === 'EDITOR' || user.role === 'ADMIN' || user.role === 'SUPERUSER') && (
          <>
            <span>|</span>
            <Link to="/admin/posts/create">submit</Link>
          </>
        )}
        {user && (user.role === 'ADMIN' || user.role === 'SUPERUSER') && (
          <>
            <span>|</span>
            <Link to="/admin">admin</Link>
          </>
        )}
      </div>

      <div className="hn-auth-nav">
        {user ? (
          <>
            <Link
              to="/notifications"
              className="notification-bell"
              style={{ position: 'relative', marginRight: '15px', color: unreadCount > 0 ? 'var(--hn-orange)' : 'inherit' }}
            >
              <FiBell size={16} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  backgroundColor: 'var(--hn-orange)',
                  color: 'white',
                  borderRadius: '50%',
                  padding: '2px 5px',
                  fontSize: '9px',
                  fontWeight: 'bold'
                }}>
                  {unreadCount}
                </span>
              )}
            </Link>
            <Link to="/profile" title={user.role} style={{ fontWeight: 'bold' }}>{user.username}</Link>
            <span> | </span>
            <span style={{ cursor: 'pointer' }} onClick={handleLogout}>logout</span>
          </>
        ) : (
          <>
            <Link to="/login">login</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
