import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, Form, Button } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { postsAPI, commentsAPI, categoriesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const PostDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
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
      <Row>
        <Col lg={8}>
          {/* Post Content */}
          <article>
            {post.featuredImage && (
              <img src={post.featuredImage} alt={post.title} className="img-fluid mb-4 rounded" />
            )}
            <h1 className="mb-3">{post.title}</h1>
            <div className="post-meta mb-4 text-muted">
              <small>
                By <strong>{post.author.username}</strong> | {formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })}
              </small>
            </div>

            {/* Post Stats */}
            <div className="d-flex gap-3 mb-4">
              <span>👁 {post.viewCount} views</span>
              <span>💬 {post.commentCount} comments</span>
              <Button
                variant={isLiked ? 'danger' : 'outline-danger'}
                size="sm"
                onClick={handleLike}
                disabled={!user}
              >
                ❤ {post.likeCount}
              </Button>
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
            <hr />
            <h3 className="mt-5 mb-4">Comments</h3>

            {user && (
              <Form onSubmit={handleAddComment} className="mb-4">
                <Form.Group>
                  <Form.Label>Add a comment</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write your comment here..."
                  />
                </Form.Group>
                <Button variant="primary" type="submit" className="mt-2">
                  Post Comment
                </Button>
              </Form>
            )}

            {comments.length > 0 ? (
              <div>
                {comments.map((comment) => (
                  <Card key={comment.id} className="mb-3">
                    <Card.Body>
                      <Card.Title className="fs-6">
                        <strong>{comment.author.username}</strong>
                        <small className="text-muted ms-2">
                          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                        </small>
                      </Card.Title>
                      <Card.Text>{comment.content}</Card.Text>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-muted">No comments yet. Be the first to comment!</p>
            )}
          </article>
        </Col>

        {/* Sidebar */}
        <Col lg={4}>
          <Card className="mb-4">
            <Card.Header>
              <Card.Title className="mb-0">Post Info</Card.Title>
            </Card.Header>
            <Card.Body>
              <p>
                <strong>Category:</strong> {post.category.name}
              </p>
              {post.subcategory && (
                <p>
                  <strong>Subcategory:</strong> {post.subcategory.name}
                </p>
              )}
              <p>
                <strong>Status:</strong> <span className="badge bg-success">{post.status}</span>
              </p>
              <p>
                <strong>Author:</strong> {post.author.username}
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PostDetail;
