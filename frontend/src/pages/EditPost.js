import React, { useState, useEffect } from 'react';
import { Container, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import PostForm from '../components/PostForm';
import { postsAPI } from '../services/api';

const EditPost = () => {
    const { id, slug } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const identifier = id || slug; // Allow fetching by id or slug depending on route setup
                const res = await postsAPI.getPostBySlug(identifier);

                // Map the backend data format to exactly what the form needs
                const formData = {
                    title: res.data.title,
                    content: res.data.content,
                    excerpt: res.data.excerpt,
                    categoryId: res.data.category?.id || '',
                    subcategoryId: res.data.subcategory?.id || '',
                    featuredImage: res.data.featuredImage || '',
                    status: res.data.status,
                    id: res.data.id // store ID for update call
                };

                setPost(formData);
            } catch (err) {
                console.error('Failed to fetch post:', err);
                setError('Could not load post data.');
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
    }, [id, slug]);

    const handleSubmit = async (formData) => {
        setIsSubmitting(true);
        setError('');

        try {
            const res = await postsAPI.updatePost(post.id, formData);
            navigate(`/posts/${res.data.slug}`);
        } catch (err) {
            console.error('Failed to update post:', err);
            setError(err.response?.data?.message || 'Failed to update post.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        navigate(-1);
    };

    if (loading) return <div className="text-center p-5 mt-5"><Spinner animation="border" variant="primary" /></div>;

    return (
        <Container className="py-5" style={{ maxWidth: '800px' }}>
            <h1 className="mb-4 fs-2 fw-bold d-flex align-items-center gap-2">
                <span className="text-primary">📝</span> Edit Post
            </h1>
            <p className="text-muted mb-5 fs-5">Make changes to your existing article.</p>

            {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

            {post && (
                <PostForm
                    initialData={post}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    isSubmitting={isSubmitting}
                />
            )}
        </Container>
    );
};

export default EditPost;
