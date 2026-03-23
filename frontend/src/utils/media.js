const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '/api';

export const resolveMediaUrl = (value) => {
  if (!value) return '';
  const url = String(value);

  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }

  if (url.startsWith('/api/')) {
    return url;
  }

  if (url.startsWith('/uploads/')) {
    return `${API_BASE_URL}${url}`;
  }

  if (url.startsWith('uploads/')) {
    return `${API_BASE_URL}/${url}`;
  }

  return `${API_BASE_URL}/${url.replace(/^\/+/, '')}`;
};
