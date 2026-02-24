import React, { useState, useEffect } from 'react';
import { Table, Button, Spinner, Alert, Form, InputGroup, Card } from 'react-bootstrap';
import { FiFolderPlus, FiTrash2 } from 'react-icons/fi';
import { categoriesAPI } from '../../services/api';

const ManageCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryDesc, setNewCategoryDesc] = useState('');
    const [creating, setCreating] = useState(false);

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

    if (loading && categories.length === 0) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

    return (
        <div>
            <div className="mb-4 d-flex justify-content-between align-items-end">
                <div>
                    <h2 className="mb-1 fw-bold text-white d-flex align-items-center gap-2">
                        <FiFolderPlus className="text-primary" /> Categories
                    </h2>
                    <p className="text-muted mb-0">Manage content organization</p>
                </div>
            </div>

            <div className="row g-4">
                <div className="col-md-4">
                    <Card className="bg-surface border-secondary shadow-sm">
                        <Card.Body className="p-4">
                            <h5 className="text-white mb-4">Add New Category</h5>
                            <Form onSubmit={handleCreate}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="text-muted small">Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="e.g. Technology"
                                        value={newCategoryName}
                                        onChange={(e) => setNewCategoryName(e.target.value)}
                                        required
                                        className="bg-dark text-white border-secondary"
                                    />
                                </Form.Group>
                                <Form.Group className="mb-4">
                                    <Form.Label className="text-muted small">Description</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        placeholder="Brief description..."
                                        value={newCategoryDesc}
                                        onChange={(e) => setNewCategoryDesc(e.target.value)}
                                        className="bg-dark text-white border-secondary"
                                    />
                                </Form.Group>
                                <Button variant="primary" type="submit" disabled={creating} className="w-100 rounded-pill fw-bold">
                                    {creating ? <Spinner size="sm" /> : 'Create Category'}
                                </Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </div>

                <div className="col-md-8">
                    {error ? (
                        <Alert variant="danger">{error}</Alert>
                    ) : (
                        <div className="table-responsive bg-surface rounded border border-secondary shadow-sm">
                            <Table className="table-dark table-hover table-borderless align-middle mb-0">
                                <thead className="border-bottom border-secondary text-uppercase text-muted sticky-top bg-surface" style={{ fontSize: '0.8rem', letterSpacing: '0.05em' }}>
                                    <tr>
                                        <th className="py-3 px-4">Name</th>
                                        <th className="py-3">Slug</th>
                                        <th className="py-3">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map(cat => (
                                        <tr key={cat.id} className="border-bottom border-secondary border-opacity-50">
                                            <td className="py-3 px-4 fw-medium text-white">{cat.name}</td>
                                            <td className="py-3 text-muted"><code>{cat.slug}</code></td>
                                            <td className="py-3 text-muted small text-truncate" style={{ maxWidth: '200px' }}>
                                                {cat.description || '-'}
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
