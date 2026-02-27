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
  uploadAvatar: (formData) => apiClient.post('/users/profile/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};
