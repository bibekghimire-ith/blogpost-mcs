import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { formatDistanceToNow } from 'date-fns';
import { postsAPI, categoriesAPI } from '../services/api';
import CategoryNav from '../components/CategoryNav';
import { resolveMediaUrl } from '../utils/media';

const CategoryPosts = () => {
    const { slug } = useParams();
    const [posts, setPosts] = useState([]);
    const [category, setCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCategoryAndPosts = async () => {
            setLoading(true);
            setError(null);
            try {
                // 1. Get category info by slug
                const catRes = await categoriesAPI.getCategoryBySlug(slug);
                const categoryData = catRes.data;
                setCategory(categoryData);

                // 2. Get posts by category ID
                if (categoryData && categoryData.id) {
                    const postsRes = await postsAPI.getPostsByCategory(categoryData.id, 0, 30);
                    setPosts(postsRes.data.content);
                }
            } catch (err) {
                console.error('Error fetching category posts:', err);
                setError('Failed to load posts for this category.');
            } finally {
                setLoading(false);
            }
        };

        fetchCategoryAndPosts();
    }, [slug]);

    if (loading) {
        return <div className="text-center mt-5"><Spinner animation="border" variant="warning" /></div>;
    }

    if (error || !category) {
        return (
            <div className="content-wrapper">
                <CategoryNav />
                <div className="alert alert-danger mt-3">{error || 'Category not found'}</div>
            </div>
        );
    }

    return (
        <div className="content-wrapper">
            <CategoryNav />

            <div className="category-header mb-4">
                <h2 className="fw-bold text-white">{category.name}</h2>
                {category.description && <p className="text-muted">{category.description}</p>}
            </div>

            <div className="row g-4">
                {posts.map((post) => (
                    <div key={post.id} className="col-md-6 col-lg-4">
                        <Link to={`/posts/${post.slug}`} className="text-decoration-none">
                            <div className="bf-card h-100 d-flex flex-column p-0 overflow-hidden">
                                <img
                                    src={resolveMediaUrl(post.featuredImage)}
                                    alt={post.title}
                                    className="w-100"
                                    style={{ aspectRatio: '16 / 9', height: 'auto', objectFit: 'cover' }}
                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/400x200?text=No+Image'; }}
                                />
                                <div className="p-3 d-flex flex-column flex-grow-1">
                                    <span className="bf-article-card-category mb-2">
                                        {category.name}
                                    </span>
                                    <h3 className="bf-article-card-title h5 mb-2">{post.title}</h3>
                                    <p className="small text-muted mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {post.content?.replace(/[#*]/g, '')}
                                    </p>
                                    <div className="bf-article-card-meta mt-auto pt-3 border-top border-secondary border-opacity-10">
                                        <div className="bf-article-card-meta-item">
                                            <small>{post.author?.username || 'Admin'}</small>
                                        </div>
                                        <div className="bf-article-card-meta-item ms-auto">
                                            <small>{post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'Recently'}</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </div>
                ))}
                {posts.length === 0 && (
                    <div className="col-12 text-center py-5 text-muted">
                        No posts found in this category.
                    </div>
                )}
            </div>
        </div>
    );
};

export default CategoryPosts;
