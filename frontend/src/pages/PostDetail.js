import React, { useEffect, useState } from 'react';
import { Spinner, Form } from 'react-bootstrap';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { postsAPI, commentsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { FiMessageSquare, FiArrowUp } from 'react-icons/fi';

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
          <span
            className={`upvote ${isLiked ? 'active' : ''}`}
            onClick={handlePostLike}
            style={{ cursor: 'pointer', color: isLiked ? 'var(--hn-orange)' : 'inherit' }}
          >
            ▲
          </span>
          <span className="hn-title" style={{ fontWeight: 'bold' }}>{post.title}</span>
          {post.category && (
            <span className="hn-domain">({post.category.name})</span>
          )}
        </div>
        <div className="hn-meta" style={{ fontSize: '0.8rem', paddingLeft: '15px' }}>
          <span>{likeCount} points</span> by{' '}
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
        <div style={{ marginTop: '15px', width: '100%', overflow: 'hidden' }}>
          <img
            src={post.featuredImage}
            alt={post.title}
            style={{
              width: '100%',
              maxHeight: '500px',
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
          <CommentItem
            key={comment.id}
            comment={comment}
            user={user}
            postId={post.id}
            onCommentAdded={(newComment) => {
              // This is a simple way to update, ideally you'd find the parent and add to its replies
              // For now, simpler to just refetch or manually update state
              window.location.reload();
            }}
          />
        ))}
      </div>
    </div>
  );
};

const CommentItem = ({ comment, user, postId, onCommentAdded }) => {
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
    <div className="hn-comment" style={{ marginBottom: '15px' }}>
      <div className="hn-comment-meta">
        <span
          className={`upvote ${isLiked ? 'active' : ''}`}
          onClick={handleLike}
          style={{ cursor: 'pointer', color: isLiked ? 'var(--hn-orange)' : 'inherit' }}
        >
          ▲
        </span>
        <Link to={`/user/${comment.author?.username}`}>{comment.author?.username || 'unknown'}</Link>{' '}
        <span>{comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true }) : 'recently'}</span>
        {likeCount > 0 && <span> | {likeCount} points</span>}
        {user && (
          <>
            {' | '}
            <span
              style={{ cursor: 'pointer', textDecoration: 'underline' }}
              onClick={() => setShowReply(!showReply)}
            >
              reply
            </span>
          </>
        )}
      </div>
      <div style={{ paddingLeft: '15px', color: 'var(--text-main)', marginTop: '4px' }}>
        {comment.content}
      </div>

      {showReply && (
        <div style={{ paddingLeft: '15px', marginTop: '10px' }}>
          <Form onSubmit={handleReply}>
            <textarea
              className="hn-form-control"
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              style={{ fontSize: '0.9rem' }}
            />
            <div style={{ marginTop: '5px' }}>
              <button className="hn-btn" type="submit" style={{ fontSize: '0.8rem' }}>reply</button>
              <button
                className="hn-btn"
                type="button"
                onClick={() => setShowReply(false)}
                style={{ fontSize: '0.8rem', marginLeft: '5px', background: 'transparent', color: 'var(--text-muted)' }}
              >
                cancel
              </button>
            </div>
          </Form>
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div style={{ marginLeft: '25px', marginTop: '10px', borderLeft: '1px solid var(--border-color)' }}>
          {comment.replies.map(reply => (
            <CommentItem
              key={reply.id}
              comment={reply}
              user={user}
              postId={postId}
              onCommentAdded={onCommentAdded}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PostDetail;
