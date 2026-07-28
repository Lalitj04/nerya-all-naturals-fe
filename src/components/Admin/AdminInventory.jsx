import { useState, useEffect, useCallback } from 'react';
import * as inventoryService from '../../services/inventoryService';
import { Spinner, ErrorMessage } from '../common';

const FIELDS = [
  { key: 'quantityOnHand', label: 'On hand' },
  { key: 'quantityReserved', label: 'Reserved' },
  { key: 'quantitySold', label: 'Sold' },
  { key: 'minStockLevel', label: 'Min' },
  { key: 'maxStockLevel', label: 'Max' },
  { key: 'reorderQuantity', label: 'Reorder' },
];

const AdminInventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [edits, setEdits] = useState({});

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    inventoryService
      .getAllInventoryAdmin()
      .then((data) => setItems(Array.isArray(data) ? data : data.content || []))
      .catch((err) => setError(err.apiError || { message: 'Failed to load inventory' }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (id, key, value) => {
    setEdits((prev) => ({ ...prev, [id]: { ...prev[id], [key]: value } }));
  };

  const handleSave = async (item) => {
    const edit = edits[item.id] || {};
    const payload = { productId: item.productId };
    FIELDS.forEach(({ key }) => {
      payload[key] = Number(edit[key] ?? item[key]) || 0;
    });
    try {
      await inventoryService.updateInventoryAdmin(item.id, payload);
      setEdits((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      load();
    } catch (err) {
      setSaveError(err.apiError || { message: 'Failed to update inventory' });
    }
  };

  if (loading) return <Spinner label="Loading inventory…" />;
  if (error) return <ErrorMessage error={error} onRetry={load} />;

  return (
    <section className="admin-section">
      <h2>Inventory</h2>
      <p className="admin-section-desc">Manual stock corrections per product.</p>
      {saveError && <ErrorMessage error={saveError} />}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              {FIELDS.map((f) => (
                <th key={f.key}>{f.label}</th>
              ))}
              <th>Available</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className={it.isLowStock ? 'admin-row-low' : ''}>
                <td>
                  {it.productName}
                  <br />
                  <span className="muted">{it.productSku}</span>
                </td>
                {FIELDS.map((f) => (
                  <td key={f.key}>
                    <input
                      type="number"
                      min={0}
                      className="admin-inventory-input"
                      value={edits[it.id]?.[f.key] ?? it[f.key] ?? 0}
                      onChange={(e) => handleChange(it.id, f.key, e.target.value)}
                    />
                  </td>
                ))}
                <td>{it.availableQuantity}</td>
                <td>
                  <button
                    type="button"
                    className="admin-btn small primary"
                    onClick={() => handleSave(it)}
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
  );
};

export { AdminInventory };
