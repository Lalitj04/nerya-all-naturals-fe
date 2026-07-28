import { useState, useEffect, useCallback } from 'react';
import * as mediaService from '../../services/mediaService';
import { Spinner, ErrorMessage } from '../common';

// Categories manageable as standalone landing-page media (not tied to a product,
// category or blog — those are handled inside their own admin forms).
const CATEGORIES = ['HERO', 'BANNER', 'GALLERY'];

const emptyForm = {
  altText: '',
  title: '',
  subtitle: '',
  linkUrl: '',
  linkText: '',
  sortOrder: 0,
};

const AdminMedia = () => {
  const [category, setCategory] = useState('HERO');
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    mediaService
      .getMediaByCategory(category)
      .then((data) => setAssets(Array.isArray(data) ? data : data.content || []))
      .catch((err) => setError(err.apiError || { message: 'Failed to load media' }))
      .finally(() => setLoading(false));
  }, [category]);

  useEffect(() => {
    load();
  }, [load]);

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setActionError({ message: 'Please choose an image file.' });
      return;
    }
    setUploading(true);
    setActionError(null);
    try {
      await mediaService.uploadMedia(file, {
        category,
        altText: form.altText || undefined,
        title: form.title || undefined,
        subtitle: form.subtitle || undefined,
        linkUrl: form.linkUrl || undefined,
        linkText: form.linkText || undefined,
        sortOrder: Number(form.sortOrder) || 0,
      });
      setForm(emptyForm);
      setFile(null);
      e.target.reset();
      load();
    } catch (err) {
      setActionError(err.apiError || { message: 'Upload failed' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (asset) => {
    if (!window.confirm('Delete this media asset?')) return;
    setActionError(null);
    try {
      await mediaService.deleteMedia(asset.id);
      load();
    } catch (err) {
      setActionError(err.apiError || { message: 'Failed to delete media' });
    }
  };

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2>Media</h2>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <p className="admin-section-desc">
        Manage {category} slides shown on the landing page. Items are ordered by
        sort order (0 first). Title/subtitle overlay the image; link makes the
        slide clickable.
      </p>

      {actionError && <ErrorMessage error={actionError} />}

      <form className="admin-product-form" onSubmit={handleUpload}>
        <h3>Add {category} image</h3>
        <div className="form-row">
          <label>Image file</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
        </div>
        <div className="form-row">
          <label>Title (overlay heading)</label>
          <input value={form.title} onChange={setField('title')} />
        </div>
        <div className="form-row">
          <label>Subtitle</label>
          <input value={form.subtitle} onChange={setField('subtitle')} />
        </div>
        <div className="form-row">
          <label>Link URL (e.g. /products/all or https://…)</label>
          <input value={form.linkUrl} onChange={setField('linkUrl')} />
        </div>
        <div className="form-row">
          <label>Link/CTA text</label>
          <input value={form.linkText} onChange={setField('linkText')} placeholder="Shop now" />
        </div>
        <div className="form-row">
          <label>Alt text</label>
          <input value={form.altText} onChange={setField('altText')} />
        </div>
        <div className="form-row">
          <label>Sort order</label>
          <input type="number" min={0} value={form.sortOrder} onChange={setField('sortOrder')} />
        </div>
        <div className="form-actions">
          <button type="submit" className="admin-btn primary" disabled={uploading}>
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </div>
      </form>

      {loading && <Spinner label="Loading media…" />}
      {!loading && error && <ErrorMessage error={error} onRetry={load} />}
      {!loading && !error && assets.length === 0 && (
        <p className="muted">No {category} media yet.</p>
      )}

      {!loading && !error && assets.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Subtitle</th>
                <th>Link</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div className="admin-thumb">
                      {a.publicUrl ? <img src={a.publicUrl} alt={a.altText || ''} /> : <span>—</span>}
                    </div>
                  </td>
                  <td>{a.title || '—'}</td>
                  <td>{a.subtitle || '—'}</td>
                  <td>
                    {a.linkUrl ? `${a.linkText ? `${a.linkText}: ` : ''}${a.linkUrl}` : '—'}
                  </td>
                  <td>{a.sortOrder ?? 0}</td>
                  <td>
                    <button type="button" className="admin-btn small danger" onClick={() => handleDelete(a)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export { AdminMedia };
