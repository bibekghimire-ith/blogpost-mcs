import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import NavBar from './components/Navbar';
import Home from './pages/Home';
import PostsList from './pages/PostsList';
import PostDetail from './pages/PostDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import CreatePost from './pages/CreatePost';
import EditPost from './pages/EditPost';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import MyActivity from './pages/MyActivity';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOverview from './pages/admin/AdminOverview';
import ManageUsers from './pages/admin/ManageUsers';
import ManagePosts from './pages/admin/ManagePosts';
import ManageCategories from './pages/admin/ManageCategories';
import SystemSettings from './pages/admin/SystemSettings';
import CategoryPosts from './pages/CategoryPosts';
import SearchResults from './pages/SearchResults';
import ProtectedRoute from './components/ProtectedRoute';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import { SettingsProvider, SettingsContext } from './context/SettingsContext';

function App() {
  return (
    <SettingsProvider>
      <Router>
        <ThemeProvider>
          <AuthProvider>
            <div className="app-container">
              <NavBar />
              <main className="content-wrapper">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/posts" element={<PostsList />} />
                  <Route path="/posts/:slug" element={<PostDetail />} />
                  <Route path="/category/:slug" element={<CategoryPosts />} />
                  <Route path="/search" element={<SearchResults />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                  <Route path="/profile/activity" element={<ProtectedRoute><MyActivity /></ProtectedRoute>} />

                  <Route path="/admin/posts/create" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
                  <Route path="/admin/posts/edit/:slug" element={<ProtectedRoute><EditPost /></ProtectedRoute>} />

                  <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>}>
                    <Route index element={<AdminOverview />} />
                    <Route path="users" element={<ManageUsers />} />
                    <Route path="posts" element={<ManagePosts />} />
                    <Route path="categories" element={<ManageCategories />} />
                    <Route path="settings" element={<SystemSettings />} />
                  </Route>
                </Routes>
              </main>
              <SettingsFooter />
            </div>
          </AuthProvider>
        </ThemeProvider>
      </Router>
    </SettingsProvider>
  );
}

function SettingsFooter() {
  const settingsContextValue = React.useContext(SettingsContext);
  const settings = settingsContextValue?.settings || {};
  const currentSettings = settings || {};
  const footerText = currentSettings.footer_text || `© ${new Date().getFullYear()} ByteFeed — Tech News Reimagined`;
  const enableNewsletter = currentSettings.enable_newsletter === 'true';

  const [email, setEmail] = React.useState('');
  const [status, setStatus] = React.useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    try {
      const { newsletterAPI } = require('./services/api');
      await newsletterAPI.subscribe(email);
      setStatus('success');
      setEmail('');
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  return (
    <>
      {enableNewsletter && (
        <div style={{ backgroundColor: 'var(--bg-card)', padding: 'var(--space-xl) var(--space-md)', textAlign: 'center', borderTop: '1px solid var(--border-color)' }}>
          <h3 style={{ marginBottom: 'var(--space-sm)' }}>Subscribe to Our Newsletter</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>Get the latest tech news delivered right to your inbox.</p>
          <form style={{ display: 'flex', gap: 'var(--space-sm)', justifyContent: 'center', maxWidth: '400px', margin: '0 auto' }} onSubmit={handleSubscribe}>
            <input 
              type="email" 
              placeholder="Enter your email" 
              required 
              className="bf-input" 
              style={{ flex: 1 }} 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="bf-btn bf-btn-primary">Subscribe</button>
          </form>
          {status === 'success' && <p style={{ color: 'var(--success)', marginTop: '10px' }}>Subscribed successfully!</p>}
          {status === 'error' && <p style={{ color: 'var(--danger)', marginTop: '10px' }}>Subscription failed or already subscribed.</p>}
        </div>
      )}
      <footer className="bf-footer">
        <p>{footerText}</p>
      </footer>
    </>
  );
}

export default App;
