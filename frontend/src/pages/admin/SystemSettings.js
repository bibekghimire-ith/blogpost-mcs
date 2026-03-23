import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { Spinner, Form, Alert, Button } from 'react-bootstrap';
import { FiSettings, FiSave, FiInfo, FiXCircle } from 'react-icons/fi';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';

const SystemSettings = () => {
    const { user } = useAuth();
    const [settings, setSettings] = useState([]);
    const [draft, setDraft] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(null); // Key being saved
    const [message, setMessage] = useState({ type: '', text: '' });
    const { refreshSettings } = useSettings() || {};

    useEffect(() => {
        if (user?.role === 'SUPERADMIN') {
            fetchSettings();
        } else {
            setLoading(false);
        }
    }, [user]);

    const fetchSettings = async () => {
        try {
            const response = await adminAPI.getSettings();
            setSettings(response.data);
            // Initialize draft state
            const draftObj = {};
            response.data.forEach(s => { draftObj[s.key] = s.value; });
            setDraft(draftObj);
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDraftChange = (key, value) => {
        setDraft(prev => ({ ...prev, [key]: value }));
    };

    const handleUpdate = async (key) => {
        setSaving(key);
        try {
            await adminAPI.updateSetting(key, draft[key]);
            setMessage({ type: 'success', text: `Setting "${key}" updated successfully.` });
            setSettings(settings.map(s => s.key === key ? { ...s, value: draft[key] } : s));
            if (refreshSettings) refreshSettings();
        } catch (error) {
            console.error('Error updating setting:', error);
            setMessage({ type: 'danger', text: `Failed to update "${key}".` });
        } finally {
            setSaving(null);
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    const handleReset = (key) => {
        const orig = settings.find(s => s.key === key)?.value;
        setDraft(prev => ({ ...prev, [key]: orig }));
    };

    // Helper: type-aware input
    const renderInput = (setting) => {
        if (setting.value === 'true' || setting.value === 'false') {
            return (
                <Form.Check
                    type="switch"
                    id={`switch-${setting.key}`}
                    label={draft[setting.key] === 'true' ? 'Enabled' : 'Disabled'}
                    checked={draft[setting.key] === 'true'}
                    onChange={e => handleDraftChange(setting.key, e.target.checked ? 'true' : 'false')}
                    disabled={saving === setting.key}
                    style={{ margin: 0, fontSize: '1rem', fontWeight: 500 }}
                />
            );
        }
        // Email field
        if (setting.key.includes('email')) {
            return (
                <Form.Control
                    type="email"
                    className="bf-input"
                    value={draft[setting.key] || ''}
                    onChange={e => handleDraftChange(setting.key, e.target.value)}
                    id={`input-${setting.key}`}
                    style={{ flex: 1 }}
                    disabled={saving === setting.key}
                />
            );
        }
        // Default: text
        return (
            <Form.Control
                type="text"
                className="bf-input"
                value={draft[setting.key] || ''}
                onChange={e => handleDraftChange(setting.key, e.target.value)}
                id={`input-${setting.key}`}
                style={{ flex: 1 }}
                disabled={saving === setting.key}
            />
        );
    };

    if (user && user.role !== 'SUPERADMIN') {
        return <Navigate to="/admin" replace />;
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <Spinner animation="border" />
            </div>
        );
    }

    return (
        <div className="bf-fade-in">
            <div className="bf-section-header">
                <h2 className="bf-section-title">
                    <FiSettings className="bf-section-title-icon" />
                    System Configuration
                </h2>
            </div>

            {message.text && (
                <Alert variant={message.type} className="bf-alert">
                    {message.text}
                </Alert>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                {settings.length === 0 ? (
                    <div className="bf-card" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                        <FiInfo size={32} color="var(--text-muted)" style={{ marginBottom: 'var(--space-md)' }} />
                        <p style={{ color: 'var(--text-muted)' }}>No system settings found. Settings will appear here once added to the database.</p>
                    </div>
                ) : (
                    settings.map((setting) => {
                        const changed = draft[setting.key] !== setting.value;
                        return (
                            <div key={setting.key} className="bf-card" style={{ padding: 'var(--space-lg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-sm)' }}>
                                    <div>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>{setting.key.replace(/_/g, ' ').toUpperCase()}</h3>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '4px 0 0' }}>{setting.description || 'Global system configuration'}</p>
                                    </div>
                                    <div className="bf-badge bf-badge-primary">System</div>
                                </div>

                                <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-md)', alignItems: 'center' }}>
                                    {renderInput(setting)}

                                    {changed && (
                                        <>
                                            <Button
                                                className="bf-btn bf-btn-ghost bf-btn-sm"
                                                disabled={saving === setting.key}
                                                onClick={() => handleUpdate(setting.key)}
                                                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                                            >
                                                {saving === setting.key ? <Spinner animation="border" size="sm" /> : <FiSave />}
                                                Save
                                            </Button>
                                            <Button
                                                className="bf-btn bf-btn-ghost bf-btn-sm"
                                                variant="outline-secondary"
                                                onClick={() => handleReset(setting.key)}
                                                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                                                disabled={saving === setting.key}
                                            >
                                                <FiXCircle />
                                                Cancel
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default SystemSettings;
