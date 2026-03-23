import React from 'react';
import { FiActivity } from 'react-icons/fi';

// ActivityLogs page is hidden/disabled as per QA/bug list item 7
const ActivityLogs = () => {
    return (
        <div className="bf-fade-in">
            <div className="bf-section-header">
                <h2 className="bf-section-title">
                    <FiActivity className="bf-section-title-icon" />
                    System Activity Logs
                </h2>
            </div>
            <div className="bf-card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)' }}>This section is temporarily unavailable.</p>
            </div>
        </div>
    );
};

export default ActivityLogs;
