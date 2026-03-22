import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import { Spinner, Alert } from 'react-bootstrap';
import { FiUser, FiSave, FiCamera, FiX } from 'react-icons/fi';
import { resolveMediaUrl } from '../utils/media';

const Profile = () => {
    const { user, setUser } = useAuth();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        bio: '',
        profileImage: '',
        email: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [changingPassword, setChangingPassword] = useState(false);

    // Avatar upload state
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await usersAPI.getCurrentProfile();
                const data = res.data;
                setFormData({
                    firstName: data.firstName || '',
                    lastName: data.lastName || '',
                    bio: data.bio || '',
                    profileImage: data.profileImage || '',
                    email: data.email || ''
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

    const handleAvatarClick = () => {
        fileInputRef.current.click();
    };

    const handlePasswordChangeInput = (e) => {
        setPasswordData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
            setMessage({ type: 'danger', text: 'Please fill all password fields.' });
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setMessage({ type: 'danger', text: 'New password must be at least 8 characters.' });
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'danger', text: 'New password and confirm password do not match.' });
            return;
        }

        try {
            setChangingPassword(true);
            await usersAPI.changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setMessage({ type: 'success', text: 'Password changed successfully.' });
        } catch (error) {
            const apiError = typeof error.response?.data === 'string'
                ? error.response.data
                : (error.response?.data?.message || 'Failed to change password.');
            setMessage({ type: 'danger', text: apiError });
        } finally {
            setChangingPassword(false);
        }
    };

    // Drag-and-drop avatar upload
    const handleAvatarChange = async (e) => {
        const file = e.target.files ? e.target.files[0] : e.dataTransfer.files[0];
        if (!file) return;
        setUploadingAvatar(true);
        const avatarData = new FormData();
        avatarData.append('file', file);
        try {
            const res = await usersAPI.uploadAvatar(avatarData);
            const newUrl = typeof res.data === 'string' ? res.data : (res.data.url || res.data.profileImage);
            setFormData(prev => ({ ...prev, profileImage: newUrl }));
            if (setUser) {
                setUser({ ...user, profileImage: newUrl });
            }
            setMessage({ type: 'success', text: 'Avatar uploaded successfully!' });
        } catch (error) {
            console.error('Error uploading avatar:', error);
            setMessage({ type: 'danger', text: 'Failed to upload avatar.' });
        } finally {
            setUploadingAvatar(false);
            if (e.target.value !== undefined) e.target.value = null;
        }
    };

    if (loading) {
        return (
            <div className="content-wrapper d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="border" variant="primary" />
            </div>
        );
    }

    return (
        <div className="content-wrapper">
            <div className="bf-section-header">
                <h1 className="bf-section-title">
                    <FiUser className="bf-section-title-icon" />
                    Edit Profile
                </h1>
            </div>

            {message.text && (
                <Alert variant={message.type} className="mb-4" style={{ borderRadius: 'var(--radius-md)' }}>
                    {message.text}
                </Alert>
            )}

            <div className="row g-4">
                {/* Avatar Section */}
                <div className="col-lg-4">
                    <div className="bf-card text-center h-100 d-flex flex-column align-items-center justify-content-center">
                        <div className="mb-4 position-relative d-inline-block">
                            <div
                                onDrop={handleAvatarChange}
                                onDragOver={e => e.preventDefault()}
                                style={{
                                    width: '180px',
                                    height: '180px',
                                    borderRadius: '50%',
                                    backgroundColor: 'var(--bg-surface-hover)',
                                    backgroundImage: formData.profileImage
                                        ? `url(${resolveMediaUrl(formData.profileImage)}${formData.profileImage.includes('?') ? '' : `?t=${new Date().getTime()}`})`
                                        : 'none',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    border: '4px solid var(--border-color)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: formData.profileImage ? '0' : '4rem',
                                    color: 'var(--text-muted)',
                                    boxShadow: 'var(--shadow-md)',
                                    cursor: 'pointer'
                                }}
                                title="Drag & drop to upload avatar"
                            >
                                {!formData.profileImage && user?.username?.charAt(0).toUpperCase()}
                            </div>

                            <button
                                type="button"
                                onClick={handleAvatarClick}
                                disabled={uploadingAvatar}
                                className="btn btn-primary rounded-circle shadow position-absolute"
                                style={{
                                    bottom: '10px',
                                    right: '60px',
                                    width: '45px',
                                    height: '45px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: 0,
                                    border: '3px solid var(--bg-surface)',
                                    zIndex: 2
                                }}
                                title="Upload avatar"
                            >
                                {uploadingAvatar ? <Spinner animation="border" size="sm" /> : <FiCamera size={18} />}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setFormData(prev => ({ ...prev, profileImage: '' }));
                                    if (setUser) setUser({ ...user, profileImage: '' });
                                    setMessage({ type: 'info', text: 'Avatar removed.' });
                                }}
                                className="btn btn-outline-danger rounded-circle shadow position-absolute"
                                style={{
                                    bottom: '10px',
                                    right: '10px',
                                    width: '45px',
                                    height: '45px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: 0,
                                    border: '3px solid var(--bg-surface)',
                                    zIndex: 2
                                }}
                                title="Remove avatar"
                                disabled={uploadingAvatar || !formData.profileImage}
                            >
                                <FiX size={18} />
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleAvatarChange}
                                style={{ display: 'none' }}
                                accept="image/jpeg, image/png, image/webp"
                            />
                        </div>
                        <h4 className="mb-1 fw-bold" style={{ color: 'var(--text-primary)' }}>{user?.username}</h4>
                        {user?.email && (
                            <div className="text-muted mb-2" style={{ fontSize: '0.9rem' }}>
                                {user.email}
                            </div>
                        )}
                        <span className="badge bg-primary px-3 py-2 mt-1 rounded-pill" style={{ letterSpacing: '0.5px' }}>
                            {user?.role === 'ROLE_SUPERADMIN' ? 'Superadmin' : user?.role === 'ROLE_ADMIN' ? 'Admin' : user?.role?.replace('ROLE_', '') || 'User'}
                        </span>
                    </div>
                </div>

                {/* Form Section */}
                <div className="col-lg-8">
                    <div className="bf-card">
                        <form onSubmit={handleSubmit}>
                            <h5 className="mb-4 fw-bold pb-3" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>Personal Information</h5>

                            <div className="row g-4 mb-4">
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>First Name</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        className="form-control form-control-lg"
                                        placeholder="Enter first name"
                                        style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', borderColor: 'var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.95rem' }}
                                    />
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-semibold" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="form-control form-control-lg"
                                    placeholder="yourname@example.com"
                                    style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', borderColor: 'var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.95rem' }}
                                />
                                <div className="form-text mt-1" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>We'll use this for your account notifications and security.</div>
                            </div>

                            {/* Removed redundant Profile Image field as per request */}

                            <div className="mb-4">
                                <label className="form-label fw-semibold" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Bio</label>
                                <textarea
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    className="form-control"
                                    rows="5"
                                    placeholder="Tell the community about yourself..."
                                    style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', borderColor: 'var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: '0.95rem', resize: 'none' }}
                                ></textarea>
                            </div>

                            <div className="d-flex justify-content-end mt-5 pt-3" style={{ borderTop: '1px solid var(--border-color)' }}>
                                <button
                                    type="submit"
                                    className="btn btn-primary px-5 py-2 d-flex align-items-center fw-bold"
                                    disabled={saving}
                                    style={{ borderRadius: 'var(--radius-full)', transition: 'all 0.2s', fontSize: '0.95rem' }}
                                >
                                    {saving ? (
                                        <>
                                            <Spinner animation="border" size="sm" className="me-2" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <FiSave className="me-2" size={18} />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        <form onSubmit={handleChangePassword} className="mt-5 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
                            <h5 className="mb-4 fw-bold" style={{ color: 'var(--text-primary)' }}>Security</h5>
                            <div className="row g-3">
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Current Password</label>
                                    <input
                                        type="password"
                                        name="currentPassword"
                                        value={passwordData.currentPassword}
                                        onChange={handlePasswordChangeInput}
                                        className="form-control"
                                        style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>New Password</label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        value={passwordData.newPassword}
                                        onChange={handlePasswordChangeInput}
                                        className="form-control"
                                        style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-semibold" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Confirm Password</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={passwordData.confirmPassword}
                                        onChange={handlePasswordChangeInput}
                                        className="form-control"
                                        style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
                                    />
                                </div>
                            </div>
                            <div className="d-flex justify-content-end mt-4">
                                <button
                                    type="submit"
                                    className="btn btn-outline-primary px-4 py-2 fw-bold"
                                    disabled={changingPassword}
                                    style={{ borderRadius: 'var(--radius-full)' }}
                                >
                                    {changingPassword ? 'Updating...' : 'Change Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
