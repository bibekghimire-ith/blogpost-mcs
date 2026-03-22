import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner } from 'react-bootstrap';
import { FiUsers, FiFileText, FiFolder, FiEye, FiTrendingUp, FiMessageCircle } from 'react-icons/fi';
import { postsAPI, categoriesAPI } from '../../services/api';
import apiClient from '../../utils/apiClient';
import { useAuth } from '../../context/AuthContext';

const AdminOverview = () => {
    const { user } = useAuth();
    const isWriter = user?.role === 'WRITER';

    const [stats, setStats] = useState({
        users: 0,
        posts: 0,
        categories: 0,
        totalViews: 0,
        totalLikes: 0,
        totalComments: 0,
        publishedPosts: 0,
        draftPosts: 0,
        archivedPosts: 0,
        engagementRate: 0,
        recentPosts: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                if (isWriter) {
                    const postsRes = await postsAPI.getAllPostsAdmin(0, 200);
                    const ownPosts = postsRes.data.content || [];
                    const totalViews = ownPosts.reduce((sum, post) => sum + (post.viewCount || 0), 0);
                    const totalLikes = ownPosts.reduce((sum, post) => sum + (post.likeCount || 0), 0);
                    const totalComments = ownPosts.reduce((sum, post) => sum + (post.commentCount || 0), 0);
                    const publishedPosts = ownPosts.filter((post) => post.status === 'PUBLISHED').length;
                    const draftPosts = ownPosts.filter((post) => post.status === 'DRAFT').length;
                    const archivedPosts = ownPosts.filter((post) => post.status === 'ARCHIVED').length;
                    const engagementBase = totalViews || 1;
                    const engagementRate = Math.round(((totalLikes + totalComments) / engagementBase) * 1000) / 10;

                    setStats({
                        users: 0,
                        posts: postsRes.data.totalElements || ownPosts.length,
                        categories: 0,
                        totalViews,
                        totalLikes,
                        totalComments,
                        publishedPosts,
                        draftPosts,
                        archivedPosts,
                        engagementRate,
                        recentPosts: ownPosts.slice(0, 5)
                    });
                } else {
                    const [usersRes, postsRes, categoriesRes] = await Promise.all([
                        apiClient.get('/users'),
                        postsAPI.getAllPostsAdmin(0, 300),
                        categoriesAPI.getAllCategories()
                    ]);

                    const usersCount = usersRes.data.length;
                    const postsCount = postsRes.data.totalElements;
                    const categoriesCount = categoriesRes.data.length;
                    const posts = postsRes.data.content || [];
                    const totalViews = posts.reduce((sum, post) => sum + (post.viewCount || 0), 0);
                    const totalLikes = posts.reduce((sum, post) => sum + (post.likeCount || 0), 0);
                    const totalComments = posts.reduce((sum, post) => sum + (post.commentCount || 0), 0);
                    const publishedPosts = posts.filter((post) => post.status === 'PUBLISHED').length;
                    const draftPosts = posts.filter((post) => post.status === 'DRAFT').length;
                    const archivedPosts = posts.filter((post) => post.status === 'ARCHIVED').length;
                    const engagementBase = totalViews || 1;
                    const engagementRate = Math.round(((totalLikes + totalComments) / engagementBase) * 1000) / 10;

                    setStats({
                        users: usersCount,
                        posts: postsCount,
                        categories: categoriesCount,
                        totalViews,
                        totalLikes,
                        totalComments,
                        publishedPosts,
                        draftPosts,
                        archivedPosts,
                        engagementRate,
                        recentPosts: posts.slice(0, 5)
                    });
                }

            } catch (err) {
                console.error('Failed to load stats', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [isWriter]);

    if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

    return (
        <div>
            <div className="mb-5">
                <h2 className="mb-1 fw-bold" style={{ color: 'var(--text-primary)' }}>{isWriter ? 'Writer Overview' : 'Admin Overview'}</h2>
                <p className="text-muted mb-0">{isWriter ? 'Your posts and engagement at a glance' : 'At-a-glance metrics for your portal'}</p>
            </div>

            <Row className="g-4 mb-5">
                {!isWriter && (
                    <Col md={6} lg={3}>
                        <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                            <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                                <div className="bg-primary bg-opacity-25 rounded-circle p-3 mb-3 text-primary">
                                    <FiUsers size={28} />
                                </div>
                                <h3 className="mb-1 fw-bold fs-2" style={{ color: 'var(--text-primary)' }}>{stats.users}</h3>
                                <span className="text-muted text-uppercase tracking-wide small fw-medium">Total Users</span>
                            </Card.Body>
                        </Card>
                    </Col>
                )}

                <Col md={6} lg={3}>
                    <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                            <div className="bg-success bg-opacity-25 rounded-circle p-3 mb-3 text-success">
                                <FiFileText size={28} />
                            </div>
                            <h3 className="mb-1 fw-bold fs-2" style={{ color: 'var(--text-primary)' }}>{stats.posts}</h3>
                            <span className="text-muted text-uppercase tracking-wide small fw-medium">{isWriter ? 'My Posts' : 'Published Posts'}</span>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={6} lg={3}>
                    <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                            <div className="bg-warning bg-opacity-25 rounded-circle p-3 mb-3 text-warning">
                                <FiFolder size={28} />
                            </div>
                            <h3 className="mb-1 fw-bold fs-2" style={{ color: 'var(--text-primary)' }}>{isWriter ? stats.totalLikes : stats.categories}</h3>
                            <span className="text-muted text-uppercase tracking-wide small fw-medium">{isWriter ? 'Total Likes' : 'Categories'}</span>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={6} lg={3}>
                    <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                            <div className="bg-info bg-opacity-25 rounded-circle p-3 mb-3 text-info">
                                <FiEye size={28} />
                            </div>
                            <h3 className="mb-1 fw-bold fs-2" style={{ color: 'var(--text-primary)' }}>{stats.totalViews}+</h3>
                            <span className="text-muted text-uppercase tracking-wide small fw-medium">{isWriter ? 'My Post Views' : 'Article Views'}</span>
                        </Card.Body>
                    </Card>
                </Col>

                {isWriter && (
                    <Col md={6} lg={3}>
                        <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                            <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                                <div className="bg-secondary bg-opacity-25 rounded-circle p-3 mb-3 text-secondary">
                                    <FiFileText size={28} />
                                </div>
                                <h3 className="mb-1 fw-bold fs-2" style={{ color: 'var(--text-primary)' }}>{stats.totalComments}</h3>
                                <span className="text-muted text-uppercase tracking-wide small fw-medium">Comments Received</span>
                            </Card.Body>
                        </Card>
                    </Col>
                )}

                <Col md={6} lg={3}>
                    <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                            <div className="bg-danger bg-opacity-25 rounded-circle p-3 mb-3 text-danger">
                                <FiTrendingUp size={28} />
                            </div>
                            <h3 className="mb-1 fw-bold fs-2" style={{ color: 'var(--text-primary)' }}>{stats.engagementRate}%</h3>
                            <span className="text-muted text-uppercase tracking-wide small fw-medium">Engagement Rate</span>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <div className="row">
                <div className="col-lg-6 mb-4 mb-lg-0">
                    <Card className="border border-secondary bg-surface shadow-sm">
                        <Card.Body className="p-4">
                            <h5 className="mb-3" style={{ color: 'var(--text-primary)' }}>Post Health</h5>
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">Published</span>
                                <strong style={{ color: 'var(--text-primary)' }}>{stats.publishedPosts}</strong>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted">Drafts</span>
                                <strong style={{ color: 'var(--text-primary)' }}>{stats.draftPosts}</strong>
                            </div>
                            <div className="d-flex justify-content-between">
                                <span className="text-muted">Archived</span>
                                <strong style={{ color: 'var(--text-primary)' }}>{stats.archivedPosts}</strong>
                            </div>
                        </Card.Body>
                    </Card>
                </div>
                <div className="col-lg-6">
                    <Card className="border border-secondary bg-surface shadow-sm">
                        <Card.Body className="p-4">
                            <h5 className="mb-3" style={{ color: 'var(--text-primary)' }}>Recent Posts Snapshot</h5>
                            {stats.recentPosts.length === 0 && <p className="text-muted mb-0">No posts available yet.</p>}
                            {stats.recentPosts.map((post) => (
                                <div key={post.id} className="d-flex justify-content-between align-items-start py-2 border-bottom border-secondary border-opacity-25">
                                    <div className="me-2">
                                        <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{post.title}</div>
                                        <small className="text-muted">{post.status || 'UNKNOWN'}</small>
                                    </div>
                                    <div className="text-muted small d-flex gap-3">
                                        <span><FiEye /> {post.viewCount || 0}</span>
                                        <span><FiMessageCircle /> {post.commentCount || 0}</span>
                                    </div>
                                </div>
                            ))}
                        </Card.Body>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
