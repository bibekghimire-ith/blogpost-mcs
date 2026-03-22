import React, { useEffect, useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import { FiTrendingUp, FiClock, FiEye, FiHeart, FiMessageCircle, FiArrowRight } from 'react-icons/fi';
import CategoryNav from '../components/CategoryNav';
import NewsletterSignup from '../components/NewsletterSignup';
import { useSettings } from '../context/SettingsContext';
import { resolveMediaUrl } from '../utils/media';

const Home = () => {
  const { settings } = useSettings();
  const [posts, setPosts] = useState([]);
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsRes, trendingRes] = await Promise.all([
          postsAPI.getAllPosts(0, 12),
          postsAPI.getTrendingPosts()
        ]);
        setPosts(postsRes.data.content);
        setTrendingPosts(trendingRes.data?.slice(0, 4) || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <div className="bf-fade-in">
      {/* Hero Section */}
      <div className="bf-hero">
        <h1>Stay Ahead in Tech</h1>
        <p>Curated engineering insights, system design deep-dives, and the latest in software development.</p>
      </div>

      {/* Category Navigation */}
      <CategoryNav />

      {/* Trending Section */}
      {trendingPosts.length > 0 && (
        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <div className="bf-section-header">
            <h2 className="bf-section-title">
              <FiTrendingUp className="bf-section-title-icon" />
              Trending
            </h2>
            <Link to="/posts" className="bf-see-all">View all <FiArrowRight size={14} /></Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-lg)' }}>
            {trendingPosts.map((post) => (
              <Link key={post.id} to={`/posts/${post.slug}`} style={{ textDecoration: 'none' }}>
                <div className="bf-card hover-scale" style={{ height: '100%' }}>
                  {post.featuredImage && (
                    <img
                      src={resolveMediaUrl(post.featuredImage)}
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
                  <h3 style={{
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    margin: 'var(--space-sm) 0',
                    lineHeight: 1.4
                  }}>
                    {post.title}
                  </h3>
                  <div className="bf-article-card-meta">
                    <span className="bf-article-card-meta-item"><FiEye size={14} /> {post.viewCount}</span>
                    <span className="bf-article-card-meta-item"><FiHeart size={14} /> {post.likeCount || 0}</span>
                    <span className="bf-article-card-meta-item"><FiMessageCircle size={14} /> {post.commentCount || 0}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}


      {/* Newsletter Section */}
      {settings?.enable_newsletter === 'true' && (
        <section style={{ marginBottom: 'var(--space-2xl)' }}>
          <NewsletterSignup />
        </section>
      )}

      {/* Latest Articles */}
      <section>
        <div className="bf-section-header">
          <h2 className="bf-section-title">
            <FiClock className="bf-section-title-icon" />
            Latest Articles
          </h2>
          <Link to="/posts" className="bf-see-all">View all <FiArrowRight size={14} /></Link>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {posts.map((post) => (
            <Link key={post.id} to={`/posts/${post.slug}`} style={{ textDecoration: 'none' }}>
              <div className="bf-article-card">
                {post.featuredImage && (
                  <img src={resolveMediaUrl(post.featuredImage)} alt={post.title} className="bf-article-card-img" />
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
      </section>
    </div>
  );
};

export default Home;
