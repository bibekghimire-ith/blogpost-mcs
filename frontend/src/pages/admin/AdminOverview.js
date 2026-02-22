import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner } from 'react-bootstrap';
import { FiUsers, FiFileText, FiFolder, FiEye } from 'react-icons/fi';
import { postsAPI, categoriesAPI } from '../../services/api';
import apiClient from '../../utils/apiClient';

const AdminOverview = () => {
    const [stats, setStats] = useState({
        users: 0,
        posts: 0,
        categories: 0,
        totalViews: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                // We fetch basic counts by requesting page 0 size 1 for posts and users to get totalElements,
                // and full array for categories (since it's not paginated in backend)

                const [usersRes, postsRes, categoriesRes] = await Promise.all([
                    apiClient.get('/users'),
                    postsAPI.getAllPosts(0, 100), // Get a batch of posts to calculate views
                    categoriesAPI.getAllCategories()
                ]);

                const usersCount = usersRes.data.length;
                const postsCount = postsRes.data.totalElements;
                const categoriesCount = categoriesRes.data.length;

                // Sum view counts from the first 100 posts as an estimate for demonstration
                const totalViews = postsRes.data.content.reduce((sum, post) => sum + post.viewCount, 0);

                setStats({
                    users: usersCount,
                    posts: postsCount,
                    categories: categoriesCount,
                    totalViews: totalViews
                });

            } catch (err) {
                console.error('Failed to load stats', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

    return (
        <div>
            <div className="mb-5">
                <h2 className="mb-1 fw-bold text-white">Admin Overview</h2>
                <p className="text-muted mb-0">At-a-glance metrics for your portal</p>
            </div>

            <Row className="g-4 mb-5">
                <Col md={6} lg={3}>
                    <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                            <div className="bg-primary bg-opacity-25 rounded-circle p-3 mb-3 text-primary">
                                <FiUsers size={28} />
                            </div>
                            <h3 className="mb-1 fw-bold text-white fs-2">{stats.users}</h3>
                            <span className="text-muted text-uppercase tracking-wide small fw-medium">Total Users</span>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={6} lg={3}>
                    <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                            <div className="bg-success bg-opacity-25 rounded-circle p-3 mb-3 text-success">
                                <FiFileText size={28} />
                            </div>
                            <h3 className="mb-1 fw-bold text-white fs-2">{stats.posts}</h3>
                            <span className="text-muted text-uppercase tracking-wide small fw-medium">Published Posts</span>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={6} lg={3}>
                    <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                            <div className="bg-warning bg-opacity-25 rounded-circle p-3 mb-3 text-warning">
                                <FiFolder size={28} />
                            </div>
                            <h3 className="mb-1 fw-bold text-white fs-2">{stats.categories}</h3>
                            <span className="text-muted text-uppercase tracking-wide small fw-medium">Categories</span>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={6} lg={3}>
                    <Card className="border border-secondary bg-surface shadow-sm h-100 p-3 hover-scale transition-all">
                        <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
                            <div className="bg-info bg-opacity-25 rounded-circle p-3 mb-3 text-info">
                                <FiEye size={28} />
                            </div>
                            <h3 className="mb-1 fw-bold text-white fs-2">{stats.totalViews}+</h3>
                            <span className="text-muted text-uppercase tracking-wide small fw-medium">Article Views</span>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <div className="row">
                <div className="col-12">
                    <Card className="border border-secondary bg-dark shadow-sm">
                        <Card.Body className="p-5 text-center text-muted">
                            <h5>📝 Welcome to the NewsPortal Admin</h5>
                            <p className="mb-0">Use the sidebar to manage users, write articles, or organize your categories.</p>
                        </Card.Body>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
