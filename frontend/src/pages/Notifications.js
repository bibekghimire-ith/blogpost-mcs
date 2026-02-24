import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { notificationsAPI } from '../services/api';
import { Spinner, Button } from 'react-bootstrap';
import { formatDistanceToNow } from 'date-fns';
import { FiBell, FiCheckCircle } from 'react-icons/fi';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await notificationsAPI.getNotifications();
            setNotifications(res.data.content);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationsAPI.markAllAsRead();
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const markAsRead = async (id) => {
        try {
            await notificationsAPI.markAsRead(id);
            setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    if (loading) {
        return <div className="text-center mt-5"><Spinner animation="border" variant="warning" /></div>;
    }

    return (
        <div className="content-wrapper">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h3 className="hn-brand" style={{ margin: 0, fontSize: '1.5rem' }}>
                    <FiBell style={{ marginRight: '10px' }} />
                    Notifications
                </h3>
                {notifications.some(n => !n.isRead) && (
                    <Button
                        variant="outline-warning"
                        size="sm"
                        onClick={markAllAsRead}
                        style={{ fontSize: '0.8rem' }}
                    >
                        <FiCheckCircle style={{ marginRight: '5px' }} />
                        Mark all as read
                    </Button>
                )}
            </div>

            {notifications.length === 0 ? (
                <div className="text-muted text-center py-5">
                    No notifications yet.
                </div>
            ) : (
                <div className="notification-list">
                    {notifications.map((n) => (
                        <div
                            key={n.id}
                            className={`hn-comment ${!n.isRead ? 'unread' : ''}`}
                            style={{
                                padding: '15px',
                                marginBottom: '10px',
                                borderLeft: !n.isRead ? '3px solid var(--hn-orange)' : '1px solid var(--border-color)',
                                backgroundColor: !n.isRead ? 'rgba(255, 102, 0, 0.05)' : 'transparent'
                            }}
                            onClick={() => !n.isRead && markAsRead(n.id)}
                        >
                            <div className="hn-comment-meta">
                                <span style={{ fontWeight: 'bold' }}>{n.actor?.username}</span>
                                {' '}
                                {n.type === 'POST_UPVOTE' && 'upvoted your post'}
                                {n.type === 'COMMENT_UPVOTE' && 'upvoted your comment'}
                                {n.type === 'COMMENT_REPLY' && 'replied to your comment'}
                                {' '}
                                <span>{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                            </div>
                            <div style={{ marginTop: '5px' }}>
                                {n.postTitle && (
                                    <Link to={`/post/${n.postId}`} style={{ textDecoration: 'underline', fontStyle: 'italic' }}>
                                        "{n.postTitle}"
                                    </Link>
                                )}
                                {n.commentPreview && (
                                    <div className="text-muted mt-1" style={{ fontSize: '0.9rem' }}>
                                        &gt; {n.commentPreview}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;
