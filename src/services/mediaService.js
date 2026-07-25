import apiClient from './apiClient';

// POST /api/media/admin/upload — multipart: file, category, altText, sortOrder,
// and one of productId/categoryId/blogId
export const uploadMedia = (file, { category, altText, sortOrder, productId, categoryId, blogId } = {}) => {
  const form = new FormData();
  form.append('file', file);
  if (category != null) form.append('category', category);
  if (altText != null) form.append('altText', altText);
  if (sortOrder != null) form.append('sortOrder', sortOrder);
  if (productId != null) form.append('productId', productId);
  if (categoryId != null) form.append('categoryId', categoryId);
  if (blogId != null) form.append('blogId', blogId);
  return apiClient
    .post('/api/media/admin/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then((r) => r.data);
};

export const updateMedia = (id, payload) =>
  apiClient.put(`/api/media/admin/${id}`, payload).then((r) => r.data);

export const deleteMedia = (id, hard = false) =>
  apiClient.delete(`/api/media/admin/${id}`, { params: { hard } });
