import apiClient from './apiClient';

export const getBlogs = (params = {}) =>
  apiClient.get('/api/blogs', { params }).then((r) => r.data);

export const getBlog = (slug) =>
  apiClient.get(`/api/blogs/${slug}`).then((r) => r.data);

// Admin
export const getBlogsAdmin = (params = {}) =>
  apiClient.get('/api/blogs/admin', { params }).then((r) => r.data);

export const createBlog = (payload) =>
  apiClient.post('/api/blogs/admin', payload).then((r) => r.data);

export const updateBlog = (id, payload) =>
  apiClient.put(`/api/blogs/admin/${id}`, payload).then((r) => r.data);

export const publishBlog = (id) =>
  apiClient.post(`/api/blogs/admin/${id}/publish`).then((r) => r.data);

export const unpublishBlog = (id) =>
  apiClient.post(`/api/blogs/admin/${id}/unpublish`).then((r) => r.data);

export const deleteBlog = (id) =>
  apiClient.delete(`/api/blogs/admin/${id}`);
