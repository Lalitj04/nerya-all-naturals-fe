import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../../context/ProductsContext';
import './Admin.css';

const CATEGORIES = [
  { value: 'skincare', label: 'Skincare' },
  { value: 'haircare', label: 'Haircare' },
  { value: 'edible-oils', label: 'Edible Oils' },
  { value: 'body-care', label: 'Body Care' },
];

const Admin = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    updateInventory,
    getCategoryTitle,
  } = useProducts();

  const [activeTab, setActiveTab] = useState('products');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: 'skincare',
    inventory: 99,
  });
  const [inventoryInputs, setInventoryInputs] = useState({});

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      price: '',
      image: '',
      category: 'skincare',
      inventory: 99,
    });
    setEditingId(null);
    setShowProductForm(false);
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      description: product.description || '',
      price: (product.price || '').replace('$', ''),
      image: typeof product.image === 'string' ? product.image : '',
      category: product.category || 'skincare',
      inventory: product.inventory ?? 99,
    });
    setEditingId(product.id);
    setShowProductForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const priceVal = form.price.trim();
    const price = priceVal.startsWith('$') ? priceVal : `$${priceVal}`;
    if (editingId) {
      const updates = {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        category: form.category,
        inventory: Number(form.inventory) || 0,
      };
      if (form.image.trim()) updates.image = form.image.trim();
      updateProduct(editingId, updates);
    } else {
      addProduct({
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        image: form.image.trim() || undefined,
        category: form.category,
        inventory: Number(form.inventory) || 0,
      });
    }
    resetForm();
  };

  const handleInventoryChange = (productId, value) => {
    setInventoryInputs((prev) => ({ ...prev, [productId]: value }));
  };

  const handleInventorySave = (productId) => {
    const val = inventoryInputs[productId];
    if (val === undefined) return;
    const num = parseInt(val, 10);
    if (!Number.isNaN(num) && num >= 0) {
      updateInventory(productId, num);
      setInventoryInputs((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
    }
  };

  const productImage = (p) => p.image?.default ?? p.image;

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

      {activeTab === 'products' && (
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
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Short description"
                  rows={2}
                />
              </div>
              <div className="form-row">
                <label>Price ($)</label>
                <input
                  type="text"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  placeholder="29.99"
                  required
                />
              </div>
              <div className="form-row">
                <label>Image URL</label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="https://..."
                />
              </div>
              <div className="form-row">
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Initial inventory</label>
                <input
                  type="number"
                  min={0}
                  value={form.inventory}
                  onChange={(e) => setForm((f) => ({ ...f, inventory: e.target.value }))}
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
                  <th>Inventory</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-thumb">
                        {productImage(p) ? (
                          <img src={productImage(p)} alt={p.name} />
                        ) : (
                          <span>—</span>
                        )}
                      </div>
                    </td>
                    <td>{p.name}</td>
                    <td>{getCategoryTitle(p.category)}</td>
                    <td>{p.price}</td>
                    <td>{p.inventory ?? 0}</td>
                    <td>
                      <button type="button" className="admin-btn small" onClick={() => handleEdit(p)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn small danger"
                        onClick={() => {
                          if (window.confirm(`Delete "${p.name}"?`)) deleteProduct(p.id);
                        }}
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

      {activeTab === 'inventory' && (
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
                    <td>{getCategoryTitle(p.category)}</td>
                    <td>{p.inventory ?? 0}</td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        className="admin-inventory-input"
                        value={inventoryInputs[p.id] ?? p.inventory ?? ''}
                        onChange={(e) => handleInventoryChange(p.id, e.target.value)}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn small primary"
                        onClick={() => handleInventorySave(p.id)}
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
