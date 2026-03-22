import apiClient from '../utils/apiClient';

// Auth API
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  refreshToken: (token) => apiClient.post('/auth/refresh', {}, { headers: { Authorization: `Bearer ${token}` } }),
};

// Posts API
export const postsAPI = {
  getAllPosts: (page = 0, size = 10) => apiClient.get(`/posts?page=${page}&size=${size}`),
  getAllPostsAdmin: (page = 0, size = 10) => apiClient.get(`/posts/admin?page=${page}&size=${size}`),
  getPostBySlug: (slug) => apiClient.get(`/posts/slug/${slug}`),
  getTrendingPosts: () => apiClient.get('/posts/trending'),
  searchPosts: (keyword, page = 0, size = 10) => apiClient.get(`/posts/search?keyword=${keyword}&page=${page}&size=${size}`),
  getPostsByCategory: (categoryId, page = 0, size = 10) => apiClient.get(`/posts/category/${categoryId}?page=${page}&size=${size}`),
  createPost: (data) => apiClient.post('/posts', data),
  uploadPostImage: (formData) => apiClient.post('/posts/upload-image', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updatePost: (id, data) => apiClient.put(`/posts/${id}`, data),
  deletePost: (id) => apiClient.delete(`/posts/${id}`),
  archivePost: (id) => apiClient.put(`/posts/${id}/archive`),
  unarchivePost: (id) => apiClient.put(`/posts/${id}/unarchive`),
  likePost: (postId) => apiClient.post(`/posts/${postId}/like`),
  unlikePost: (postId) => apiClient.post(`/posts/${postId}/unlike`),
};

// Categories API
export const categoriesAPI = {
  getAllCategories: () => apiClient.get('/categories'),
  getCategoryBySlug: (slug) => apiClient.get(`/categories/${slug}`),
  createCategory: (data) => apiClient.post('/categories', data),
  updateCategory: (id, data) => apiClient.put(`/categories/${id}`, data),
  deleteCategory: (id) => apiClient.delete(`/categories/${id}`),
  getSubcategories: (categoryId) => apiClient.get(`/categories/${categoryId}/subcategories`),
  createSubcategory: (categoryId, data) => apiClient.post(`/categories/${categoryId}/subcategories`, data),
};

// Comments API
export const commentsAPI = {
  getPostComments: (postId, page = 0, size = 10) => apiClient.get(`/comments/post/${postId}?page=${page}&size=${size}`),
  createComment: (postId, data) => apiClient.post(`/comments/post/${postId}`, data),
  deleteComment: (commentId) => apiClient.delete(`/comments/${commentId}`),
  likeComment: (commentId) => apiClient.post(`/comments/${commentId}/like`),
  unlikeComment: (commentId) => apiClient.post(`/comments/${commentId}/unlike`),
};

// Notifications API
export const notificationsAPI = {
  getNotifications: (page = 0, size = 20) => apiClient.get(`/notifications?page=${page}&size=${size}`),
  getUnreadCount: () => apiClient.get('/notifications/unread-count'),
  markAsRead: (id) => apiClient.post(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.post('/notifications/read-all'),
};

// Users API
export const usersAPI = {
  getCurrentProfile: () => apiClient.get('/users/profile'),
  updateProfile: (data) => apiClient.put('/users/profile', data),
  changePassword: (data) => apiClient.put('/users/profile/password', data),
  uploadAvatar: (formData) => apiClient.post('/users/profile/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAllUsers: () => apiClient.get('/users'),
  updateUserRole: (id, role) => apiClient.put(`/users/${id}/role?role=${role}`),
  updateUserProfile: (id, data) => apiClient.put(`/users/${id}/profile`, data),
  resetUserPassword: (id, data) => apiClient.put(`/users/${id}/password/reset`, data),
  deleteUser: (id) => apiClient.delete(`/users/${id}`),
};

// Newsletter API
export const newsletterAPI = {
  subscribe: (email) => apiClient.post('/newsletter/subscribe', { email }),
  unsubscribe: (email) => apiClient.post('/newsletter/unsubscribe', { email }),
};

// Admin Activity & Settings API
export const adminAPI = {
  getActivityLogs: (page = 0, size = 10) => apiClient.get(`/admin/activity-logs?page=${page}&size=${size}`),
  getActivityLogsMe: (page = 0, size = 25, days = 30) => apiClient.get(`/admin/activity-logs/me?page=${page}&size=${size}&days=${days}`),
  getSettings: () => apiClient.get('/admin/settings'),
  updateSetting: (key, value) => apiClient.post('/admin/settings', { key, value }),
};

export const settingsAPI = {
  getPublicSettings: () => apiClient.get('/settings/public'),
};
