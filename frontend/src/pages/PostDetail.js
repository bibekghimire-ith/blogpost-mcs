import React, { useEffect, useState } from 'react';
import { Spinner, Form } from 'react-bootstrap';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { postsAPI, commentsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { FiHeart, FiMessageCircle, FiEye, FiClock, FiEdit, FiArrowLeft, FiCornerDownRight, FiX } from 'react-icons/fi';

const PostDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const postRes = await postsAPI.getPostBySlug(slug);
        const postData = postRes.data;
        setPost(postData);
        setIsLiked(postData.isLikedByUser || false);
        setLikeCount(postData.likeCount || 0);

        const commentsRes = await commentsAPI.getPostComments(postData.id);
        setComments(commentsRes.data.content);
      } catch (error) {
        console.error('Error fetching post:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  const handlePostLike = async () => {
    if (!user) return navigate('/login');
    try {
      if (isLiked) {
        await postsAPI.unlikePost(post.id);
        setIsLiked(false);
        setLikeCount(prev => prev - 1);
      } else {
        await postsAPI.likePost(post.id);
        setIsLiked(true);
        setLikeCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const response = await commentsAPI.createComment(post.id, {
        content: commentText,
        parentCommentId: null,
      });
      setComments([response.data, ...comments]);
      setCommentText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spinner animation="border" />
      </div>
    );
  }

  if (!post) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
        <h2 style={{ color: 'var(--text-muted)' }}>Post not found</h2>
        <Link to="/" className="bf-btn bf-btn-primary" style={{ marginTop: 'var(--space-md)', display: 'inline-flex', textDecoration: 'none', color: 'white' }}>
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <div className="bf-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Back link */}
      <Link to="/posts" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 'var(--space-lg)' }}>
        <FiArrowLeft size={14} /> Back to articles
      </Link>

      {/* Post Header */}
      <header className="post-header" style={{ marginBottom: 'var(--space-xl)' }}>
        {post.category && (
          <Link to={`/category/${post.category.slug}`} className="bf-article-card-category" style={{ marginBottom: 'var(--space-md)', display: 'inline-flex' }}>
            {post.category.name}
          </Link>
        )}
        <h1 style={{ marginTop: 'var(--space-sm)' }}>{post.title}</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)', marginTop: 'var(--space-md)', flexWrap: 'wrap' }}>
          {/* Author */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <span className="bf-user-avatar" style={{ width: '36px', height: '36px', fontSize: '0.85rem' }}>
              {post.author?.username?.charAt(0).toUpperCase() || '?'}
            </span>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                {post.author?.username || 'Unknown'}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FiClock size={12} />
                {post.publishedAt
                  ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })
                  : 'recently'}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><FiEye size={14} /> {post.viewCount}</span>
            <button
              onClick={handlePostLike}
              className={`bf-comment-action ${isLiked ? 'liked' : ''}`}
              style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}
            >
              <FiHeart size={14} style={{ fill: isLiked ? 'var(--primary)' : 'none' }} /> {likeCount}
            </button>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><FiMessageCircle size={14} /> {comments.length}</span>
            {user && (user.role === 'ADMIN' || user.role === 'SUPERUSER' || user.id === post.author?.id) && (
              <button
                onClick={() => navigate(`/admin/posts/edit/${post.slug}`)}
                className="bf-btn bf-btn-ghost bf-btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <FiEdit size={14} /> Edit
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Featured Image */}
      {post.featuredImage && (
        <div style={{ marginBottom: 'var(--space-xl)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
          <img
            src={post.featuredImage.startsWith('http') ? post.featuredImage : `http://localhost:8085/${post.featuredImage}`}
            alt={post.title}
            style={{ width: '100%', maxHeight: '500px', objectFit: 'cover' }}
          />
        </div>
      )}

      {/* Post Content */}
      <article className="post-content">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </article>

      {/* Divider */}
      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: 'var(--space-2xl) 0' }} />

      {/* Comments Section */}
      <section>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <FiMessageCircle /> Discussion ({comments.length})
        </h2>

        {/* Add comment form */}
        {user ? (
          <Form onSubmit={handleAddComment} style={{ marginBottom: 'var(--space-xl)' }}>
            <div className="bf-card" style={{ padding: 'var(--space-md)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
                <span className="bf-user-avatar" style={{ width: '36px', height: '36px', fontSize: '0.85rem', flexShrink: 0 }}>
                  {user.username?.charAt(0).toUpperCase()}
                </span>
                <div style={{ flex: 1 }}>
                  <textarea
                    className="bf-input"
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share your thoughts..."
                    style={{ marginBottom: 'var(--space-sm)' }}
                  />
                  <button
                    className="bf-btn bf-btn-primary bf-btn-sm"
                    type="submit"
                    disabled={!commentText.trim()}
                  >
                    Comment
                  </button>
                </div>
              </div>
            </div>
          </Form>
        ) : (
          <div className="bf-card" style={{ textAlign: 'center', padding: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>Join the discussion</p>
            <Link to="/login" className="bf-btn bf-btn-primary" style={{ textDecoration: 'none', color: 'white' }}>
              Sign in to comment
            </Link>
          </div>
        )}

        {/* Comments list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              user={user}
              postId={post.id}
              onCommentAdded={() => {
                // Refetch comments
                commentsAPI.getPostComments(post.id).then(res => setComments(res.data.content));
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

const CommentItem = ({ comment, user, postId, onCommentAdded, depth = 0 }) => {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isLiked, setIsLiked] = useState(comment.isLikedByUser);
  const [likeCount, setLikeCount] = useState(comment.likeCount || 0);

  const handleLike = async () => {
    try {
      if (isLiked) {
        await commentsAPI.unlikeComment(comment.id);
        setIsLiked(false);
        setLikeCount(prev => prev - 1);
      } else {
        await commentsAPI.likeComment(comment.id);
        setIsLiked(true);
        setLikeCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error liking comment:', error);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    try {
      await commentsAPI.createComment(postId, {
        content: replyText,
        parentCommentId: comment.id,
      });
      setReplyText('');
      setShowReply(false);
      onCommentAdded();
    } catch (error) {
      console.error('Error replying to comment:', error);
    }
  };

  return (
    <div className="bf-comment" style={{ marginLeft: depth > 0 ? '0' : undefined }}>
      <div className="bf-comment-meta">
        <span className="bf-user-avatar" style={{ width: '28px', height: '28px', fontSize: '0.7rem' }}>
          {comment.author?.username?.charAt(0).toUpperCase() || '?'}
        </span>
        <span className="bf-comment-author">{comment.author?.username || 'unknown'}</span>
        <span>·</span>
        <span>{comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true }) : 'recently'}</span>
      </div>

      <div className="bf-comment-body" style={{ marginLeft: '36px' }}>
        {comment.content}
      </div>

      <div className="bf-comment-actions" style={{ marginLeft: '36px' }}>
        <button className={`bf-comment-action ${isLiked ? 'liked' : ''}`} onClick={handleLike}>
          <FiHeart size={14} style={{ fill: isLiked ? 'currentColor' : 'none' }} />
          {likeCount > 0 && likeCount}
        </button>
        {user && (
          <button className="bf-comment-action" onClick={() => setShowReply(!showReply)}>
            <FiCornerDownRight size={14} /> Reply
          </button>
        )}
      </div>

      {/* Reply form */}
      {showReply && (
        <div style={{ marginLeft: '36px', marginTop: 'var(--space-md)' }}>
          <Form onSubmit={handleReply}>
            <textarea
              className="bf-input"
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              style={{ fontSize: '0.9rem', marginBottom: 'var(--space-sm)' }}
            />
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button className="bf-btn bf-btn-primary bf-btn-sm" type="submit">Reply</button>
              <button className="bf-btn bf-btn-ghost bf-btn-sm" type="button" onClick={() => setShowReply(false)}>
                <FiX size={14} /> Cancel
              </button>
            </div>
          </Form>
        </div>
      )}

      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="bf-comment-replies">
          {comment.replies.map(reply => (
            <CommentItem
              key={reply.id}
              comment={reply}
              user={user}
              postId={postId}
              onCommentAdded={onCommentAdded}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PostDetail;
