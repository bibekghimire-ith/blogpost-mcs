import React, { useState, useEffect } from 'react';
import { Table, Button, Spinner, Badge, Form, Alert, Modal } from 'react-bootstrap';
import { FiEdit2, FiTrash2, FiUserPlus, FiCheckCircle, FiUsers, FiKey } from 'react-icons/fi';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../utils/apiClient'; // Assuming we can use apiClient directly or usersAPI
import { Navigate } from 'react-router-dom';

// NOTE: Since we only added admin endpoints to UserController, we will call them via apiClient directly.
const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user: currentUserProfile } = useAuth();
    const isSuperAdmin = currentUserProfile?.role === 'ROLE_SUPERADMIN' || currentUserProfile?.role === 'SUPERADMIN';

    // Modal states
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('CREATE'); // 'CREATE' or 'EDIT'
    const [currentUser, setCurrentUser] = useState(null);

    // Form state
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        role: 'VIEWER'
    });
    const [formError, setFormError] = useState('');
    const [formSubmitting, setFormSubmitting] = useState(false);

    const normalizeRole = (role) => (role || '').replace('ROLE_', '');
    const normalizedCurrentRole = normalizeRole(currentUserProfile?.role);
    const canAccessPage = normalizedCurrentRole === 'ADMIN' || normalizedCurrentRole === 'SUPERADMIN';

    const canManageUser = (targetUser) => {
        const targetRole = normalizeRole(targetUser.role);
        if (isSuperAdmin) return true;
        if (targetRole === 'SUPERADMIN' || targetRole === 'ADMIN') return false;
        return true;
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            // We must use absolute path apiClient due to backend mapping being /api
            const { data } = await apiClient.get('/users');
            setUsers(data);
            setError(null);
        } catch (err) {
            setError('Failed to load users.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (userId) => {
        if (window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
            try {
                await apiClient.delete(`/users/${userId}`);
                setUsers(users.filter(u => u.id !== userId));
            } catch (err) {
                alert('Failed to delete user.');
            }
        }
    };

    const handleResetPassword = async (targetUser) => {
        const newPassword = window.prompt(`Enter a temporary password for ${targetUser.username} (min 8 chars):`);
        if (!newPassword) return;
        if (newPassword.length < 8) {
            alert('Password must be at least 8 characters.');
            return;
        }

        try {
            await apiClient.put(`/users/${targetUser.id}/password/reset`, { newPassword });
            alert(`Password reset successfully for ${targetUser.username}.`);
        } catch (err) {
            const msg = typeof err.response?.data === 'string'
                ? err.response.data
                : (err.response?.data?.message || 'Failed to reset password.');
            alert(msg);
        }
    };

    const handleShowCreateModal = () => {
        setModalMode('CREATE');
        setFormData({ username: '', email: '', password: '', firstName: '', lastName: '', role: 'VIEWER' });
        setFormError('');
        setShowModal(true);
    };

    const handleShowEditModal = (user) => {
        setModalMode('EDIT');
        setCurrentUser(user);
        setFormData({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            email: user.email || '',
            bio: user.bio || '',
            role: normalizeRole(user.role) || 'VIEWER'
        });
        setFormError('');
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        setFormSubmitting(true);

        try {
            if (modalMode === 'CREATE') {
                const payload = { ...formData };
                await apiClient.post('/users', payload);
            } else {
                const rolePayload = { role: formData.role };
                await apiClient.put(`/users/${currentUser.id}/role`, null, { params: rolePayload });

                const profilePayload = {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    bio: formData.bio || ''
                };
                await apiClient.put(`/users/${currentUser.id}/profile`, profilePayload);
            }
            setShowModal(false);
            fetchUsers(); // Refresh the list
        } catch (err) {
            const apiError = typeof err.response?.data === 'string'
                ? err.response.data
                : (err.response?.data?.message || err.message || 'Action failed.');
            setFormError(apiError);
            console.error(err);
        } finally {
            setFormSubmitting(false);
        }
    };

    if (!canAccessPage) {
        return <Navigate to="/admin" replace />;
    }

    if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1 fw-bold d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                        <FiUsers /> User Management
                    </h2>
                    <p className="text-muted mb-0">View, create, and manage user roles</p>
                </div>
                <Button variant="primary" className="d-flex align-items-center gap-2 rounded-pill px-3" onClick={handleShowCreateModal}>
                    <FiUserPlus /> Create User
                </Button>
            </div>

            {error ? (
                <Alert variant="danger">{error}</Alert>
            ) : (
                <div className="table-responsive">
                    <Table className="table-hover table-borderless align-middle mb-0" style={{ backgroundColor: 'var(--bg-surface)' }}>
                        <thead className="border-bottom border-secondary text-uppercase text-muted sticky-top bg-surface" style={{ fontSize: '0.8rem', letterSpacing: '0.05em' }}>
                            <tr>
                                <th className="py-3 px-4">User</th>
                                <th className="py-3">Email</th>
                                <th className="py-3">Role</th>
                                <th className="py-3">Joined</th>
                                <th className="py-3 text-end px-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.filter(u => isSuperAdmin || ((u.role !== 'ROLE_SUPERADMIN' && u.role !== 'SUPERADMIN'))).map((user) => (
                                <tr key={user.id} className="border-bottom border-secondary border-opacity-50">
                                    <td className="py-3 px-4 fw-medium" style={{ color: 'var(--text-primary)' }}>{user.username}</td>
                                    <td className="py-3 text-muted">{user.email}</td>
                                    <td className="py-3">
                                        <Badge bg={user.role === 'ADMIN' || user.role === 'SUPERADMIN' ? 'danger' : user.role === 'WRITER' ? 'success' : 'secondary'} className="fw-normal bg-opacity-75">
                                            {user.role?.replace('ROLE_', '') || 'VIEWER'}
                                        </Badge>
                                    </td>
                                    <td className="py-3 text-muted small">
                                        {user.createdAt ? format(new Date(user.createdAt), 'MMM dd, yyyy') : 'Recently'}
                                    </td>
                                    <td className="py-3 text-end px-4">
                                        {canManageUser(user) && (
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    className="rounded-circle p-2 d-flex align-items-center justify-content-center"
                                                    style={{ width: 32, height: 32 }}
                                                    onClick={() => handleShowEditModal(user)}
                                                >
                                                    <FiEdit2 size={14} />
                                                </Button>
                                                <Button
                                                    variant="outline-warning"
                                                    size="sm"
                                                    className="rounded-circle p-2 d-flex align-items-center justify-content-center"
                                                    style={{ width: 32, height: 32 }}
                                                    onClick={() => handleResetPassword(user)}
                                                    title="Reset password"
                                                >
                                                    <FiKey size={14} />
                                                </Button>
                                                <Button
                                                    variant="outline-danger"
                                                    size="sm"
                                                    className="rounded-circle p-2 d-flex align-items-center justify-content-center"
                                                    style={{ width: 32, height: 32 }}
                                                    onClick={() => handleDelete(user.id)}
                                                >
                                                    <FiTrash2 size={14} />
                                                </Button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center py-5 text-muted">No users found.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>
            )}

            {/* Create / Edit Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered contentClassName="bg-surface border-secondary" dialogClassName="bf-modal-theme">
                <Modal.Header closeButton closeVariant="white" className="border-secondary">
                    <Modal.Title>{modalMode === 'CREATE' ? 'Create New User' : 'Edit User'}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    {formError && <Alert variant="danger">{formError}</Alert>}
                    <Form onSubmit={handleSubmit}>
                        {modalMode === 'CREATE' && (
                            <>
                                <Form.Group className="mb-3">
                                    <Form.Label>Username</Form.Label>
                                    <Form.Control
                                        type="text"
                                        required
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Email</Form.Label>
                                    <Form.Control
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>First Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        required
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Last Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        required
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        required
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                            </>
                        )}

                        {modalMode === 'EDIT' && (
                            <>
                                <Form.Group className="mb-3">
                                    <Form.Label>First Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        required
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Last Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        required
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Email</Form.Label>
                                    <Form.Control
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Label>Bio</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        value={formData.bio || ''}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                            </>
                        )}

                        <Form.Group className="mb-4">
                            <Form.Label>Role</Form.Label>
                            <Form.Select
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                className="bg-surface border-secondary"
                                style={{ color: 'var(--text-primary)' }}
                            >
                                {isSuperAdmin ? (
                                    <>
                                        <option value="ADMIN">ADMIN</option>
                                        <option value="WRITER">WRITER</option>
                                        <option value="VIEWER">VIEWER</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="VIEWER">VIEWER</option>
                                        <option value="WRITER">WRITER</option>
                                    </>
                                )}
                            </Form.Select>
                        </Form.Group>

                        <div className="d-flex justify-content-end gap-2 pt-3 border-top border-secondary">
                            <Button variant="outline-secondary" onClick={() => setShowModal(false)} className="rounded-pill px-3">
                                Cancel
                            </Button>
                            <Button variant="primary" type="submit" disabled={formSubmitting} className="rounded-pill px-4 d-flex align-items-center gap-2">
                                {formSubmitting ? <Spinner size="sm" /> : <FiCheckCircle />} Save
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>

        </div>
    );
};

export default ManageUsers;
