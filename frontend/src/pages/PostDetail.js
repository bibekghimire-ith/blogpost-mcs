import React, { useEffect, useState } from 'react';
import { Spinner, Form } from 'react-bootstrap';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { postsAPI, commentsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const PostDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const postRes = await postsAPI.getPostBySlug(slug);
        setPost(postRes.data);
        const commentsRes = await commentsAPI.getPostComments(postRes.data.id);
        setComments(commentsRes.data.content);
      } catch (error) {
        console.error('Error fetching post:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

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

  if (loading) {
    return <div className="text-center mt-5"><Spinner animation="border" variant="warning" /></div>;
  }

  if (!post) {
    return <div className="content-wrapper"><div className="text-danger">Post not found</div></div>;
  }

  return (
    <div className="content-wrapper">
      <div className="post-header">
        <div className="hn-title-row" style={{ fontSize: '1.2rem', marginBottom: '4px' }}>
          <span className="upvote">▲</span>
          <span className="hn-title" style={{ fontWeight: 'bold' }}>{post.title}</span>
          {post.category && (
            <span className="hn-domain">({post.category.name})</span>
          )}
        </div>
        <div className="hn-meta" style={{ fontSize: '0.8rem', paddingLeft: '15px' }}>
          <span>{post.viewCount} points</span> by{' '}
          <Link to={`/user/${post.author?.username}`}>{post.author?.username || 'unknown'}</Link>{' '}
          <span>
            {post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'recently'}
          </span>
          {user && (user.role === 'ADMIN' || user.role === 'SUPERUSER' || user.id === post.author?.id) && (
            <> | <span style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigate(`/admin/posts/edit/${post.slug}`)}>edit</span></>
          )}
        </div>
      </div>

      {post.featuredImage && (
        <div style={{ paddingLeft: '15px', marginTop: '15px', maxWidth: '800px' }}>
          <img
            src={post.featuredImage}
            alt={post.title}
            style={{
              width: '100%',
              maxHeight: '400px',
              objectFit: 'cover',
              borderRadius: '2px',
              border: '1px solid var(--border-color)'
            }}
          />
        </div>
      )}

      <div className="post-content" style={{ marginTop: '20px', paddingLeft: '15px' }}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </div>

      <div style={{ marginTop: '30px', paddingLeft: '15px' }}>
        {user ? (
          <Form onSubmit={handleAddComment} style={{ maxWidth: '600px' }}>
            <textarea
              className="hn-form-control"
              rows={4}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add your thoughts..."
            />
            <button className="hn-btn" type="submit" disabled={!commentText.trim()}>
              add comment
            </button>
          </Form>
        ) : (
          <div className="text-muted" style={{ fontSize: '0.9rem' }}>
            <Link to="/login" style={{ textDecoration: 'underline' }}>Login</Link> to join the discussion.
          </div>
        )}
      </div>

      <div style={{ marginTop: '40px' }}>
        {comments.map((comment) => (
          <div key={comment.id} className="hn-comment">
            <div className="hn-comment-meta">
              <span className="upvote">▲</span>
              <Link to={`/user/${comment.author?.username}`}>{comment.author?.username || 'unknown'}</Link>{' '}
              <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
            </div>
            <div style={{ paddingLeft: '15px', color: 'var(--text-main)' }}>
              {comment.content}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PostDetail;
