import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, Button, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';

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
      <h1 className="mb-4">📰 All Posts</h1>

      {/* Filter */}
      <Form className="mb-4">
        <Form.Group>
          <Form.Label>Filter by Category:</Form.Label>
          <Form.Select value={selectedCategory} onChange={handleCategoryChange}>
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
      </Form>

      {/* Posts Grid */}
      <Row>
        {posts.map((post) => (
          <Col md={6} key={post.id} className="mb-4">
            <Card className="h-100">
              {post.featuredImage && <Card.Img variant="top" src={post.featuredImage} alt={post.title} />}
              <Card.Body>
                <Card.Title>{post.title}</Card.Title>
                <Card.Text className="text-muted">{post.excerpt}</Card.Text>
                <div className="mb-2">
                  <small className="badge bg-primary">{post.category.name}</small>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <small className="text-muted">
                    👁 {post.viewCount} | ❤ {post.likeCount} | 💬 {post.commentCount}
                  </small>
                  <Link to={`/posts/${post.slug}`} className="btn btn-primary btn-sm">
                    Read
                  </Link>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Pagination */}
      <nav className="mt-4">
        <ul className="pagination justify-content-center">
          <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPage(page - 1)} disabled={page === 0}>
              Previous
            </button>
          </li>
          {[...Array(totalPages)].map((_, i) => (
            <li key={i} className={`page-item ${page === i ? 'active' : ''}`}>
              <button className="page-link" onClick={() => setPage(i)}>
                {i + 1}
              </button>
            </li>
          ))}
          <li className={`page-item ${page === totalPages - 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPage(page + 1)} disabled={page === totalPages - 1}>
              Next
            </button>
          </li>
        </ul>
      </nav>
    </Container>
  );
};

export default PostsList;
