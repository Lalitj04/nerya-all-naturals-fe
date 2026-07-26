import { useState, useEffect, useCallback } from 'react';
import * as blogService from '../../services/blogService';
import { Spinner, ErrorMessage } from '../common';
import { MediaUploader } from './MediaUploader';

const emptyForm = { title: '', excerpt: '', content: '' };
const PAGE_SIZE = 10;

const AdminBlog = () => {
  const [posts, setPosts] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 0, totalPages: 0, last: true });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [cover, setCover] = useState([]);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    blogService
      .getBlogsAdmin({ page, size: PAGE_SIZE, sort: 'createdAt,desc' })
      .then((data) => {
        setPosts(data.content || []);
        setPageInfo({ page: data.page, totalPages: data.totalPages, last: data.last });
      })
      .catch((err) => setError(err.apiError || { message: 'Failed to load posts' }))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditing(null);
    setShowForm(false);
    setSaveError(null);
    setCover([]);
  };

  const handleEdit = (p) => {
    setForm({ title: p.title || '', excerpt: p.excerpt || '', content: p.content || '' });
    setCover(p.images || []);
    setEditing(p);
    setShowForm(true);
    setSaveError(null);
  };

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError(null);
    const payload = {
      title: form.title.trim(),
      excerpt: form.excerpt.trim() || null,
      content: form.content,
    };
    try {
      if (editing) {
        await blogService.updateBlog(editing.id, payload);
      } else {
        await blogService.createBlog(payload);
      }
      resetForm();
      load();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to save post' });
    }
  };

  const handlePublishToggle = async (p) => {
    setSaveError(null);
    try {
      if (p.status === 'PUBLISHED') {
        await blogService.unpublishBlog(p.id);
      } else {
        await blogService.publishBlog(p.id);
      }
      load();
    } catch (err) {
      setSaveError(
        err.apiError || { message: 'Failed to change status (content required to publish).' }
      );
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    try {
      await blogService.deleteBlog(p.id);
      load();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to delete post' });
    }
  };

  if (loading) return <Spinner label="Loading posts…" />;
  if (error) return <ErrorMessage error={error} onRetry={load} />;

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2>Blog</h2>
        <button
          type="button"
          className="admin-btn primary"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          Add Post
        </button>
      </div>

      {saveError && <ErrorMessage error={saveError} />}

      {showForm && (
        <form className="admin-product-form" onSubmit={handleSubmit}>
          <h3>{editing ? 'Edit Post' : 'New Post'}</h3>
          <div className="form-row">
            <label>Title</label>
            <input value={form.title} onChange={setField('title')} required maxLength={200} />
          </div>
          <div className="form-row">
            <label>Excerpt</label>
            <textarea value={form.excerpt} onChange={setField('excerpt')} rows={2} maxLength={500} />
          </div>
          <div className="form-row">
            <label>Content (HTML/Markdown)</label>
            <textarea value={form.content} onChange={setField('content')} rows={10} />
          </div>
          {editing ? (
            <div className="form-row">
              <label>Cover image</label>
              <MediaUploader
                category="BLOG"
                blogId={editing.id}
                existing={cover}
                onUploaded={(asset) => setCover((c) => [...c, asset])}
                onRemove={(asset) => setCover((c) => c.filter((x) => x.id !== asset.id))}
              />
            </div>
          ) : (
            <p className="muted">Save the post first, then add a cover image.</p>
          )}
          <div className="form-actions">
            <button type="submit" className="admin-btn primary">
              {editing ? 'Update' : 'Create'} Post
            </button>
            <button type="button" className="admin-btn secondary" onClick={resetForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Slug</th>
              <th>Status</th>
              <th>Published</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => (
              <tr key={p.id}>
                <td>{p.title}</td>
                <td>{p.slug}</td>
                <td>{p.status}</td>
                <td>{p.publishedAt ? new Date(p.publishedAt).toLocaleDateString() : '—'}</td>
                <td>
                  <button type="button" className="admin-btn small" onClick={() => handleEdit(p)}>Edit</button>
                  <button type="button" className="admin-btn small" onClick={() => handlePublishToggle(p)}>
                    {p.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button type="button" className="admin-btn small danger" onClick={() => handleDelete(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageInfo.totalPages > 1 && (
        <div className="pagination">
          <button className="admin-btn secondary" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
            Previous
          </button>
          <span>Page {pageInfo.page + 1} of {pageInfo.totalPages}</span>
          <button className="admin-btn secondary" disabled={pageInfo.last} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}
    </section>
  );
};

export { AdminBlog };
