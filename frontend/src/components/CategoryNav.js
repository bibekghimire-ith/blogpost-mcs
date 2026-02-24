import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { categoriesAPI } from '../services/api';

const CategoryNav = () => {
    const [categories, setCategories] = useState([]);
    const location = useLocation();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await categoriesAPI.getAllCategories();
                setCategories(response.data);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };
        fetchCategories();
    }, []);

    const isActive = (path) => location.pathname === path;

    return (
        <div className="category-nav">
            <Link to="/" className={`category-chip ${isActive('/') ? 'active' : ''}`}>All</Link>
            {categories.map(category => (
                <Link
                    key={category.id}
                    to={`/category/${category.slug}`}
                    className={`category-chip ${isActive(`/category/${category.slug}`) ? 'active' : ''}`}
                >
                    {category.name}
                </Link>
            ))}
        </div>
    );
};

export default CategoryNav;
