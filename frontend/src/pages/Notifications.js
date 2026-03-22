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

    const renderNotificationText = (type) => {
        if (type === 'POST_UPVOTE' || type === 'POST_LIKE') return 'liked your post';
        if (type === 'COMMENT_UPVOTE') return 'liked your comment';
        if (type === 'COMMENT_REPLY') return 'replied to your comment';
        if (type === 'NEW_COMMENT') return 'commented on your post';
        if (type === 'NEW_POST') return 'published a new post';
        return 'sent you an update';
    };

    return (
        <div className="content-wrapper">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1 fw-bold d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                        <FiBell className="text-primary" /> Notifications
                    </h2>
                    <p className="text-muted mb-0">Stay updated with your community</p>
                </div>
                {notifications.some(n => !n.isRead) && (
                    <Button
                        variant="primary"
                        className="rounded-pill px-4 fw-bold shadow-sm"
                        onClick={markAllAsRead}
                    >
                        <FiCheckCircle className="me-2" />
                        Mark all as read
                    </Button>
                )}
            </div>

            {notifications.length === 0 ? (
                <div className="text-muted text-center py-5">
                    No notifications yet.
                </div>
            ) : (
                <div className="row g-3">
                    {notifications.map((n) => (
                        <div key={n.id} className="col-12">
                            <div
                                className={`bf-card ${!n.isRead ? 'border-primary' : 'border-secondary'} shadow-sm`}
                                style={{
                                    cursor: 'pointer',
                                    backgroundColor: !n.isRead ? 'var(--primary-light)' : 'var(--bg-surface)',
                                    transition: 'all 0.2s'
                                }}
                                onClick={() => !n.isRead && markAsRead(n.id)}
                            >
                                <div className="d-flex gap-3 align-items-start">
                                    <div className={`p-2 rounded-circle ${!n.isRead ? 'bg-primary' : 'bg-secondary'} bg-opacity-10 d-flex align-items-center justify-content-center`}>
                                        <FiBell className={!n.isRead ? 'text-primary' : 'text-muted'} size={18} />
                                    </div>
                                    <div className="flex-grow-1">
                                        <div className="d-flex justify-content-between">
                                            <span className="fw-bold">{n.actor?.username || 'System'}</span>
                                            <small className="text-muted">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</small>
                                        </div>
                                        <div className="my-1">
                                            {renderNotificationText(n.type)}
                                        </div>
                                        {n.postTitle && (
                                            <Link to={`/posts/${n.postSlug || n.postId}`} className="text-primary small fw-semibold">
                                                "{n.postTitle}"
                                            </Link>
                                        )}
                                        {n.commentPreview && (
                                            <div className="text-muted mt-2 p-2 rounded small border-start border-primary border-3" style={{ backgroundColor: 'var(--bg-surface-hover)' }}>
                                                {n.commentPreview}
                                            </div>
                                        )}
                                    </div>
                                    {!n.isRead && <div className="bg-primary rounded-circle" style={{ width: 8, height: 8, marginTop: 6 }} />}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;
