import { useState, useEffect, useCallback } from 'react';
import * as productsService from '../../services/productsService';
import { useCategories } from '../../context/CategoriesContext';
import { Spinner, ErrorMessage } from '../common';
import { MediaUploader } from './MediaUploader';

const emptyForm = {
  name: '',
  sku: '',
  shortDescription: '',
  longDescription: '',
  price: '',
  sellingPrice: '',
  discountPercentage: '',
  brand: '',
  weight: '',
  quantity: 0,
  minQuantity: '',
  isFeatured: false,
  isActive: true,
  categoryId: '',
  tags: '',
  metaTitle: '',
  metaDescription: '',
};

const AdminProducts = () => {
  const { categories, getCategoryName } = useCategories();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [media, setMedia] = useState([]);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    productsService
      .getAllProductsAdmin()
      .then((data) => setProducts(Array.isArray(data) ? data : data.content || []))
      .catch((err) => setError(err.apiError || { message: 'Failed to load products' }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setSaveError(null);
    setMedia([]);
  };

  const handleEdit = (p) => {
    setForm({
      name: p.name || '',
      sku: p.sku || '',
      shortDescription: p.shortDescription || '',
      longDescription: p.longDescription || '',
      price: p.price ?? '',
      sellingPrice: p.sellingPrice ?? '',
      discountPercentage: p.discountPercentage ?? '',
      brand: p.brand || '',
      weight: p.weight || '',
      quantity: p.quantity ?? 0,
      minQuantity: p.minQuantity ?? '',
      isFeatured: !!p.isFeatured,
      isActive: p.isActive ?? true,
      categoryId: p.categoryId ?? '',
      tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
      metaTitle: p.metaTitle || '',
      metaDescription: p.metaDescription || '',
    });
    setMedia(p.images || []);
    setEditingId(p.id);
    setShowForm(true);
    setSaveError(null);
  };

  const setField = (key) => (e) => {
    const value =
      e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const buildPayload = () => ({
    name: form.name.trim(),
    sku: form.sku.trim(),
    shortDescription: form.shortDescription.trim(),
    longDescription: form.longDescription.trim(),
    price: Number(form.price) || 0,
    sellingPrice: Number(form.sellingPrice) || 0,
    discountPercentage:
      form.discountPercentage === '' ? null : Number(form.discountPercentage),
    brand: form.brand.trim() || null,
    weight: form.weight.trim() || null,
    quantity: Number(form.quantity) || 0,
    minQuantity: form.minQuantity === '' ? null : Number(form.minQuantity),
    isFeatured: form.isFeatured,
    isActive: form.isActive,
    categoryId: Number(form.categoryId),
    tags: form.tags
      ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [],
    metaTitle: form.metaTitle.trim() || null,
    metaDescription: form.metaDescription.trim() || null,
    mediaAssetIds: media.map((m) => m.id),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError(null);
    try {
      const payload = buildPayload();
      if (editingId) {
        await productsService.updateProduct(editingId, payload);
      } else {
        await productsService.createProduct(payload);
      }
      resetForm();
      load();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to save product' });
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await productsService.deleteProduct(p.id);
      load();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to delete product' });
    }
  };

  if (loading) return <Spinner label="Loading products…" />;
  if (error) return <ErrorMessage error={error} onRetry={load} />;

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2>All Products</h2>
        <button
          type="button"
          className="admin-btn primary"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          Add Product
        </button>
      </div>

      {saveError && <ErrorMessage error={saveError} />}

      {showForm && (
        <form className="admin-product-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit Product' : 'New Product'}</h3>
          <div className="form-row">
            <label>Name</label>
            <input value={form.name} onChange={setField('name')} required />
          </div>
          <div className="form-row">
            <label>SKU</label>
            <input value={form.sku} onChange={setField('sku')} required placeholder="LAV-001" />
          </div>
          <div className="form-row">
            <label>Short description</label>
            <textarea value={form.shortDescription} onChange={setField('shortDescription')} rows={2} />
          </div>
          <div className="form-row">
            <label>Long description</label>
            <textarea value={form.longDescription} onChange={setField('longDescription')} rows={4} />
          </div>
          <div className="form-row">
            <label>Price (₹)</label>
            <input type="number" min={0} step="0.01" value={form.price} onChange={setField('price')} required />
          </div>
          <div className="form-row">
            <label>Selling price (₹)</label>
            <input type="number" min={0} step="0.01" value={form.sellingPrice} onChange={setField('sellingPrice')} required />
          </div>
          <div className="form-row">
            <label>Discount %</label>
            <input type="number" min={0} max={100} value={form.discountPercentage} onChange={setField('discountPercentage')} />
          </div>
          <div className="form-row">
            <label>Brand</label>
            <input value={form.brand} onChange={setField('brand')} />
          </div>
          <div className="form-row">
            <label>Weight</label>
            <input value={form.weight} onChange={setField('weight')} placeholder="250ml" />
          </div>
          <div className="form-row">
            <label>Quantity</label>
            <input type="number" min={0} value={form.quantity} onChange={setField('quantity')} />
          </div>
          <div className="form-row">
            <label>Min quantity</label>
            <input type="number" min={0} value={form.minQuantity} onChange={setField('minQuantity')} />
          </div>
          <div className="form-row">
            <label>Category</label>
            <select value={form.categoryId} onChange={setField('categoryId')} required>
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <label>Tags (comma-separated)</label>
            <input value={form.tags} onChange={setField('tags')} placeholder="organic, vegan" />
          </div>
          <div className="form-row">
            <label>Meta title</label>
            <input value={form.metaTitle} onChange={setField('metaTitle')} />
          </div>
          <div className="form-row">
            <label>Meta description</label>
            <textarea value={form.metaDescription} onChange={setField('metaDescription')} rows={2} />
          </div>
          <div className="form-row form-row--inline">
            <label>
              <input type="checkbox" checked={form.isFeatured} onChange={setField('isFeatured')} /> Featured
            </label>
            <label>
              <input type="checkbox" checked={form.isActive} onChange={setField('isActive')} /> Active
            </label>
          </div>
          <div className="form-row">
            <label>Images</label>
            <MediaUploader
              category="PRODUCT"
              productId={editingId || undefined}
              existing={media}
              onUploaded={(asset) => setMedia((m) => [...m, asset])}
              onRemove={(asset) => setMedia((m) => m.filter((x) => x.id !== asset.id))}
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="admin-btn primary">
              {editingId ? 'Update' : 'Add'} Product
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
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Qty</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="admin-thumb">
                    {p.primaryImageUrl ? <img src={p.primaryImageUrl} alt={p.name} /> : <span>—</span>}
                  </div>
                </td>
                <td>{p.name}</td>
                <td>{p.categoryName || getCategoryName(p.categoryId)}</td>
                <td>₹{Number(p.sellingPrice).toFixed(2)}</td>
                <td>{p.quantity ?? 0}</td>
                <td>{p.isActive ? 'Yes' : 'No'}</td>
                <td>
                  <button type="button" className="admin-btn small" onClick={() => handleEdit(p)}>Edit</button>
                  <button type="button" className="admin-btn small danger" onClick={() => handleDelete(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export { AdminProducts };
