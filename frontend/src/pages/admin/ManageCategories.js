import React, { useState, useEffect } from 'react';
import { Table, Button, Spinner, Alert, Form, Card } from 'react-bootstrap';
import { FiFolderPlus, FiTrash2, FiEdit2 } from 'react-icons/fi';
import { categoriesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';

const ManageCategories = () => {
    const { user } = useAuth();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [editingCategory, setEditingCategory] = useState(null);
    const [editName, setEditName] = useState('');
    const [editDesc, setEditDesc] = useState('');

    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryDesc, setNewCategoryDesc] = useState('');
    const [creating, setCreating] = useState(false);
    const canAccessPage = user?.role === 'ADMIN' || user?.role === 'SUPERADMIN';

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const { data } = await categoriesAPI.getAllCategories();
            setCategories(data);
            setError(null);
        } catch (err) {
            setError('Failed to load categories.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        try {
            setCreating(true);
            await categoriesAPI.createCategory({
                name: newCategoryName,
                description: newCategoryDesc
            });
            setNewCategoryName('');
            setNewCategoryDesc('');
            fetchCategories(); // Reload the list
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to create category.');
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this category? All associated posts and subcategories must be removed first.')) return;

        try {
            await categoriesAPI.deleteCategory(id);
            fetchCategories();
        } catch (err) {
            alert(err.response?.data || 'Failed to delete category.');
        }
    };

    const handleEdit = (cat) => {
        setEditingCategory(cat);
        setEditName(cat.name);
        setEditDesc(cat.description || '');
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await categoriesAPI.updateCategory(editingCategory.id, {
                name: editName,
                description: editDesc
            });
            setEditingCategory(null);
            fetchCategories();
        } catch (err) {
            alert('Failed to update category.');
        }
    };

    if (!canAccessPage) {
        return <Navigate to="/admin" replace />;
    }

    if (loading && categories.length === 0) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

    return (
        <div>
            <div className="mb-4 d-flex justify-content-between align-items-end">
                <div>
                    <h2 className="mb-1 fw-bold d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                        <FiFolderPlus className="text-primary" /> Categories
                    </h2>
                    <p className="text-muted mb-0">Manage content organization</p>
                </div>
            </div>

            <div className="row g-4">
                <div className="col-md-4">
                    <Card className="bg-surface border-secondary shadow-sm">
                        <Card.Body className="p-4">
                            <h5 className="mb-4" style={{ color: 'var(--text-primary)' }}>{editingCategory ? 'Edit Category' : 'Add New Category'}</h5>
                            <Form onSubmit={editingCategory ? handleUpdate : handleCreate}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="text-muted small">Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="e.g. Technology"
                                        value={editingCategory ? editName : newCategoryName}
                                        onChange={(e) => editingCategory ? setEditName(e.target.value) : setNewCategoryName(e.target.value)}
                                        required
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                                <Form.Group className="mb-4">
                                    <Form.Label className="text-muted small">Description</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        placeholder="Brief description..."
                                        value={editingCategory ? editDesc : newCategoryDesc}
                                        onChange={(e) => editingCategory ? setEditDesc(e.target.value) : setNewCategoryDesc(e.target.value)}
                                        className="bg-surface border-secondary"
                                        style={{ color: 'var(--text-primary)' }}
                                    />
                                </Form.Group>
                                <div className="d-flex gap-2">
                                    {editingCategory && (
                                        <Button variant="outline-secondary" onClick={() => setEditingCategory(null)} className="w-50 rounded-pill fw-bold">
                                            Cancel
                                        </Button>
                                    )}
                                    <Button variant="primary" type="submit" disabled={creating} className={`${editingCategory ? 'w-50' : 'w-100'} rounded-pill fw-bold`}>
                                        {creating ? <Spinner size="sm" /> : (editingCategory ? 'Update' : 'Create Category')}
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </div>

                <div className="col-md-8">
                    {error ? (
                        <Alert variant="danger">{error}</Alert>
                    ) : (
                        <div className="table-responsive bg-surface rounded border border-secondary shadow-sm">
                            <Table className="table-hover table-borderless align-middle mb-0" style={{ color: 'var(--text-primary)' }}>
                                <thead className="border-bottom border-secondary text-uppercase text-muted sticky-top bg-surface" style={{ fontSize: '0.8rem', letterSpacing: '0.05em' }}>
                                    <tr>
                                        <th className="py-3 px-4">Name</th>
                                        <th className="py-3">Slug</th>
                                        <th className="py-3">Description</th>
                                        <th className="py-3 text-end px-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map(cat => (
                                        <tr key={cat.id} className="border-bottom border-secondary border-opacity-50">
                                            <td className="py-3 px-4 fw-medium" style={{ color: 'var(--text-primary)' }}>{cat.name}</td>
                                            <td className="py-3 text-muted"><code>{cat.slug}</code></td>
                                            <td className="py-3 text-muted small text-truncate" style={{ maxWidth: '200px' }}>
                                                {cat.description || '-'}
                                            </td>
                                            <td className="py-3 text-end px-4">
                                                <div className="d-flex justify-content-end gap-2">
                                                    <Button variant="outline-primary" size="sm" className="rounded-circle p-2 d-flex align-items-center justify-content-center" style={{ width: 32, height: 32 }} onClick={() => handleEdit(cat)}>
                                                        <FiEdit2 size={14} />
                                                    </Button>
                                                    <Button variant="outline-danger" size="sm" className="rounded-circle p-2 d-flex align-items-center justify-content-center" style={{ width: 32, height: 32 }} onClick={() => handleDelete(cat.id)}>
                                                        <FiTrash2 size={14} />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {categories.length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="text-center py-5 text-muted">No categories found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageCategories;
