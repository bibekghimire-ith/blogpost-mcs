import React, { useState } from 'react';
import { Navbar, Nav, Container, Button, Dropdown } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiSearch, FiUser, FiLogOut, FiEdit3, FiSettings, FiAlignLeft } from 'react-icons/fi';
import './Navbar.css';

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
    <Navbar expand="lg" sticky="top" className="navbar">
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
          <FiAlignLeft size={24} className="text-primary" />
          <span>News Portal</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center gap-3">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            <Nav.Link as={Link} to="/posts">All Posts</Nav.Link>

            <form onSubmit={handleSearch} className="d-flex ms-2 align-items-center position-relative">
              <input
                type="text"
                placeholder="Search articles..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="form-control form-control-sm pe-4"
                style={{ width: '200px', borderRadius: '20px' }}
              />
              <FiSearch
                size={16}
                className="text-muted position-absolute"
                style={{ right: '12px', cursor: 'text' }}
              />
            </form>

            {user ? (
              <Dropdown align="end">
                <Dropdown.Toggle variant="outline-primary" id="dropdown-basic" className="d-flex align-items-center gap-2 rounded-pill px-3">
                  <FiUser size={16} /> <span>{user.username}</span>
                </Dropdown.Toggle>
                <Dropdown.Menu className="mt-2 text-small shadow">
                  <Dropdown.Item as={Link} to="/profile" className="d-flex align-items-center gap-2">
                    <FiUser size={16} /> Profile
                  </Dropdown.Item>
                  {user.role === 'WRITER' || user.role === 'EDITOR' || user.role === 'ADMIN' ? (
                    <Dropdown.Item as={Link} to="/admin/posts/create" className="d-flex align-items-center gap-2 text-primary">
                      <FiEdit3 size={16} /> Create Post
                    </Dropdown.Item>
                  ) : null}
                  {(user.role === 'ADMIN' || user.role === 'SUPERUSER') && (
                    <Dropdown.Item as={Link} to="/admin" className="d-flex align-items-center gap-2 text-warning">
                      <FiSettings size={16} /> Admin Panel
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout} className="d-flex align-items-center gap-2 text-danger">
                    <FiLogOut size={16} /> Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <div className="d-flex gap-2">
                <Button as={Link} to="/login" variant="outline-primary" className="rounded-pill px-4">
                  Login
                </Button>
                <Button as={Link} to="/register" variant="primary" className="rounded-pill px-4 text-white">
                  Join
                </Button>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavBar;
