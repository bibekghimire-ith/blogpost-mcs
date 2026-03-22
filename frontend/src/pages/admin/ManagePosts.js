import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Spinner, Badge, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiPlus, FiExternalLink, FiArchive, FiEye } from 'react-icons/fi';
import { postsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ManagePosts = () => {
    const { user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchPosts = useCallback(async () => {
        try {
            setLoading(true);
            const { data } = await postsAPI.getAllPostsAdmin(page, 20); // use admin endpoint
            setPosts(data.content);
            setTotalPages(data.totalPages);
            setError(null);
        } catch (err) {
            setError('Failed to load posts.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    const handleDelete = async (postId) => {
        if (window.confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
            try {
                await postsAPI.deletePost(postId);
                fetchPosts(); // reload
            } catch (err) {
                alert('Failed to delete post.');
            }
        }
    };

    const handleArchive = async (postId) => {
        if (window.confirm("Are you sure you want to archive this post?")) {
            try {
                await postsAPI.archivePost(postId);
                fetchPosts(); // reload
            } catch (err) {
                alert('Failed to archive post.');
            }
        }
    };

    const handleUnarchive = async (postId) => {
        if (window.confirm("Are you sure you want to unarchive this post?")) {
            try {
                await postsAPI.unarchivePost(postId);
                fetchPosts(); // reload
            } catch (err) {
                alert('Failed to unarchive post.');
            }
        }
    };

    if (loading && posts.length === 0) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="mb-1 fw-bold d-flex align-items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                        <FiEdit2 /> Manage Posts
                    </h2>
                    <p className="text-muted mb-0">View, edit, or delete articles</p>
                </div>
                <Button as={Link} to="/admin/posts/create" variant="primary" className="d-flex align-items-center gap-2 rounded-pill px-3">
                    <FiPlus /> New Post
                </Button>
            </div>

            {error ? (
                <Alert variant="danger">{error}</Alert>
            ) : (
                <div className="table-responsive bg-surface rounded border border-secondary">
                    <Table className="table-hover table-borderless align-middle mb-0" style={{ color: 'var(--text-primary)' }}>
                        <thead className="border-bottom border-secondary text-uppercase text-muted sticky-top bg-surface" style={{ fontSize: '0.8rem', letterSpacing: '0.05em' }}>
                            <tr>
                                <th className="py-3 px-4">Title</th>
                                <th className="py-3">Author</th>
                                <th className="py-3">Category</th>
                                <th className="py-3">Views</th>
                                <th className="py-3">Status</th>
                                <th className="py-3">Date</th>
                                <th className="py-3 text-end px-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {posts.map(post => (
                                <tr key={post.id} className="border-bottom border-secondary border-opacity-50">
                                    <td className="py-3 px-4 fw-medium" style={{ maxWidth: '300px', color: 'var(--text-primary)' }}>
                                        <div className="text-truncate" title={post.title}>{post.title}</div>
                                    </td>
                                    <td className="py-3 text-muted">{post.author?.username}</td>
                                    <td className="py-3">
                                        <Badge bg="primary" className="fw-normal bg-opacity-75">{post.category?.name || 'Uncategorized'}</Badge>
                                    </td>
                                    <td className="py-3 text-muted">
                                        <div className="d-flex align-items-center gap-1">
                                            <FiEye size={12} /> {post.viewCount || 0}
                                        </div>
                                    </td>
                                    <td className="py-3">
                                        <Badge bg={post.status === 'PUBLISHED' ? 'success' : post.status === 'DRAFT' ? 'secondary' : 'warning'} className="fw-normal bg-opacity-75">
                                            {post.status}
                                        </Badge>
                                    </td>
                                    <td className="py-3 text-muted small">
                                        {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="py-3 text-end px-4">
                                        <div className="d-flex justify-content-end gap-2">
                                            <Button as={Link} to={`/posts/${post.slug}`} variant="outline-info" size="sm" className="rounded-circle p-2 d-flex align-items-center justify-content-center" title="View Post" style={{ width: 32, height: 32 }}>
                                                <FiExternalLink size={14} />
                                            </Button>

                                            {(user?.role === 'ADMIN' || user?.role === 'SUPERADMIN' || post.author?.id === user?.id) && (
                                                <>
                                                    <Button as={Link} to={`/admin/posts/edit/${post.slug}`} variant="outline-primary" size="sm" className="rounded-circle p-2 d-flex align-items-center justify-content-center" title="Edit Post" style={{ width: 32, height: 32 }}>
                                                        <FiEdit2 size={14} />
                                                    </Button>
                                                    <Button variant={post.status === 'ARCHIVED' ? 'outline-success' : 'outline-warning'} size="sm" className="rounded-circle p-2 d-flex align-items-center justify-content-center" title={post.status === 'ARCHIVED' ? 'Unarchive Post' : 'Archive Post'} style={{ width: 32, height: 32 }} onClick={() => post.status === 'ARCHIVED' ? handleUnarchive(post.id) : handleArchive(post.id)}>
                                                        <FiArchive size={14} />
                                                    </Button>
                                                    <Button variant="outline-danger" size="sm" className="rounded-circle p-2 d-flex align-items-center justify-content-center" title="Delete Post" style={{ width: 32, height: 32 }} onClick={() => handleDelete(post.id)}>
                                                        <FiTrash2 size={14} />
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {posts.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center py-5 text-muted">No posts found.</td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>
            )}

            {totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4">
                    <div className="pagination shadow-sm rounded-pill overflow-hidden bg-surface border border-secondary">
                        <button className="page-link border-0 bg-transparent py-2 px-3 text-primary" disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</button>
                        <button className="page-link border-0 bg-transparent py-2 px-3 text-primary" disabled={page === totalPages - 1} onClick={() => setPage(page + 1)}>Next</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManagePosts;
