import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';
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
        <h2 className="mb-4">🔥 Trending Posts</h2>
        <Row>
          {trending.map((post) => (
            <Col md={4} key={post.id} className="mb-4">
              <Card className="h-100 trending-card">
                {post.featuredImage && <Card.Img variant="top" src={post.featuredImage} alt={post.title} />}
                <Card.Body>
                  <Card.Title>{post.title}</Card.Title>
                  <Card.Text className="text-muted small">{post.excerpt}</Card.Text>
                  <Link to={`/posts/${post.slug}`} className="btn btn-primary btn-sm">
                    Read More
                  </Link>
                </Card.Body>
                <Card.Footer className="bg-transparent border-top-0">
                  <small className="text-muted">👁 {post.viewCount} views</small>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      {/* Categories Section */}
      <section className="mb-5">
        <h2 className="mb-4">📂 Categories</h2>
        <Row>
          {categories.slice(0, 5).map((category) => (
            <Col md={2.4} sm={6} key={category.id} className="mb-3">
              <Link to={`/category/${category.slug}`} className="text-decoration-none">
                <Card className="category-card text-center h-100">
                  <Card.Body>
                    <Card.Title className="fs-6">{category.name}</Card.Title>
                  </Card.Body>
                </Card>
              </Link>
            </Col>
          ))}
        </Row>
      </section>

      {/* Recent Posts Section */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>📰 Recent Posts</h2>
          <Link to="/posts" className="btn btn-outline-primary">
            View All
          </Link>
        </div>
        <Row>
          {recentPosts.map((post) => (
            <Col md={6} key={post.id} className="mb-4">
              <Card className="h-100 post-card">
                <Row className="g-0">
                  {post.featuredImage && (
                    <Col md={4}>
                      <Card.Img src={post.featuredImage} alt={post.title} />
                    </Col>
                  )}
                  <Col md={post.featuredImage ? 8 : 12}>
                    <Card.Body>
                      <Card.Title>{post.title}</Card.Title>
                      <Card.Text className="text-muted small">{post.excerpt}</Card.Text>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">By {post.author.username}</small>
                        <Link to={`/posts/${post.slug}`} className="btn btn-primary btn-sm">
                          Read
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
