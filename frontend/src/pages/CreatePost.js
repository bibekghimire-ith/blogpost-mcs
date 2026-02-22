import React, { useState } from 'react';
import { Container, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import PostForm from '../components/PostForm';
import { postsAPI } from '../services/api';

const CreatePost = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (formData) => {
        setIsSubmitting(true);
        setError('');

        try {
            const res = await postsAPI.createPost(formData);
            navigate(`/posts/${res.data.slug}`);
        } catch (err) {
            console.error('Failed to create post:', err);
            setError(err.response?.data?.message || 'Failed to create post. Please check the fields and try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        navigate(-1);
    };

    return (
        <Container className="py-5" style={{ maxWidth: '800px' }}>
            <h1 className="mb-4 fs-2 fw-bold d-flex align-items-center gap-2">
                <span className="text-primary">✍️</span> Write a New Post
            </h1>
            <p className="text-muted mb-5 fs-5">Share your thoughts, news, or articles with the world.</p>

            {error && <Alert variant="danger" className="mb-4">{error}</Alert>}

            <PostForm
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isSubmitting={isSubmitting}
            />
        </Container>
    );
};

export default CreatePost;
