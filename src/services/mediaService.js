import apiClient from './apiClient';

// POST /api/media/admin/upload — multipart: file, category, sortOrder, optional
// display copy (altText/title/subtitle/linkUrl/linkText) and one owning entity
// id (productId/categoryId/blogId).
export const uploadMedia = (
  file,
  {
    category,
    altText,
    title,
    subtitle,
    linkUrl,
    linkText,
    sortOrder,
    productId,
    categoryId,
    blogId,
  } = {}
) => {
  const form = new FormData();
  form.append('file', file);
  if (category != null) form.append('category', category);
  if (altText != null) form.append('altText', altText);
  if (title != null) form.append('title', title);
  if (subtitle != null) form.append('subtitle', subtitle);
  if (linkUrl != null) form.append('linkUrl', linkUrl);
  if (linkText != null) form.append('linkText', linkText);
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

// --- Public reads (no auth) ---
// Active assets in a category, sorted by sortOrder (e.g. HERO / BANNER slides).
export const getMediaByCategory = (category) =>
  apiClient.get(`/api/media/category/${category}`).then((r) => r.data);

export const getMedia = (params = {}) =>
  apiClient.get('/api/media', { params }).then((r) => r.data);
