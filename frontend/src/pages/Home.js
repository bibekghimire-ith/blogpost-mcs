import React, { useEffect, useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';
import CategoryNav from '../components/CategoryNav';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await postsAPI.getAllPosts(0, 30);
        setPosts(response.data.content);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center mt-5"><Spinner animation="border" variant="warning" /></div>;
  }

  return (
    <div className="content-wrapper">
      <CategoryNav />
      <div className="hn-list">
        {posts.map((post, index) => (
          <div key={post.id} className="hn-item">
            <div className="hn-item-number">{index + 1}.</div>
            {post.featuredImage && (
              <img src={post.featuredImage} alt="" className="hn-item-thumbnail" />
            )}
            <div className="hn-item-content">
              <div className="hn-title-row">
                <span className="upvote">▲</span>
                <Link to={`/posts/${post.slug}`} className="hn-title">
                  {post.title}
                </Link>
                {post.category && (
                  <Link to={`/category/${post.category.slug}`} className="category-badge">
                    {post.category.name}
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

      <div style={{ marginTop: '20px', paddingLeft: '35px' }}>
        <Link to="/posts" className="text-muted" style={{ fontWeight: 'bold' }}>More</Link>
      </div>
    </div>
  );
};

export default Home;
