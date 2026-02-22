import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, Form, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';
import { FiEye, FiHeart, FiMessageCircle, FiArrowRight, FiFilter, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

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
          response = await postsAPI.getPostsByCategory(selectedCategory, page, 10);
        } else {
          response = await postsAPI.getAllPosts(page, 10);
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

  if (loading) {
    return <div className="text-center mt-5"><Spinner animation="border" /></div>;
  }

  return (
    <Container className="py-5">
      <div className="d-flex justify-content-between align-items-end mb-4 border-bottom border-secondary pb-3">
        <h1 className="mb-0 fs-2 fw-bold">📰 All Posts</h1>

        {/* Filter */}
        <Form className="d-flex align-items-center gap-2">
          <FiFilter className="text-muted" />
          <Form.Select
            value={selectedCategory}
            onChange={handleCategoryChange}
            className="form-select-sm border-secondary shadow-sm"
            style={{ minWidth: '180px', borderRadius: 'var(--radius-md)' }}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Form.Select>
        </Form>
      </div>

      {/* Posts Grid */}
      <Row className="g-4">
        {posts.map((post) => (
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
                <span className="d-flex align-items-center gap-3">
                  <span className="d-flex align-items-center gap-1"><FiEye /> {post.viewCount}</span>
                  <span className="d-flex align-items-center gap-1"><FiHeart /> {post.likeCount}</span>
                  <span className="d-flex align-items-center gap-1"><FiMessageCircle /> {post.commentCount}</span>
                </span>
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav className="mt-5 d-flex justify-content-center">
          <div className="pagination shadow-sm rounded-pill overflow-hidden bg-surface border border-secondary">
            <button
              className={`page-link border-0 bg-transparent py-2 px-3 ${page === 0 ? 'text-muted' : 'text-primary'}`}
              onClick={() => setPage(page - 1)}
              disabled={page === 0}
            >
              <FiChevronLeft size={20} />
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                className={`page-link border-0 py-2 px-3 fw-medium ${page === i ? 'bg-primary text-white' : 'bg-transparent text-muted'}`}
                onClick={() => setPage(i)}
              >
                {i + 1}
              </button>
            ))}
            <button
              className={`page-link border-0 bg-transparent py-2 px-3 ${page === totalPages - 1 ? 'text-muted' : 'text-primary'}`}
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages - 1}
            >
              <FiChevronRight size={20} />
            </button>
          </div>
        </nav>
      )}
    </Container>
  );
};

export default PostsList;
