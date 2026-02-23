import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchKeyword, setSearchKeyword] = useState('');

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
            <Link to="/profile" title={user.role}>{user.username}</Link>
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
