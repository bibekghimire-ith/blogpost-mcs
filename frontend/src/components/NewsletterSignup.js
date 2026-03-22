import React, { useState } from 'react';
import { newsletterAPI } from '../services/api';
import { FiMail, FiCheck, FiAlertCircle } from 'react-icons/fi';

const NewsletterSignup = () => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) return;

        setStatus('loading');
        try {
            await newsletterAPI.subscribe(email);
            setStatus('success');
            setMessage('Thanks for subscribing!');
            setEmail('');
        } catch (error) {
            console.error('Newsletter error:', error);
            setStatus('error');
            setMessage('Something went wrong. Please try again.');
        }
    };

    return (
        <div className="bf-card" style={{
            padding: 'var(--space-xl)',
            background: 'linear-gradient(135deg, var(--card-bg) 0%, var(--bg-secondary) 100%)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'rgba(59, 130, 246, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary)'
                }}>
                    <FiMail size={24} />
                </div>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Weekly Engineering Insights</h3>
                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Join 10,000+ developers receiving our best content.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                <input
                    type="email"
                    className="bf-input"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={status === 'loading'}
                    style={{ flex: 1 }}
                />
                <button
                    type="submit"
                    className="bf-btn bf-btn-primary"
                    disabled={status === 'loading' || !email}
                >
                    {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
                </button>
            </form>

            {status === 'success' && (
                <div style={{ marginTop: 'var(--space-md)', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                    <FiCheck /> {message}
                </div>
            )}
            {status === 'error' && (
                <div style={{ marginTop: 'var(--space-md)', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                    <FiAlertCircle /> {message}
                </div>
            )}
        </div>
    );
};

export default NewsletterSignup;
