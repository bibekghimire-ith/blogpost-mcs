import React, { useState, useEffect } from 'react';
import { Form, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...data } = formData;
      const response = await authAPI.register(data);
      const authData = response.data.data || response.data;
      login(authData.user, authData.accessToken, authData.refreshToken);
      navigate('/');
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Registration failed. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bf-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
          <div className="bf-logo" style={{ width: '56px', height: '56px', fontSize: '1.5rem', margin: '0 auto var(--space-md)' }}>B</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>Create your account</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 'var(--space-sm)' }}>Join the ByteFeed community</p>
        </div>

        <div className="bf-card" style={{ padding: 'var(--space-xl)' }}>
          {error && <Alert variant="danger" style={{ borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
              <Form.Group>
                <Form.Label style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>First Name</Form.Label>
                <Form.Control type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="John" style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
              </Form.Group>
              <Form.Group>
                <Form.Label style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Last Name</Form.Label>
                <Form.Control type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Doe" style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
              </Form.Group>
            </div>

            <Form.Group className="mb-3" style={{ marginTop: 'var(--space-md)' }}>
              <Form.Label style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Username</Form.Label>
              <Form.Control type="text" name="username" value={formData.username} onChange={handleChange} required placeholder="johndoe" style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Email</Form.Label>
              <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Password</Form.Label>
              <Form.Control type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Confirm Password</Form.Label>
              <Form.Control type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required placeholder="••••••••" style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)' }} />
            </Form.Group>

            <button className="bf-btn bf-btn-primary" type="submit" disabled={loading} style={{ width: '100%', padding: '12px', fontSize: '0.95rem' }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </Form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 'var(--space-lg)', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
