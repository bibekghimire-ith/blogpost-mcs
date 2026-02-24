import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { formatDistanceToNow } from 'date-fns';
import { postsAPI, categoriesAPI } from '../services/api';
import CategoryNav from '../components/CategoryNav';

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

            <div className="category-header">
                <h2>{category.name}</h2>
                {category.description && <p className="text-muted">{category.description}</p>}
            </div>

            <div className="hn-list">
                {posts.map((post, index) => (
                    <div key={post.id} className="hn-item">
                        <div className="hn-item-number">{index + 1}.</div>
                        {post.featuredImage && (
                            <img src={post.featuredImage} alt="" className="hn-item-thumbnail" />
                        )}
                        <div className="hn-item-content">
                            <div className="hn-title-row">
                                <span className="upvote">▲</span>
                                <Link to={`/posts/${post.slug}`} className="hn-title">
                                    {post.title}
                                </Link>
                                <span className="category-badge active">
                                    {category.name}
                                </span>
                            </div>
                            <div className="hn-meta">
                                <span>{post.viewCount} points</span> by{' '}
                                <Link to={`/user/${post.author?.username}`}>{post.author?.username || 'unknown'}</Link>{' '}
                                <span>
                                    {post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : 'recently'}
                                </span>{' '}
                                | <Link to={`/posts/${post.slug}`}>{post.commentCount || 0} comments</Link>
                            </div>
                        </div>
                    </div>
                ))}
                {posts.length === 0 && (
                    <div className="text-muted mt-4 ms-2">No posts found in this category.</div>
                )}
            </div>
        </div>
    );
};

export default CategoryPosts;
