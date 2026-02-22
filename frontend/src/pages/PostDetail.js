import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, Form, Button, Badge } from 'react-bootstrap';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { postsAPI, commentsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { FiEye, FiHeart, FiMessageCircle, FiUser, FiClock, FiTag, FiCornerDownRight, FiEdit } from 'react-icons/fi';

const PostDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const postRes = await postsAPI.getPostBySlug(slug);
        setPost(postRes.data);
        setIsLiked(postRes.data.likedByUsers?.includes(user?.id) || false);

        const commentsRes = await commentsAPI.getPostComments(postRes.data.id);
        setComments(commentsRes.data.content);
      } catch (error) {
        console.error('Error fetching post:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug, user]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const response = await commentsAPI.createComment(post.id, {
        content: commentText,
        parentCommentId: null,
      });
      setComments([...comments, response.data]);
      setCommentText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleLike = async () => {
    try {
      if (isLiked) {
        await postsAPI.unlikePost(post.id);
        setPost({ ...post, likeCount: post.likeCount - 1 });
      } else {
        await postsAPI.likePost(post.id);
        setPost({ ...post, likeCount: post.likeCount + 1 });
      }
      setIsLiked(!isLiked);
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  if (loading) {
    return <div className="text-center mt-5"><Spinner animation="border" /></div>;
  }

  if (!post) {
    return <Container className="mt-5"><div className="alert alert-danger">Post not found</div></Container>;
  }

  return (
    <Container className="py-5">
      <Row className="g-5">
        <Col lg={8}>
          {/* Post Content */}
          <article className="bg-surface rounded p-4 p-md-5 border border-secondary shadow-sm">
            {post.featuredImage && (
              <div className="mb-4 rounded overflow-hidden shadow-sm" style={{ maxHeight: '400px' }}>
                <img src={post.featuredImage} alt={post.title} className="w-100 h-100" style={{ objectFit: 'cover' }} />
              </div>
            )}

            {post.category && (
              <Badge bg="primary" className="mb-3 px-3 py-2 fw-medium fs-6 rounded-pill">
                {post.category.name}
              </Badge>
            )}

            <h1 className="mb-4 fw-bold lh-sm text-white" style={{ fontSize: '2.5rem' }}>{post.title}</h1>

            <div className="d-flex flex-wrap align-items-center gap-4 mb-4 pb-4 border-bottom border-secondary text-muted">
              <div className="d-flex align-items-center gap-2">
                <div className="bg-primary bg-opacity-25 p-2 rounded-circle text-primary">
                  <FiUser size={18} />
                </div>
                <span className="fw-medium text-light">{post.author?.username || 'Unknown'}</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <FiClock size={18} />
                <span>{formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })}</span>
              </div>

              {user && (user.role === 'ADMIN' || user.role === 'SUPERUSER' || user.id === post.author.id) && (
                <div className="ms-auto">
                  <Button
                    variant="outline-warning"
                    size="sm"
                    className="d-flex align-items-center gap-2 rounded-pill px-3"
                    onClick={() => navigate(`/admin/posts/edit/${post.slug}`)}
                  >
                    <FiEdit /> Edit Post
                  </Button>
                </div>
              )}
            </div>

            {/* Post Content */}
            <div className="post-content mb-5">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mb-5">
                <FiTag className="text-muted mt-1" />
                {post.tags.map((tag) => (
                  <Badge key={tag.id} bg="secondary" text="light" className="fw-normal bg-opacity-50">
                    #{tag.name}
                  </Badge>
                ))}
              </div>
            )}

            {/* Post Action Stats */}
            <div className="d-flex flex-wrap align-items-center gap-4 py-3 border-top border-bottom border-secondary mb-5 bg-dark bg-opacity-25 rounded px-3">
              <span className="d-flex align-items-center gap-2 text-muted fw-medium">
                <FiEye className="text-primary" size={20} /> {post.viewCount} Views
              </span>
              <span className="d-flex align-items-center gap-2 text-muted fw-medium">
                <FiMessageCircle className="text-info" size={20} /> {post.commentCount} Comments
              </span>
              <div className="ms-auto">
                <Button
                  variant={isLiked ? 'danger' : 'outline-danger'}
                  className="d-flex align-items-center gap-2 rounded-pill px-4"
                  onClick={handleLike}
                  disabled={!user}
                >
                  <FiHeart size={18} className={isLiked ? "text-white" : ""} fill={isLiked ? "currentColor" : "none"} />
                  {isLiked ? 'Liked' : 'Like'} ({post.likeCount})
                </Button>
              </div>
            </div>

            {/* Post Content */}
            <div className="post-content mb-4">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mb-4">
                {post.tags.map((tag) => (
                  <span key={tag.id} className="badge bg-info me-2">
                    {tag.name}
                  </span>
                ))}
              </div>
            )}

            {/* Comments Section */}
            <div className="mt-5">
              <h3 className="mb-4 d-flex align-items-center gap-2">
                <FiMessageCircle className="text-primary" /> Discussion ({comments.length})
              </h3>

              {user ? (
                <Card className="mb-5 border-0 shadow-sm bg-dark">
                  <Card.Body>
                    <Form onSubmit={handleAddComment}>
                      <Form.Group className="mb-3">
                        <Form.Label className="d-flex align-items-center gap-2 text-muted">
                          <FiCornerDownRight /> Add your voice to the conversation
                        </Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="What are your thoughts?"
                          className="bg-surface text-light border-secondary"
                        />
                      </Form.Group>
                      <div className="d-flex justify-content-end">
                        <Button variant="primary" type="submit" disabled={!commentText.trim()} className="rounded-pill px-4">
                          Post Comment
                        </Button>
                      </div>
                    </Form>
                  </Card.Body>
                </Card>
              ) : (
                <div className="mb-5 p-4 bg-dark rounded border border-secondary text-center">
                  <p className="text-muted mb-3">Join the conversation to share your thoughts.</p>
                  <Link to="/login" className="btn btn-outline-primary rounded-pill px-4">Log in to comment</Link>
                </div>
              )}

              {comments.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {comments.map((comment) => (
                    <Card key={comment.id} className="border-secondary bg-surface shadow-sm opacity-90 transition-all hover-opacity-100">
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <Card.Title className="fs-6 mb-0 d-flex align-items-center gap-2 text-white">
                            <div className="bg-secondary bg-opacity-25 p-1 rounded-circle text-muted">
                              <FiUser size={14} />
                            </div>
                            {comment.author?.username || 'Unknown'}
                          </Card.Title>
                          <small className="text-muted" style={{ fontSize: '0.8rem' }}>
                            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                          </small>
                        </div>
                        <Card.Text className="text-light mt-3 ps-4 border-start border-2 border-primary border-opacity-25 ms-2">
                          {comment.content}
                        </Card.Text>
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5 bg-dark rounded border border-secondary border-opacity-50 text-muted">
                  <FiMessageCircle size={32} className="mb-3 opacity-50" />
                  <p className="mb-0">No comments yet. Be the first to share your thoughts!</p>
                </div>
              )}
            </div>
          </article>
        </Col>

        {/* Sidebar */}
        <Col lg={4}>
          <div className="sticky-top" style={{ top: '100px' }}>
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header className="bg-transparent border-bottom border-secondary py-3">
                <Card.Title className="mb-0 fs-5 fw-bold d-flex align-items-center gap-2 text-white">
                  Article Details
                </Card.Title>
              </Card.Header>
              <Card.Body className="p-4 d-flex flex-column gap-3">
                <div>
                  <small className="text-muted text-uppercase fw-medium tracking-wide d-block mb-1">Category</small>
                  <Badge bg="primary" className="fw-normal p-2 fs-6">{post.category?.name}</Badge>
                </div>
                {post.subcategory && (
                  <div>
                    <small className="text-muted text-uppercase fw-medium tracking-wide d-block mb-1">Subcategory</small>
                    <span className="text-light">{post.subcategory.name}</span>
                  </div>
                )}
                <div>
                  <small className="text-muted text-uppercase fw-medium tracking-wide d-block mb-1">Status</small>
                  <Badge bg="success" className="bg-opacity-25 text-success border border-success fw-normal p-2">{post.status}</Badge>
                </div>
                <div>
                  <small className="text-muted text-uppercase fw-medium tracking-wide d-block mb-1">Written By</small>
                  <div className="d-flex align-items-center gap-2 mt-1">
                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '32px', height: '32px' }}>
                      {post.author?.username?.charAt(0).toUpperCase()}
                    </div>
                    <span className="fw-medium text-white">{post.author?.username}</span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default PostDetail;
