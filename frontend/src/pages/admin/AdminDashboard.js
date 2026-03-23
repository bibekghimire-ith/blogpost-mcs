import React from 'react';
import { Container, Row, Col, Nav, Card } from 'react-bootstrap';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiUsers, FiFileText, FiFolder, FiActivity } from 'react-icons/fi';

const AdminDashboard = () => {
    const { user } = useAuth();

    // Protect Admin Route: Only WRITER, EDITOR, ADMIN, SUPERADMIN can access
    if (user && !['WRITER', 'ADMIN', 'SUPERADMIN'].includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    const isSuperAdmin = user?.role === 'SUPERADMIN';
    const isAdminOrSuperAdmin = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

    return (
        <Container fluid className="py-4 px-4 min-vh-100" style={{ backgroundColor: 'var(--bg-body)' }}>
            <Row className="g-4">
                {/* Sidebar */}
                <Col md={3} lg={2}>
                    <Card className="border-0 shadow-sm bg-surface sticky-top" style={{ top: '80px', minHeight: 'calc(100vh - 120px)' }}>
                        <Card.Body className="p-3">
                            <h5 className="text-muted text-uppercase fw-bold mb-4 px-2 tracking-wide" style={{ fontSize: '0.8rem' }}>Admin Tools</h5>
                            <Nav className="flex-column gap-2">
                                <Nav.Link
                                    as={NavLink}
                                    to="/admin"
                                    end
                                    className={({ isActive }) =>
                                        `d-flex align-items-center gap-3 px-3 py-2 rounded transition-all fw-medium ${isActive ? 'bg-primary text-white' : 'text-muted hover-bg-dark'
                                        }`
                                    }
                                >
                                    <FiActivity size={18} /> Overview
                                </Nav.Link>
                                {isAdminOrSuperAdmin && (
                                    <Nav.Link
                                        as={NavLink}
                                        to="/admin/users"
                                        className={({ isActive }) =>
                                            `d-flex align-items-center gap-3 px-3 py-2 rounded transition-all fw-medium ${isActive ? 'bg-primary text-white' : 'text-muted hover-bg-dark'
                                            }`
                                        }
                                    >
                                        <FiUsers size={18} /> Manage Users
                                    </Nav.Link>
                                )}
                                <Nav.Link
                                    as={NavLink}
                                    to="/admin/posts"
                                    className={({ isActive }) =>
                                        `d-flex align-items-center gap-3 px-3 py-2 rounded transition-all fw-medium ${isActive ? 'bg-primary text-white' : 'text-muted hover-bg-dark'
                                        }`
                                    }
                                >
                                    <FiFileText size={18} /> Manage Posts
                                </Nav.Link>
                                {isAdminOrSuperAdmin && (
                                    <Nav.Link
                                        as={NavLink}
                                        to="/admin/categories"
                                        className={({ isActive }) =>
                                            `d-flex align-items-center gap-3 px-3 py-2 rounded transition-all fw-medium ${isActive ? 'bg-primary text-white' : 'text-muted hover-bg-dark'
                                            }`
                                        }
                                    >
                                        <FiFolder size={18} /> Categories
                                    </Nav.Link>
                                )}

                                {isSuperAdmin && (
                                    <>
                                        <div className="border-top border-secondary my-3"></div>
                                        <h5 className="text-muted text-uppercase fw-bold mb-3 px-2 tracking-wide" style={{ fontSize: '0.7rem' }}>System</h5>

                                        {/* Activity Logs hidden as per QA/bug list item 7 */}

                                        <Nav.Link
                                            as={NavLink}
                                            to="/admin/settings"
                                            className={({ isActive }) =>
                                                `d-flex align-items-center gap-3 px-3 py-2 rounded transition-all fw-medium ${isActive ? 'bg-primary text-white' : 'text-muted hover-bg-dark'}`
                                            }
                                        >
                                            <FiActivity size={18} /> System Settings
                                        </Nav.Link>
                                    </>
                                )}
                            </Nav>
                        </Card.Body>
                    </Card>
                </Col>

                {/* Main Content Area */}
                <Col md={9} lg={10}>
                    <div className="bg-surface rounded border border-secondary p-4 p-md-5 shadow-sm min-vh-100">
                        <Outlet />
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default AdminDashboard;
