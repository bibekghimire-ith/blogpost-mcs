import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { formatDistanceToNow } from 'date-fns';
import { postsAPI } from '../services/api';
import CategoryNav from '../components/CategoryNav';

const SearchResults = () => {
    const location = useLocation();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Parse the query parameter 'q'
    const searchParams = new URLSearchParams(location.search);
    const query = searchParams.get('q') || '';

    useEffect(() => {
        const fetchSearchResults = async () => {
            if (!query.trim()) {
                setPosts([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);
            try {
                // Call the search endpoint
                const postsRes = await postsAPI.searchPosts(query, 0, 30);
                setPosts(postsRes.data.content);
            } catch (err) {
                console.error('Error fetching search results:', err);
                setError('Failed to load search results.');
            } finally {
                setLoading(false);
            }
        };

        fetchSearchResults();
    }, [query]);

    if (loading) {
        return (
            <div className="content-wrapper">
                <CategoryNav />
                <div className="text-center mt-5"><Spinner animation="border" variant="warning" /></div>
            </div>
        );
    }

    return (
        <div className="content-wrapper">
            <CategoryNav />

            <div className="category-header mb-4">
                <h2 className="fw-bold text-white">Search Results</h2>
                {query ? (
                    <p className="text-muted">Showing results for: <strong>"{query}"</strong></p>
                ) : (
                    <p className="text-muted">Enter a search term above.</p>
                )}
            </div>

            {error && <div className="alert alert-danger mx-2 mt-3">{error}</div>}

            <div className="row g-4">
                {posts.map((post) => (
                    <div key={post.id} className="col-md-6 col-lg-4">
                        <Link to={`/posts/${post.slug}`} className="text-decoration-none">
                            <div className="bf-card h-100 d-flex flex-column p-0 overflow-hidden">
                                <img
                                    src={post.featuredImage?.startsWith('http') ? post.featuredImage : `http://localhost:8085/${post.featuredImage}`}
                                    alt={post.title}
                                    className="w-100"
                                    style={{ height: '200px', objectFit: 'cover' }}
                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/400x200?text=No+Image'; }}
                                />
                                <div className="p-3 d-flex flex-column flex-grow-1">
                                    <span className="bf-article-card-category mb-2">
                                        {post.category?.name || 'News'}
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
                {posts.length === 0 && !loading && query && (
                    <div className="col-12 text-center py-5 text-muted">
                        No posts found matching your search.
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchResults;
