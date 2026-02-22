import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';
import { FiTrendingUp, FiFolder, FiClock, FiEye, FiArrowRight } from 'react-icons/fi';
import './Home.css';

const Home = () => {
  const [trending, setTrending] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trendingRes, categoriesRes, postsRes] = await Promise.all([
          postsAPI.getTrendingPosts(),
          categoriesAPI.getAllCategories(),
          postsAPI.getAllPosts(0, 6),
        ]);
        setTrending(trendingRes.data);
        setCategories(categoriesRes.data);
        setRecentPosts(postsRes.data.content);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center mt-5"><Spinner animation="border" /></div>;
  }

  return (
    <Container className="py-5">
      {/* Trending Section */}
      <section className="mb-5">
        <div className="d-flex align-items-center gap-2 mb-4">
          <FiTrendingUp className="text-primary fs-4" />
          <h2 className="mb-0 fs-3">Trending Posts</h2>
        </div>
        <Row className="g-4">
          {trending.map((post) => (
            <Col lg={4} md={6} key={post.id}>
              <Card className="h-100 border-0">
                <div className="position-relative overflow-hidden" style={{ aspectRatio: '16/9' }}>
                  {post.featuredImage ? (
                    <Card.Img
                      variant="top"
                      src={post.featuredImage}
                      alt={post.title}
                      style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                    />
                  ) : (
                    <div className="w-100 h-100 bg-secondary d-flex align-items-center justify-content-center text-muted">
                      No Image
                    </div>
                  )}
                  {post.category && (
                    <Badge bg="primary" className="position-absolute top-0 end-0 m-3 shadow-sm">
                      {post.category.name}
                    </Badge>
                  )}
                </div>
                <Card.Body className="d-flex flex-column">
                  <Card.Title className="fs-5 mb-3 lh-base">{post.title}</Card.Title>
                  <Card.Text className="text-muted small mb-4 flex-grow-1">
                    {post.excerpt && post.excerpt.length > 100
                      ? `${post.excerpt.substring(0, 100)}...`
                      : post.excerpt}
                  </Card.Text>
                  <Link to={`/posts/${post.slug}`} className="d-inline-flex align-items-center gap-2 text-primary fw-medium text-decoration-none mt-auto">
                    Read Article <FiArrowRight />
                  </Link>
                </Card.Body>
                <Card.Footer className="d-flex justify-content-between align-items-center text-muted small pb-3 pt-0 border-0">
                  <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
                  <span className="d-flex align-items-center gap-1">
                    <FiEye /> {post.viewCount}
                  </span>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      {/* Categories Section */}
      <section className="mb-5 py-4">
        <div className="d-flex align-items-center gap-2 mb-4">
          <FiFolder className="text-primary fs-4" />
          <h2 className="mb-0 fs-3">Explore Categories</h2>
        </div>
        <Row className="g-3">
          {categories.slice(0, 6).map((category) => (
            <Col lg={2} md={4} sm={6} key={category.id}>
              <Link to={`/category/${category.slug}`} className="text-decoration-none d-block h-100">
                <div className="p-3 text-center rounded bg-surface border border-secondary h-100 d-flex flex-column justify-content-center align-items-center transition-all hover-glow" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  <span className="fw-medium text-light">{category.name}</span>
                </div>
              </Link>
            </Col>
          ))}
        </Row>
      </section>

      {/* Recent Posts Section */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-end mb-4 border-bottom border-secondary pb-3">
          <div className="d-flex align-items-center gap-2">
            <FiClock className="text-primary fs-4" />
            <h2 className="mb-0 fs-3">Latest News</h2>
          </div>
          <Link to="/posts" className="btn btn-outline-primary btn-sm rounded-pill px-3">
            View All
          </Link>
        </div>

        <Row className="g-4">
          {recentPosts.map((post) => (
            <Col lg={6} key={post.id}>
              <Card className="h-100 border-0 overflow-hidden">
                <Row className="g-0 h-100">
                  <Col md={5} className="position-relative">
                    {post.featuredImage ? (
                      <div
                        className="h-100 w-100"
                        style={{
                          backgroundImage: `url(${post.featuredImage})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          minHeight: '200px'
                        }}
                      />
                    ) : (
                      <div className="h-100 w-100 bg-secondary d-flex align-items-center justify-content-center text-muted" style={{ minHeight: '200px' }}>
                        No Image
                      </div>
                    )}
                  </Col>
                  <Col md={7}>
                    <Card.Body className="d-flex flex-column h-100">
                      {post.category && (
                        <div className="mb-2">
                          <Badge bg="primary" className="fw-normal">{post.category.name}</Badge>
                        </div>
                      )}
                      <Card.Title className="fs-5 lh-base mb-3">{post.title}</Card.Title>

                      <div className="mt-auto pt-3 d-flex justify-content-between align-items-center border-top border-secondary opacity-75">
                        <small className="text-muted d-flex align-items-center gap-1">
                          By <span className="text-light">{post.author?.username || 'Unknown'}</span>
                        </small>
                        <Link to={`/posts/${post.slug}`} className="text-primary text-decoration-none small fw-medium">
                          Read <FiArrowRight />
                        </Link>
                      </div>
                    </Card.Body>
                  </Col>
                </Row>
              </Card>
            </Col>
          ))}
        </Row>
      </section>
    </Container>
  );
};

export default Home;
