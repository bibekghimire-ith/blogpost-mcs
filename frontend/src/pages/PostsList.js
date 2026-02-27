import React, { useEffect, useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { FiEye, FiHeart, FiMessageCircle, FiChevronLeft, FiChevronRight, FiGrid, FiList } from 'react-icons/fi';
import CategoryNav from '../components/CategoryNav';

const PostsList = () => {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let response;
        if (selectedCategory) {
          response = await postsAPI.getPostsByCategory(selectedCategory, page, 12);
        } else {
          response = await postsAPI.getAllPosts(page, 12);
        }
        setPosts(response.data.content);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [page, selectedCategory]);

  if (loading && page === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <div className="bf-fade-in">
      <CategoryNav />

      {/* View toggle */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--space-lg)', gap: 'var(--space-xs)' }}>
        <button
          className={`bf-btn-ghost ${viewMode === 'list' ? 'active' : ''}`}
          onClick={() => setViewMode('list')}
          style={{ background: viewMode === 'list' ? 'var(--primary-light)' : 'transparent', color: viewMode === 'list' ? 'var(--primary)' : 'var(--text-muted)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md) 0 0 var(--radius-md)', padding: '6px 12px' }}
        >
          <FiList size={16} />
        </button>
        <button
          className={`bf-btn-ghost ${viewMode === 'grid' ? 'active' : ''}`}
          onClick={() => setViewMode('grid')}
          style={{ background: viewMode === 'grid' ? 'var(--primary-light)' : 'transparent', color: viewMode === 'grid' ? 'var(--primary)' : 'var(--text-muted)', border: '1px solid var(--border-color)', borderRadius: '0 var(--radius-md) var(--radius-md) 0', padding: '6px 12px' }}
        >
          <FiGrid size={16} />
        </button>
      </div>

      {/* Articles */}
      {viewMode === 'list' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {posts.map((post) => (
            <Link key={post.id} to={`/posts/${post.slug}`} style={{ textDecoration: 'none' }}>
              <div className="bf-article-card">
                {post.featuredImage && (
                  <img src={post.featuredImage.startsWith('http') ? post.featuredImage : `http://localhost:8085/${post.featuredImage}`} alt={post.title} className="bf-article-card-img" />
                )}
                <div className="bf-article-card-body">
                  {post.category && (
                    <span className="bf-article-card-category">{post.category.name}</span>
                  )}
                  <h3 className="bf-article-card-title">{post.title}</h3>
                  {post.excerpt && (
                    <p className="bf-article-card-excerpt">{post.excerpt}</p>
                  )}
                  <div className="bf-article-card-meta">
                    <span className="bf-article-card-meta-item">
                      by <strong>{post.author?.username || 'unknown'}</strong>
                    </span>
                    <span className="bf-article-card-meta-item">
                      {post.publishedAt
                        ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })
                        : 'recently'}
                    </span>
                    <span className="bf-article-card-meta-item"><FiEye size={14} /> {post.viewCount}</span>
                    <span className="bf-article-card-meta-item"><FiHeart size={14} /> {post.likeCount || 0}</span>
                    <span className="bf-article-card-meta-item"><FiMessageCircle size={14} /> {post.commentCount || 0}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-lg)' }}>
          {posts.map((post) => (
            <Link key={post.id} to={`/posts/${post.slug}`} style={{ textDecoration: 'none' }}>
              <div className="bf-card hover-scale" style={{ height: '100%' }}>
                {post.featuredImage && (
                  <img
                    src={post.featuredImage.startsWith('http') ? post.featuredImage : `http://localhost:8085/${post.featuredImage}`}
                    alt={post.title}
                    style={{
                      width: '100%',
                      height: '160px',
                      objectFit: 'cover',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: 'var(--space-md)'
                    }}
                  />
                )}
                {post.category && (
                  <span className="bf-article-card-category">{post.category.name}</span>
                )}
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 'var(--space-sm) 0', lineHeight: 1.4 }}>
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.excerpt}
                  </p>
                )}
                <div className="bf-article-card-meta" style={{ marginTop: 'auto' }}>
                  <span className="bf-article-card-meta-item"><FiEye size={14} /> {post.viewCount}</span>
                  <span className="bf-article-card-meta-item"><FiHeart size={14} /> {post.likeCount || 0}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'var(--space-md)',
          marginTop: 'var(--space-2xl)',
          paddingBottom: 'var(--space-lg)'
        }}>
          <button
            className="bf-btn bf-btn-secondary bf-btn-sm"
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
            style={{ opacity: page === 0 ? 0.5 : 1 }}
          >
            <FiChevronLeft size={16} /> Previous
          </button>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Page {page + 1} of {totalPages}
          </span>
          <button
            className="bf-btn bf-btn-secondary bf-btn-sm"
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages - 1}
            style={{ opacity: page >= totalPages - 1 ? 0.5 : 1 }}
          >
            Next <FiChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default PostsList;
