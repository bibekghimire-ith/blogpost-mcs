import React, { createContext, useContext, useState, useEffect } from 'react';
import { settingsAPI } from '../services/api';

export const SettingsContext = createContext();

export const useSettings = () => {
    return useContext(SettingsContext);
};

export const SettingsProvider = ({ children }) => {
    const [settings, setSettings] = useState(() => {
        const savedSettings = localStorage.getItem('siteSettings');
        return savedSettings ? JSON.parse(savedSettings) : {};
    });
    const [loading, setLoading] = useState(true);

    const fetchSettings = async () => {
        try {
            const response = await settingsAPI.getPublicSettings();
            const fetchedSettings = response.data;
            setSettings(fetchedSettings);
            localStorage.setItem('siteSettings', JSON.stringify(fetchedSettings));
            
            // Apply document title
            if (fetchedSettings.website_title) {
                document.title = fetchedSettings.website_title;
            }
        } catch (error) {
            console.error('Failed to fetch public settings:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const value = {
        settings,
        loading,
        refreshSettings: fetchSettings
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
};
