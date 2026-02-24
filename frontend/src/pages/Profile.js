import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import { Form, Button, Spinner, Alert } from 'react-bootstrap';
import { FiUser, FiSave } from 'react-icons/fi';

const Profile = () => {
    const { user, setUser } = useAuth();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        bio: '',
        profileImage: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await usersAPI.getCurrentProfile();
                const data = res.data;
                setFormData({
                    firstName: data.firstName || '',
                    lastName: data.lastName || '',
                    bio: data.bio || '',
                    profileImage: data.profileImage || ''
                });
            } catch (error) {
                console.error('Error fetching profile:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: '', text: '' });
        try {
            const res = await usersAPI.updateProfile(formData);
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
            // Update local auth context if needed
            if (setUser) {
                setUser({ ...user, ...res.data });
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            setMessage({ type: 'danger', text: 'Failed to update profile.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="text-center mt-5"><Spinner animation="border" variant="warning" /></div>;
    }

    return (
        <div className="content-wrapper">
            <div className="hn-navbar" style={{ padding: '20px', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '2px' }}>
                <h3 className="hn-brand" style={{ display: 'flex', alignItems: 'center' }}>
                    <FiUser style={{ marginRight: '10px' }} />
                    Edit Profile: {user?.username}
                </h3>

                {message.text && (
                    <Alert variant={message.type} className="mt-3" style={{ fontSize: '0.9rem', borderRadius: '2px' }}>
                        {message.text}
                    </Alert>
                )}

                <Form onSubmit={handleSubmit} className="mt-4">
                    <Form.Group className="mb-3">
                        <Form.Label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>First Name</Form.Label>
                        <Form.Control
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            className="hn-form-control"
                            placeholder="First name"
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Last Name</Form.Label>
                        <Form.Control
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            className="hn-form-control"
                            placeholder="Last name"
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Profile Image URL</Form.Label>
                        <Form.Control
                            type="text"
                            name="profileImage"
                            value={formData.profileImage}
                            onChange={handleChange}
                            className="hn-form-control"
                            placeholder="https://..."
                        />
                    </Form.Group>

                    <Form.Group className="mb-4">
                        <Form.Label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Bio</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={4}
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            className="hn-form-control"
                            placeholder="Tell us about yourself..."
                        />
                    </Form.Group>

                    <Button
                        type="submit"
                        className="hn-btn"
                        disabled={saving}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        {saving ? (
                            <Spinner animation="border" size="sm" style={{ marginRight: '10px' }} />
                        ) : (
                            <FiSave style={{ marginRight: '10px' }} />
                        )}
                        Save Changes
                    </Button>
                </Form>
            </div>
        </div>
    );
};

export default Profile;
