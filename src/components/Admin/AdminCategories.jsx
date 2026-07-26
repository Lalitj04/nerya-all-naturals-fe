import { useState } from 'react';
import { useCategories } from '../../context/CategoriesContext';
import { Spinner, ErrorMessage } from '../common';

const emptyForm = {
  name: '',
  description: '',
  isActive: true,
  parentId: '',
};

const AdminCategories = () => {
  const {
    categories,
    loading,
    error,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useCategories();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saveError, setSaveError] = useState(null);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setSaveError(null);
  };

  const handleEdit = (c) => {
    setForm({
      name: c.name || '',
      description: c.description || '',
      isActive: c.isActive ?? true,
      parentId: c.parentId ?? '',
    });
    setEditingId(c.id);
    setShowForm(true);
    setSaveError(null);
  };

  const setField = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError(null);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      isActive: form.isActive,
      parentId: form.parentId === '' ? null : Number(form.parentId),
    };
    try {
      if (editingId) {
        await updateCategory(editingId, payload);
      } else {
        await createCategory(payload);
      }
      resetForm();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to save category' });
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete "${c.name}"?`)) return;
    try {
      await deleteCategory(c.id);
    } catch (err) {
      setSaveError(
        err.apiError ||
          { message: 'Failed to delete category (it may still be referenced).' }
      );
    }
  };

  if (loading) return <Spinner label="Loading categories…" />;
  if (error) return <ErrorMessage error={error} onRetry={refresh} />;

  return (
    <section className="admin-section">
      <div className="admin-section-header">
        <h2>Categories</h2>
        <button
          type="button"
          className="admin-btn primary"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          Add Category
        </button>
      </div>

      {saveError && <ErrorMessage error={saveError} />}

      {showForm && (
        <form className="admin-product-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit Category' : 'New Category'}</h3>
          <div className="form-row">
            <label>Name</label>
            <input value={form.name} onChange={setField('name')} required />
          </div>
          <div className="form-row">
            <label>Description</label>
            <textarea value={form.description} onChange={setField('description')} rows={2} />
          </div>
          <div className="form-row">
            <label>Parent category</label>
            <select value={form.parentId} onChange={setField('parentId')}>
              <option value="">None (top-level)</option>
              {categories
                .filter((c) => c.id !== editingId)
                .map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
            </select>
          </div>
          <div className="form-row form-row--inline">
            <label>
              <input type="checkbox" checked={form.isActive} onChange={setField('isActive')} /> Active
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="admin-btn primary">
              {editingId ? 'Update' : 'Add'} Category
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
              <th>Name</th>
              <th>Parent</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.parentName || (c.parentId ? c.parentId : '—')}</td>
                <td>{c.isActive ? 'Yes' : 'No'}</td>
                <td>
                  <button type="button" className="admin-btn small" onClick={() => handleEdit(c)}>Edit</button>
                  <button type="button" className="admin-btn small danger" onClick={() => handleDelete(c)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export { AdminCategories };
