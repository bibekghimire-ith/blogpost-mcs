import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { Spinner, Table, Badge, Container, Card, Form } from 'react-bootstrap';
import { format } from 'date-fns';
import { FiActivity, FiClock, FiInfo } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const MyActivity = () => {
    const { user } = useAuth();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [daysRange, setDaysRange] = useState(30);

    useEffect(() => {
        const fetchMyLogs = async () => {
            try {
                const res = await adminAPI.getActivityLogsMe(0, 100, daysRange);
                setLogs(res.data.content || []);
            } catch (err) {
                console.error('Error fetching activity logs:', err);
                setError('Failed to load your activity history.');
            } finally {
                setLoading(false);
            }
        };
        fetchMyLogs();
    }, [daysRange]);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                <Spinner animation="border" variant="primary" />
            </div>
        );
    }

    if (user?.role === 'VIEWER') {
        return (
            <Container className="py-4">
                <Card className="bf-card border-0">
                    <Card.Body className="text-center py-5 text-muted">
                        My Activity is not available for viewer accounts.
                    </Card.Body>
                </Card>
            </Container>
        );
    }

    return (
        <Container className="py-4 px-0">
            <div className="bf-section-header mb-4">
                <h1 className="bf-section-title">
                    <FiActivity className="bf-section-title-icon" />
                    My Activity
                </h1>
                <p className="text-muted">A history of your actions within the platform.</p>
                <div className="mt-3" style={{ maxWidth: '240px' }}>
                    <Form.Select
                        value={daysRange}
                        onChange={(e) => setDaysRange(Number(e.target.value))}
                        aria-label="Activity time range"
                    >
                        <option value={7}>Last 7 days</option>
                        <option value={30}>Last 30 days</option>
                        <option value={90}>Last 90 days</option>
                        <option value={365}>Last 1 year</option>
                    </Form.Select>
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <Card className="bf-card shadow-sm border-0">
                <div className="table-responsive">
                    <Table hover className="align-middle mb-0">
                        <thead className="bg-light text-muted text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>
                            <tr>
                                <th className="px-4 py-3 border-0">Action</th>
                                <th className="py-3 border-0">Details</th>
                                <th className="py-3 border-0">Date & Time</th>
                            </tr>
                        </thead>
                        <tbody style={{ fontSize: '0.9rem' }}>
                            {logs.length > 0 ? (
                                logs.map((log) => (
                                    <tr key={log.id} className="transition-all hover-bg-light">
                                        <td className="px-4 py-3">
                                            <Badge bg="soft-info" text="info" className="px-3 py-2 fw-medium border border-info border-opacity-25" style={{ backgroundColor: 'rgba(13, 110, 253, 0.1)', color: 'var(--bs-primary)' }}>
                                                {log.action}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-secondary">
                                            <div className="d-flex align-items-center gap-2">
                                                <FiInfo size={14} className="text-muted" />
                                                <span>{log.details}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 text-muted">
                                            <div className="d-flex align-items-center gap-2">
                                                <FiClock size={14} />
                                                {format(new Date(log.createdAt), 'MMM d, yyyy • HH:mm')}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="text-center py-5 text-muted">
                                        No recent activity found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>
            </Card>
        </Container>
    );
};

export default MyActivity;
