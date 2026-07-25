import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../../context/ProductsContext';
import { useCategories } from '../../context/CategoriesContext';
import { Spinner, ErrorMessage } from '../common';
import './Admin.css';

const emptyForm = {
  name: '',
  sku: '',
  shortDescription: '',
  price: '',
  sellingPrice: '',
  categoryId: '',
  quantity: 0,
};

const Admin = () => {
  const { addProduct, updateProduct, deleteProduct, getAllProductsAdmin } =
    useProducts();
  const { categories, getCategoryName } = useCategories();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);

  const [activeTab, setActiveTab] = useState('products');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [inventoryInputs, setInventoryInputs] = useState({});

  const loadProducts = useCallback(() => {
    setLoading(true);
    setError(null);
    getAllProductsAdmin()
      .then((data) => setProducts(Array.isArray(data) ? data : data.content || []))
      .catch((err) => setError(err.apiError || { message: 'Failed to load products' }))
      .finally(() => setLoading(false));
  }, [getAllProductsAdmin]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowProductForm(false);
    setSaveError(null);
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name || '',
      sku: product.sku || '',
      shortDescription: product.shortDescription || '',
      price: product.price ?? '',
      sellingPrice: product.sellingPrice ?? '',
      categoryId: product.categoryId ?? '',
      quantity: product.quantity ?? 0,
    });
    setEditingId(product.id);
    setShowProductForm(true);
    setSaveError(null);
  };

  const buildPayload = () => ({
    name: form.name.trim(),
    sku: form.sku.trim(),
    shortDescription: form.shortDescription.trim(),
    price: Number(form.price) || 0,
    sellingPrice: Number(form.sellingPrice) || 0,
    categoryId: Number(form.categoryId),
    quantity: Number(form.quantity) || 0,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError(null);
    try {
      const payload = buildPayload();
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await addProduct(payload);
      }
      resetForm();
      loadProducts();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to save product' });
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await deleteProduct(product.id);
      loadProducts();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to delete product' });
    }
  };

  const handleInventoryChange = (productId, value) => {
    setInventoryInputs((prev) => ({ ...prev, [productId]: value }));
  };

  const handleInventorySave = async (product) => {
    const val = inventoryInputs[product.id];
    if (val === undefined) return;
    const num = parseInt(val, 10);
    if (Number.isNaN(num) || num < 0) return;
    try {
      await updateProduct(product.id, {
        name: product.name,
        sku: product.sku,
        shortDescription: product.shortDescription,
        price: product.price,
        sellingPrice: product.sellingPrice,
        categoryId: product.categoryId,
        quantity: num,
      });
      setInventoryInputs((prev) => {
        const next = { ...prev };
        delete next[product.id];
        return next;
      });
      loadProducts();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to update inventory' });
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <Link to="/" className="admin-back">← Back to Store</Link>
        <h1 className="admin-title">Admin Panel</h1>
        <p className="admin-subtitle">Manage products and inventory</p>
      </div>

      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          Products
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          Inventory
        </button>
      </div>

      {saveError && <ErrorMessage error={saveError} />}
      {loading && <Spinner label="Loading products…" />}
      {!loading && error && <ErrorMessage error={error} onRetry={loadProducts} />}

      {!loading && !error && activeTab === 'products' && (
        <section className="admin-section">
          <div className="admin-section-header">
            <h2>All Products</h2>
            <button
              type="button"
              className="admin-btn primary"
              onClick={() => {
                resetForm();
                setShowProductForm(true);
              }}
            >
              Add Product
            </button>
          </div>

          {showProductForm && (
            <form className="admin-product-form" onSubmit={handleSubmit}>
              <h3>{editingId ? 'Edit Product' : 'New Product'}</h3>
              <div className="form-row">
                <label>Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  placeholder="Product name"
                />
              </div>
              <div className="form-row">
                <label>SKU</label>
                <input
                  value={form.sku}
                  onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
                  required
                  placeholder="LAV-001"
                />
              </div>
              <div className="form-row">
                <label>Short description</label>
                <textarea
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, shortDescription: e.target.value }))
                  }
                  placeholder="Short description"
                  rows={2}
                />
              </div>
              <div className="form-row">
                <label>Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  required
                />
              </div>
              <div className="form-row">
                <label>Selling price (₹)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.sellingPrice}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, sellingPrice: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="form-row">
                <label>Category</label>
                <select
                  value={form.categoryId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, categoryId: e.target.value }))
                  }
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={form.quantity}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, quantity: e.target.value }))
                  }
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
                  <th>Quantity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-thumb">
                        {p.primaryImageUrl ? (
                          <img src={p.primaryImageUrl} alt={p.name} />
                        ) : (
                          <span>—</span>
                        )}
                      </div>
                    </td>
                    <td>{p.name}</td>
                    <td>{p.categoryName || getCategoryName(p.categoryId)}</td>
                    <td>₹{Number(p.sellingPrice).toFixed(2)}</td>
                    <td>{p.quantity ?? 0}</td>
                    <td>
                      <button type="button" className="admin-btn small" onClick={() => handleEdit(p)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn small danger"
                        onClick={() => handleDelete(p)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!loading && !error && activeTab === 'inventory' && (
        <section className="admin-section">
          <h2>Inventory</h2>
          <p className="admin-section-desc">Update stock quantity for each product.</p>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Current stock</th>
                  <th>New quantity</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.categoryName || getCategoryName(p.categoryId)}</td>
                    <td>{p.quantity ?? 0}</td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        className="admin-inventory-input"
                        value={inventoryInputs[p.id] ?? p.quantity ?? ''}
                        onChange={(e) => handleInventoryChange(p.id, e.target.value)}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn small primary"
                        onClick={() => handleInventorySave(p)}
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export { Admin };
