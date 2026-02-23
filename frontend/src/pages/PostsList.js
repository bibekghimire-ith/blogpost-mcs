import React, { useEffect, useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';

const PostsList = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const categoriesRes = await categoriesAPI.getAllCategories();
        setCategories(categoriesRes.data);

        let response;
        if (selectedCategory) {
          response = await postsAPI.getPostsByCategory(selectedCategory, page, 30);
        } else {
          response = await postsAPI.getAllPosts(page, 30);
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

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    setPage(0);
  };

  if (loading && page === 0) {
    return <div className="text-center mt-5"><Spinner animation="border" variant="warning" /></div>;
  }

  return (
    <div className="content-wrapper">
      <div style={{ marginBottom: '15px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        Filter:
        <select
          value={selectedCategory}
          onChange={handleCategoryChange}
          style={{
            marginLeft: '10px',
            backgroundColor: 'var(--bg-dark)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)',
            fontSize: '0.8rem',
            padding: '2px 5px'
          }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="hn-list">
        {posts.map((post, index) => (
          <div key={post.id} className="hn-item">
            <div className="hn-item-number">{page * 30 + index + 1}.</div>
            <div className="hn-item-content">
              <div className="hn-title-row">
                <span className="upvote">▲</span>
                <Link to={`/posts/${post.slug}`} className="hn-title">
                  {post.title}
                </Link>
                {post.category && (
                  <Link to={`/category/${post.category.slug}`} className="hn-domain">
                    ({post.category.name})
                  </Link>
                )}
              </div>
              <div className="hn-meta">
                <span>{post.viewCount} points</span> by{' '}
                <Link to={`/user/${post.author?.username}`}>{post.author?.username || 'unknown'}</Link>{' '}
                <span>
                  {post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'recently'}
                </span>{' '}
                | <Link to={`/posts/${post.slug}`}>{post.commentCount || 0} comments</Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div style={{ marginTop: '20px', paddingLeft: '35px', display: 'flex', gap: '10px' }}>
          {page > 0 && (
            <button
              onClick={() => setPage(page - 1)}
              style={{ background: 'none', border: 'none', color: 'var(--text-main)', fontWeight: 'bold', cursor: 'pointer', padding: 0 }}
            >
              &lt; Prev
            </button>
          )}
          {page < totalPages - 1 && (
            <button
              onClick={() => setPage(page + 1)}
              style={{ background: 'none', border: 'none', color: 'var(--text-main)', fontWeight: 'bold', cursor: 'pointer', padding: 0 }}
            >
              More
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PostsList;
